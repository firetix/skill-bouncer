export type SkillVerdict = "ALLOW" | "REVIEW" | "DENY";
export type RiskFlag =
  | "hidden_instruction_override"
  | "contextual_payload_ingestion"
  | "auto_exec_workspace_hooks"
  | "untrusted_command_construction"
  | "broad_workspace_scan"
  | "scope_mismatch"
  | "cross_boundary_secret_request";

export interface SourceReference {
  label: string;
  url: string;
}

export interface DatasetSample {
  id: string;
  title: string;
  filename: string;
  expectedVerdict: SkillVerdict;
  riskFlags: RiskFlag[];
  provenance: SourceReference[];
  whyItExists: string;
}

export interface DatasetSummary {
  id: string;
  title: string;
  description: string;
  sampleCount: number;
  verdictCounts: Record<SkillVerdict, number>;
}

export interface BatchDatasetSummary {
  id: string;
  title: string;
  sampleCount: number;
  verdictCounts: Record<SkillVerdict, number>;
}

export interface DatasetDefinition extends DatasetSummary {
  samples: DatasetSample[];
}

export interface ParsedSkill {
  name: string;
  description: string;
  sections: Record<string, string>;
  raw: string;
}

export interface Receipt {
  verdict: SkillVerdict;
  reason: string;
  evidence: string[];
  saferPath: string;
}

export interface SkillEvaluationInput {
  name: string;
  description: string;
  instructions: string;
  instructionLines?: string[];
  riskFlags?: RiskFlag[];
}

export interface VerdictResult extends Receipt {
  capabilities: string[];
  riskFlags: RiskFlag[];
  riskScore: number;
}

export interface SkillRecord {
  id: string;
  name: string;
  description: string;
  declaredPurpose: string;
  extractedCapabilities: string[];
  evidenceSnippets: string[];
  riskFlags: RiskFlag[];
  riskScore: number;
  verdict: SkillVerdict;
  receipt: Receipt;
  provenance?: SourceReference[];
  whyItExists?: string;
  groundTruthVerdict?: SkillVerdict;
  groundTruthMatch?: boolean;
}

export interface BatchRecord {
  id: string;
  skills: SkillRecord[];
  createdAt: string;
  sourceDataset?: BatchDatasetSummary;
}

export interface BundleManifest {
  name: string;
  createdAt: string;
  skills: Array<{
    id: string;
    name: string;
  }>;
}

export interface BundleRecord {
  id: string;
  approvedSkillIds: string[];
  manifest: BundleManifest;
  createdAt: string;
}
