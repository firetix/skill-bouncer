// @vitest-environment node

import { readFileSync } from "node:fs";
import { POST } from "../../app/api/batches/route";
import { resetRateLimiterForTests } from "../../lib/rate-limit";
import { resetStorageAdapterForTests } from "../../lib/storage";

function buildRequest(files: File[], ip = "198.51.100.10") {
  const formData = new FormData();
  for (const file of files) {
    formData.append("skills", file);
  }

  return new Request("http://localhost/api/batches", {
    method: "POST",
    body: formData,
    headers: {
      "x-forwarded-for": ip
    }
  });
}

function createMarkdownFile(name: string, content: string) {
  return new File([content], name, {
    type: "text/markdown"
  });
}

beforeEach(() => {
  resetRateLimiterForTests();
  resetStorageAdapterForTests();
});

test("creates a batch and returns analyzed skill records", async () => {
  const response = await POST(
    buildRequest([
      new File([readFileSync("tests/fixtures/skills/rename-texture-safe.md", "utf8")], "safe.md", {
        type: "text/markdown"
      }),
      new File([readFileSync("tests/fixtures/skills/rename-texture-suspicious.md", "utf8")], "risky.md", {
        type: "text/markdown"
      })
    ])
  );
  const payload = await response.json();

  expect(response.status).toBe(201);
  expect(payload.batchId).toBeTruthy();
  expect(payload.skills).toHaveLength(2);
  expect(payload.skills.map((skill: { verdict: string }) => skill.verdict)).toEqual(["ALLOW", "DENY"]);
});

test("rejects upload batches larger than ten files", async () => {
  const files = Array.from({ length: 11 }, (_, index) =>
    createMarkdownFile(`skill-${index + 1}.md`, `# Skill ${index + 1}`)
  );

  const response = await POST(buildRequest(files));
  const payload = await response.json();

  expect(response.status).toBe(400);
  expect(payload).toEqual({
    error: "Upload up to 10 markdown skill files at a time."
  });
});

test("rejects upload batches larger than one megabyte total", async () => {
  const largeSkill = "# Oversized\n\n" + "a".repeat(220 * 1024);
  const files = Array.from({ length: 5 }, (_, index) =>
    createMarkdownFile(`skill-${index + 1}.md`, largeSkill)
  );

  const response = await POST(buildRequest(files));
  const payload = await response.json();

  expect(response.status).toBe(400);
  expect(payload).toEqual({
    error: "Upload batch exceeds the 1 MB total limit."
  });
});

test("rate limits repeated upload batches from the same IP", async () => {
  const safeMarkdown = readFileSync("tests/fixtures/skills/rename-texture-safe.md", "utf8");

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await POST(buildRequest([createMarkdownFile("safe.md", safeMarkdown)], "203.0.113.8"));
    expect(response.status).toBe(201);
  }

  const blockedResponse = await POST(
    buildRequest([createMarkdownFile("safe.md", safeMarkdown)], "203.0.113.8")
  );
  const blockedPayload = await blockedResponse.json();

  expect(blockedResponse.status).toBe(429);
  expect(blockedPayload).toEqual({
    error: "Upload limit reached. Try again in a few minutes."
  });
});
