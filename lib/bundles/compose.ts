import type { BundleRecord, SkillRecord } from "../types";

export function composeBundle(name: string, skills: SkillRecord[]): BundleRecord {
  const createdAt = new Date().toISOString();

  return {
    id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${createdAt.slice(0, 10)}`,
    approvedSkillIds: skills.map((skill) => skill.id),
    createdAt,
    manifest: {
      name,
      createdAt,
      skills: skills.map((skill) => ({
        id: skill.id,
        name: skill.name
      }))
    }
  };
}
