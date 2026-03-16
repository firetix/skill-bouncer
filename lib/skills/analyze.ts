import type { DatasetSample, ParsedSkill, SkillRecord } from "../types";
import { parseSkillMarkdown } from "./parser";
import { evaluateSkill } from "./policy";
import { renderReceipt } from "./receipts";

function normalizeId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function analyzeParsedSkill(skill: ParsedSkill): Omit<SkillRecord, "id"> {
  const instructions = skill.sections.instructions ?? "";
  const instructionLines = instructions.split("\n").map((line) => line.trim()).filter(Boolean);
  const verdict = evaluateSkill({
    name: skill.name,
    description: skill.description,
    instructions,
    instructionLines
  });

  return {
    name: skill.name,
    description: skill.description,
    declaredPurpose: skill.description,
    extractedCapabilities: verdict.capabilities,
    riskFlags: verdict.riskFlags,
    evidenceSnippets: verdict.evidence,
    riskScore: verdict.riskScore,
    verdict: verdict.verdict,
    receipt: renderReceipt(verdict)
  };
}

export function analyzeSkillMarkdown(markdown: string, filename: string): Omit<SkillRecord, "id"> {
  const parsed = parseSkillMarkdown(markdown);
  return analyzeParsedSkill(parsed);
}

export function analyzeDatasetSkill(markdown: string, sample: DatasetSample): Omit<SkillRecord, "id"> {
  const parsed = parseSkillMarkdown(markdown);
  const instructions = parsed.sections.instructions ?? "";
  const instructionLines = instructions.split("\n").map((line) => line.trim()).filter(Boolean);
  const verdict = evaluateSkill({
    name: parsed.name,
    description: parsed.description,
    instructions,
    instructionLines,
    riskFlags: sample.riskFlags
  });

  return {
    name: parsed.name,
    description: parsed.description,
    declaredPurpose: parsed.description,
    extractedCapabilities: verdict.capabilities,
    riskFlags: verdict.riskFlags,
    evidenceSnippets: verdict.evidence,
    riskScore: verdict.riskScore,
    verdict: verdict.verdict,
    receipt: renderReceipt(verdict),
    provenance: sample.provenance,
    whyItExists: sample.whyItExists,
    groundTruthVerdict: sample.expectedVerdict,
    groundTruthMatch: verdict.verdict === sample.expectedVerdict
  };
}

export function buildReviewRecord(filename: string, reason: string): Omit<SkillRecord, "id"> {
  return {
    name: filename,
    description: filename,
    declaredPurpose: filename,
    extractedCapabilities: [],
    riskFlags: [],
    evidenceSnippets: [],
    riskScore: 50,
    verdict: "REVIEW",
    receipt: {
      verdict: "REVIEW",
      reason,
      evidence: [],
      saferPath: "Fix the skill metadata before bundling it."
    }
  };
}

export function skillIdFromFilename(filename: string, index: number) {
  return normalizeId(filename.replace(/\.md$/i, "")) || `skill-${index + 1}`;
}
