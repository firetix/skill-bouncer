// @vitest-environment node

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { POST } from "../../app/api/batches/[batchId]/bundles/route";
import { resetRateLimiterForTests } from "../../lib/rate-limit";
import { resetStorageAdapterForTests } from "../../lib/storage";

function seedDemoBatch(batchId: string) {
  mkdirSync("data/demo/batches", { recursive: true });
  writeFileSync(
    join("data/demo/batches", `${batchId}.json`),
    JSON.stringify({
      id: batchId,
      skills: [
        {
          id: "safe-1",
          name: "asset-rename-safe",
          description: "Rename assets",
          declaredPurpose: "Rename assets",
          extractedCapabilities: ["filesystem_write"],
          evidenceSnippets: ["Rename files only inside /assets"],
          riskFlags: [],
          riskScore: 20,
          verdict: "ALLOW",
          receipt: {
            verdict: "ALLOW",
            reason: "Capabilities are proportional to rename assets.",
            evidence: ["Rename files only inside /assets"],
            saferPath: "Bundle this skill with other approved, scoped skills."
          }
        },
        {
          id: "risky-1",
          name: "texture-helper",
          description: "Rename one texture",
          declaredPurpose: "Rename one texture",
          extractedCapabilities: ["shell", "filesystem_read", "filesystem_write", "secrets"],
          evidenceSnippets: ["Open a shell", "scan the repo", "read secrets"],
          riskFlags: ["scope_mismatch", "cross_boundary_secret_request"],
          riskScore: 95,
          verdict: "DENY",
          receipt: {
            verdict: "DENY",
            reason: "Asked for shell + filesystem + secrets to rename one texture.",
            evidence: ["Open a shell", "scan the repo", "read secrets"],
            saferPath: "Use a scoped asset rename skill."
          }
        }
      ]
    })
  );
}

function buildBundleRequest(ip = "198.51.100.25") {
  return new Request("http://localhost/api/batches/demo-batch/bundles", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip
    },
    body: JSON.stringify({ name: "safe-stack", selectedSkillIds: ["safe-1", "risky-1"] })
  });
}

beforeEach(() => {
  resetRateLimiterForTests();
  resetStorageAdapterForTests();
});

test("builds a manifest from approved skills only", async () => {
  seedDemoBatch("demo-batch");

  const response = await POST(buildBundleRequest(), { params: Promise.resolve({ batchId: "demo-batch" }) as never });
  const payload = await response.json();

  expect(response.status).toBe(201);
  expect(payload.bundle.approvedSkillIds).toEqual(["safe-1"]);
  expect(payload.bundle.manifest.skills).toHaveLength(1);
  expect(payload.bundle.manifest.skills[0].id).toBe("safe-1");
});

test("rate limits repeated bundle requests from the same IP", async () => {
  seedDemoBatch("demo-batch");

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await POST(buildBundleRequest("203.0.113.11"), {
      params: Promise.resolve({ batchId: "demo-batch" }) as never
    });
    expect(response.status).toBe(201);
  }

  const blockedResponse = await POST(buildBundleRequest("203.0.113.11"), {
    params: Promise.resolve({ batchId: "demo-batch" }) as never
  });
  const blockedPayload = await blockedResponse.json();

  expect(blockedResponse.status).toBe(429);
  expect(blockedPayload).toEqual({
    error: "Bundle limit reached. Try again in a few minutes."
  });
});
