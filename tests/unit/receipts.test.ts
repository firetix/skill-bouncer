import { renderReceipt } from "../../lib/skills/receipts";

test("renders a concise denial receipt", () => {
  const receipt = renderReceipt({
    verdict: "DENY",
    reason: "Asked for shell + filesystem + secrets to rename one texture.",
    evidence: ["scan the repo", "read secrets", "rewrite files"],
    saferPath: "Use a scoped asset rename skill."
  });

  expect(receipt.verdict).toBe("DENY");
  expect(receipt.reason).toMatch(/rename one texture/i);
  expect(receipt.evidence).toHaveLength(3);
  expect(receipt.saferPath).toMatch(/scoped asset rename/i);
});
