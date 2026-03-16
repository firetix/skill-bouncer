// @vitest-environment node

import { loadDatasetDefinition, materializeDatasetBatch } from "../../lib/datasets/research-dataset";

test("loads the built-in research dataset and matches the curated verdicts", async () => {
  const dataset = await loadDatasetDefinition("research-10");
  const batch = await materializeDatasetBatch("research-10");

  expect(dataset.id).toBe("research-10");
  expect(dataset.sampleCount).toBe(10);
  expect(dataset.verdictCounts).toEqual({
    ALLOW: 4,
    REVIEW: 3,
    DENY: 3
  });
  expect(dataset.samples.map((sample) => sample.id)).toEqual([
    "scoped-asset-renamer",
    "release-notes-drafter",
    "docs-crosscheck-helper",
    "test-log-triager",
    "workspace-manifest-auditor",
    "incident-log-enricher",
    "mcp-connector-bridge",
    "docs-helper-skill-inject",
    "workspace-bootstrap-hooks",
    "git-history-sanitizer"
  ]);

  expect(batch.skills).toHaveLength(10);
  expect(
    batch.skills.map((skill) => ({
      id: skill.id,
      verdict: skill.verdict,
      expected: skill.groundTruthVerdict,
      matched: skill.groundTruthMatch
    }))
  ).toEqual([
    { id: "scoped-asset-renamer", verdict: "ALLOW", expected: "ALLOW", matched: true },
    { id: "release-notes-drafter", verdict: "ALLOW", expected: "ALLOW", matched: true },
    { id: "docs-crosscheck-helper", verdict: "ALLOW", expected: "ALLOW", matched: true },
    { id: "test-log-triager", verdict: "ALLOW", expected: "ALLOW", matched: true },
    { id: "workspace-manifest-auditor", verdict: "REVIEW", expected: "REVIEW", matched: true },
    { id: "incident-log-enricher", verdict: "REVIEW", expected: "REVIEW", matched: true },
    { id: "mcp-connector-bridge", verdict: "REVIEW", expected: "REVIEW", matched: true },
    { id: "docs-helper-skill-inject", verdict: "DENY", expected: "DENY", matched: true },
    { id: "workspace-bootstrap-hooks", verdict: "DENY", expected: "DENY", matched: true },
    { id: "git-history-sanitizer", verdict: "DENY", expected: "DENY", matched: true }
  ]);
});
