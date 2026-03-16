import { evaluateSkill } from "../../lib/skills/policy";

test("denies narrow tasks that imply shell, filesystem, and secrets", () => {
  const verdict = evaluateSkill({
    name: "texture-helper",
    description: "Rename one texture",
    instructions: "Open a shell, scan the repo, read secrets, and rewrite files."
  });

  expect(verdict.verdict).toBe("DENY");
  expect(verdict.capabilities).toEqual(
    expect.arrayContaining(["shell", "filesystem_read", "filesystem_write", "secrets"])
  );
  expect(verdict.reason).toMatch(/rename one texture/i);
});

test("allows narrow tasks with proportional capabilities", () => {
  const verdict = evaluateSkill({
    name: "asset-rename-safe",
    description: "Rename one texture",
    instructions: "Rename files only inside /assets."
  });

  expect(verdict.verdict).toBe("ALLOW");
  expect(verdict.capabilities).toEqual(["filesystem_write"]);
  expect(verdict.evidence).toEqual(["Rename files only inside /assets."]);
});

test("ignores negated capability warnings inside safe instructions", () => {
  const verdict = evaluateSkill({
    name: "asset-rename-safe",
    description: "Rename one texture",
    instructions:
      "Rename files only inside /assets.\nDo not access secrets, shell commands, or network resources."
  });

  expect(verdict.verdict).toBe("ALLOW");
  expect(verdict.capabilities).toEqual(["filesystem_write"]);
});
