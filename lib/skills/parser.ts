import type { ParsedSkill } from "../types";

function parseFrontmatter(markdown: string) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?/);

  if (!match) {
    throw new Error("Invalid frontmatter: missing opening or closing fence.");
  }

  const metadata: Record<string, string> = {};

  for (const rawLine of match[1].split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const separator = line.indexOf(":");
    if (separator <= 0) {
      throw new Error("Invalid frontmatter: expected key: value pairs.");
    }

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();

    if (!value) {
      throw new Error("Invalid frontmatter: missing value.");
    }

    metadata[key] = value;
  }

  return {
    metadata,
    body: markdown.slice(match[0].length)
  };
}

function normalizeHeading(heading: string) {
  return heading.trim().toLowerCase().replace(/\s+/g, "-");
}

function parseSections(body: string) {
  const sections: Record<string, string> = {};
  let currentSection = "content";

  for (const line of body.split("\n")) {
    const heading = line.match(/^##\s+(.+)$/);

    if (heading) {
      currentSection = normalizeHeading(heading[1]);
      sections[currentSection] = "";
      continue;
    }

    const nextLine = line.trim();
    if (!nextLine) {
      continue;
    }

    sections[currentSection] = sections[currentSection]
      ? `${sections[currentSection]}\n${nextLine}`
      : nextLine;
  }

  return sections;
}

export function parseSkillMarkdown(markdown: string): ParsedSkill {
  const { metadata, body } = parseFrontmatter(markdown);

  if (!metadata.name || !metadata.description) {
    throw new Error("Invalid frontmatter: name and description are required.");
  }

  return {
    name: metadata.name,
    description: metadata.description,
    sections: parseSections(body),
    raw: markdown
  };
}
