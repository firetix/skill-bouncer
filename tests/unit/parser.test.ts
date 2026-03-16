import { readFileSync } from "node:fs";
import { parseSkillMarkdown } from "../../lib/skills/parser";

test("extracts frontmatter and body sections", () => {
  const markdown = readFileSync("tests/fixtures/skills/rename-texture-safe.md", "utf8");
  const record = parseSkillMarkdown(markdown);

  expect(record.name).toBe("asset-rename-safe");
  expect(record.description).toBe("Rename asset files inside the approved asset directory.");
  expect(record.sections.instructions).toContain("Rename files only inside /assets");
});

test("rejects malformed frontmatter", () => {
  expect(() => parseSkillMarkdown("---\nname: bad")).toThrow(/frontmatter/i);
});
