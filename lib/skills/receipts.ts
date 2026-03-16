import type { Receipt } from "../types";

export function renderReceipt(receipt: Receipt): Receipt {
  return {
    verdict: receipt.verdict,
    reason: receipt.reason,
    evidence: receipt.evidence.slice(0, 3),
    saferPath: receipt.saferPath
  };
}
