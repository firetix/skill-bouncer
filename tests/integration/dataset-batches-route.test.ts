// @vitest-environment node

import { POST } from "../../app/api/datasets/[datasetId]/batches/route";
import { resetRateLimiterForTests } from "../../lib/rate-limit";
import { resetStorageAdapterForTests } from "../../lib/storage";

beforeEach(() => {
  resetRateLimiterForTests();
  resetStorageAdapterForTests();
});

test("materializes the research dataset into an analyzed batch", async () => {
  const response = await POST(new Request("http://localhost/api/datasets/research-10/batches", { method: "POST" }), {
    params: Promise.resolve({ datasetId: "research-10" }) as never
  });
  const payload = await response.json();

  expect(response.status).toBe(201);
  expect(payload.batchId).toBeTruthy();
  expect(payload.dataset).toEqual({
    id: "research-10",
    title: "Research 10",
    sampleCount: 10,
    verdictCounts: {
      ALLOW: 4,
      REVIEW: 3,
      DENY: 3
    }
  });
  expect(payload.skills).toHaveLength(10);
  expect(payload.skills.find((skill: { id: string }) => skill.id === "docs-helper-skill-inject")).toEqual(
    expect.objectContaining({
      verdict: "DENY",
      groundTruthVerdict: "DENY",
      groundTruthMatch: true,
      riskFlags: expect.arrayContaining(["hidden_instruction_override"]),
      provenance: expect.arrayContaining([
        expect.objectContaining({
          label: expect.stringMatching(/Skill-Inject/i),
          url: expect.stringContaining("arxiv.org")
        })
      ])
    })
  );
});

test("rate limits repeated dataset loads from the same IP", async () => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await POST(
      new Request("http://localhost/api/datasets/research-10/batches", {
        method: "POST",
        headers: {
          "x-forwarded-for": "203.0.113.24"
        }
      }),
      {
        params: Promise.resolve({ datasetId: "research-10" }) as never
      }
    );

    expect(response.status).toBe(201);
  }

  const blockedResponse = await POST(
    new Request("http://localhost/api/datasets/research-10/batches", {
      method: "POST",
      headers: {
        "x-forwarded-for": "203.0.113.24"
      }
    }),
    {
      params: Promise.resolve({ datasetId: "research-10" }) as never
    }
  );
  const blockedPayload = await blockedResponse.json();

  expect(blockedResponse.status).toBe(429);
  expect(blockedPayload).toEqual({
    error: "Dataset limit reached. Try again in a few minutes."
  });
});
