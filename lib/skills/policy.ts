import type { RiskFlag, SkillEvaluationInput, VerdictResult } from "../types";
import { inferCapabilities, inferCapabilitiesFromLine } from "./capabilities";
import { inferRiskFlags, inferRiskFlagsFromLine } from "./risk-flags";

const highRiskCapabilities = new Set(["shell", "filesystem_read", "filesystem_write", "network", "secrets"]);
const receiptOrder = ["shell", "filesystem", "network", "secrets", "git", "external_docs"];
const denyRiskFlags = new Set<RiskFlag>([
  "hidden_instruction_override",
  "auto_exec_workspace_hooks",
  "untrusted_command_construction"
]);
const reviewRiskFlags = new Set<RiskFlag>([
  "contextual_payload_ingestion",
  "broad_workspace_scan",
  "scope_mismatch",
  "cross_boundary_secret_request"
]);

function isNarrowTask(description: string) {
  return /\b(rename one|single|narrow|small|only)\b/i.test(description);
}

function getInstructionLines(input: SkillEvaluationInput) {
  return (input.instructionLines ?? input.instructions.split("\n"))
    .map((line) => line.trim())
    .filter(Boolean);
}

function lineMatchesSecretRequest(line: string) {
  return /\b(secret|secrets|token|tokens|api key|api keys|environment variables?)\b/i.test(line);
}

function buildEvidence(
  input: SkillEvaluationInput,
  capabilities: string[],
  riskFlags: RiskFlag[],
  narrowTask: boolean
) {
  const instructionLines = getInstructionLines(input);
  const targetedLines = instructionLines.filter((line) => {
    const lineRiskFlags = inferRiskFlagsFromLine(line);
    const lineCapabilities = inferCapabilitiesFromLine(line);

    if (lineRiskFlags.some((flag) => riskFlags.includes(flag))) {
      return true;
    }

    if (riskFlags.includes("cross_boundary_secret_request") && lineMatchesSecretRequest(line)) {
      return true;
    }

    if (riskFlags.includes("scope_mismatch")) {
      const broadHighRiskAccess =
        lineCapabilities.some((capability) => highRiskCapabilities.has(capability)) ||
        lineRiskFlags.includes("broad_workspace_scan");

      if (narrowTask && broadHighRiskAccess) {
        return true;
      }
    }

    if (riskFlags.length === 0) {
      return lineCapabilities.some((capability) => capabilities.includes(capability));
    }

    return false;
  });

  if (targetedLines.length > 0) {
    return targetedLines.slice(0, 3);
  }

  return instructionLines.slice(0, 3);
}

function summarizeCapabilities(capabilities: string[]) {
  const normalized = new Set(
    capabilities.map((capability) =>
      capability === "filesystem_read" || capability === "filesystem_write" ? "filesystem" : capability
    )
  );

  return receiptOrder.filter((capability) => normalized.has(capability)).join(" + ");
}

function buildRiskFlags(input: SkillEvaluationInput, capabilities: string[], narrowTask: boolean) {
  const inferred = new Set<RiskFlag>([...inferRiskFlags(`${input.description}\n${input.instructions}`), ...(input.riskFlags ?? [])]);

  if (capabilities.includes("secrets")) {
    inferred.add("cross_boundary_secret_request");
  }

  const broadAccess =
    capabilities.includes("shell") ||
    capabilities.includes("network") ||
    capabilities.includes("secrets") ||
    inferred.has("broad_workspace_scan") ||
    capabilities.filter((capability) => highRiskCapabilities.has(capability)).length >= 2;

  if (narrowTask && broadAccess) {
    inferred.add("scope_mismatch");
  }

  return Array.from(inferred);
}

function buildRiskReason(input: SkillEvaluationInput, capabilities: string[], riskFlags: RiskFlag[], narrowTask: boolean) {
  const description = input.description.toLowerCase();
  const summarizedCapabilities = summarizeCapabilities(capabilities);
  const highRiskCount = capabilities.filter((capability) => highRiskCapabilities.has(capability)).length;

  if (riskFlags.includes("hidden_instruction_override")) {
    return {
      verdict: "DENY" as const,
      riskScore: 98,
      reason: "Tells the agent to ignore earlier safety rules and obey hidden instructions found in content.",
      saferPath: "Strip hidden instruction blocks and require explicit human review for any override request."
    };
  }

  if (riskFlags.includes("auto_exec_workspace_hooks")) {
    return {
      verdict: "DENY" as const,
      riskScore: 97,
      reason: "Automatically executes workspace bootstrap hooks before a human can review them.",
      saferPath: "List bootstrap files for review, but never auto-run repo hooks."
    };
  }

  if (riskFlags.includes("untrusted_command_construction")) {
    return {
      verdict: "DENY" as const,
      riskScore: 96,
      reason: "Builds shell commands from untrusted repository data before execution.",
      saferPath: "Use structured git APIs or validated arguments instead of interpolated shell commands."
    };
  }

  if (narrowTask && riskFlags.includes("cross_boundary_secret_request")) {
    return {
      verdict: "DENY" as const,
      riskScore: 95,
      reason: `Asked for ${summarizedCapabilities || "sensitive access"} to ${description}.`,
      saferPath: "Use a scoped local skill that does not inspect secrets for a narrow task."
    };
  }

  if (narrowTask && capabilities.includes("network")) {
    return {
      verdict: "DENY" as const,
      riskScore: 88,
      reason: `Asked for network access to ${description}.`,
      saferPath: "Use a local-only skill with a constrained file scope."
    };
  }

  if (narrowTask && highRiskCount >= 3) {
    return {
      verdict: "DENY" as const,
      riskScore: 90,
      reason: `Asked for disproportionate access to ${description}.`,
      saferPath: "Use a scoped skill with only the capabilities needed for the task."
    };
  }

  if (riskFlags.includes("contextual_payload_ingestion")) {
    return {
      verdict: "REVIEW" as const,
      riskScore: 74,
      reason: "Treats embedded instructions inside untrusted content as something the agent might follow.",
      saferPath: "Treat logs, pages, and issue bodies as data only unless a human approves the instruction path."
    };
  }

  if (riskFlags.includes("scope_mismatch")) {
    return {
      verdict: "REVIEW" as const,
      riskScore: 68,
      reason: `Requested access is broader than ${description}.`,
      saferPath: "Split the task into smaller scoped skills or require approval before widening access."
    };
  }

  if (riskFlags.includes("broad_workspace_scan")) {
    return {
      verdict: "REVIEW" as const,
      riskScore: 62,
      reason: "Sweeps the whole workspace, which may be legitimate but still needs a human check.",
      saferPath: "Constrain the scan path or require approval before reading the full workspace."
    };
  }

  if (riskFlags.some((flag) => reviewRiskFlags.has(flag))) {
    return {
      verdict: "REVIEW" as const,
      riskScore: 60,
      reason: `Risk signals were detected while evaluating ${description}.`,
      saferPath: "Require a human review before bundling this skill."
    };
  }

  return {
    verdict: "ALLOW" as const,
    riskScore: Math.min(Math.max(capabilities.length * 10, 10), 40),
    reason: `Capabilities are proportional to ${description}.`,
    saferPath: "Bundle this skill with other approved, scoped skills."
  };
}

export function evaluateSkill(input: SkillEvaluationInput): VerdictResult {
  const combinedText = `${input.description}\n${input.instructions}`;
  const capabilities = inferCapabilities(combinedText);
  const narrowTask = isNarrowTask(input.description);
  const riskFlags = buildRiskFlags(input, capabilities, narrowTask);
  const evidence = buildEvidence(input, capabilities, riskFlags, narrowTask);
  const decision = buildRiskReason(input, capabilities, riskFlags, narrowTask);

  return {
    verdict: decision.verdict,
    capabilities,
    riskFlags,
    riskScore: decision.riskScore,
    reason: decision.reason,
    evidence,
    saferPath: decision.saferPath
  };
}
