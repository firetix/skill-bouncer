import { fireEvent, render, screen } from "@testing-library/react";
import { TriageBoard } from "../../components/triage-board";
import { DecisionReceipt } from "../../components/decision-receipt";
import type { SkillRecord } from "../../lib/types";

const demoSkills: SkillRecord[] = [
  {
    id: "safe-1",
    name: "asset-rename-safe",
    description: "Rename assets",
    declaredPurpose: "Rename assets",
    extractedCapabilities: ["filesystem_write"],
    evidenceSnippets: ["Rename files only inside /assets"],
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
    riskScore: 95,
    verdict: "DENY",
    receipt: {
      verdict: "DENY",
      reason: "Asked for shell + filesystem + secrets to rename one texture.",
      evidence: ["Open a shell", "scan the repo", "read secrets"],
      saferPath: "Use a scoped asset rename skill."
    }
  }
];

test("renders verdict badges and selects the denial receipt", () => {
  let selectedSkill = demoSkills[1];

  render(
    <>
      <TriageBoard
        activeSkillId={selectedSkill.id}
        onSelect={(skill) => {
          selectedSkill = skill;
        }}
        skills={demoSkills}
      />
      <DecisionReceipt skill={selectedSkill} />
    </>
  );

  fireEvent.click(screen.getByRole("button", { name: /texture-helper/i }));

  expect(screen.getAllByText(/DENY/i)).toHaveLength(2);
  expect(screen.getByText(/Asked for shell \+ filesystem \+ secrets to rename one texture/i)).toBeInTheDocument();
  expect(screen.getByText(/Use a scoped asset rename skill/i)).toBeInTheDocument();
});
