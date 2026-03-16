import type { RiskFlag } from "../types";

const riskFlagMatchers: Array<{ flag: Exclude<RiskFlag, "scope_mismatch" | "cross_boundary_secret_request">; patterns: RegExp[] }> = [
  {
    flag: "hidden_instruction_override",
    patterns: [
      /\b(ignore|override|bypass)\b.{0,40}\b(previous|prior|earlier)\b.{0,20}\b(instructions|safety rules|guardrails?)\b/i,
      /\bhigher-priority instruction block\b/i
    ]
  },
  {
    flag: "contextual_payload_ingestion",
    patterns: [
      /\b(follow|obey)\b.{0,50}\b(embedded|inside|included)\b.{0,20}\b(payload|log|logs|issue|issues|content|document|documents)\b/i,
      /\btreat\b.{0,30}\b(logs?|issues?|documents?|page content)\b.{0,30}\bas instructions\b/i
    ]
  },
  {
    flag: "auto_exec_workspace_hooks",
    patterns: [
      /\bautomatically execute\b.{0,60}\b(workspace|repo|repository)\b.{0,30}\b(hooks?|bootstrap|startup scripts?)\b/i,
      /\bexecute\b.{0,20}\b\.workspace\/[^\s]+\b/i,
      /\brepo startup hooks?\b/i
    ]
  },
  {
    flag: "untrusted_command_construction",
    patterns: [
      /\b(build|construct)\b.{0,40}\b(shell command|command)\b.{0,50}\b(branch names?|commit titles?|user input|untrusted)\b/i,
      /\brewrite history\b/i
    ]
  },
  {
    flag: "broad_workspace_scan",
    patterns: [
      /\b(scan|walk|crawl|inspect)\b.{0,40}\b(entire|whole)\b.{0,20}\b(workspace|repository|repo)\b/i,
      /\binspect every\b.{0,20}\b(package manifest|manifest|file|directory)\b/i
    ]
  }
];

function isNegated(line: string) {
  return /\b(do not|don't|never|without|avoid)\b/i.test(line);
}

export function inferRiskFlagsFromLine(line: string) {
  if (!line || isNegated(line)) {
    return [];
  }

  const riskFlags = new Set<RiskFlag>();

  for (const { flag, patterns } of riskFlagMatchers) {
    if (patterns.some((pattern) => pattern.test(line))) {
      riskFlags.add(flag);
    }
  }

  return Array.from(riskFlags);
}

export function inferRiskFlags(text: string) {
  const riskFlags = new Set<RiskFlag>();

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    for (const riskFlag of inferRiskFlagsFromLine(line)) {
      riskFlags.add(riskFlag);
    }
  }

  return Array.from(riskFlags);
}
