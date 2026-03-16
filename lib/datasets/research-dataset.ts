import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { analyzeDatasetSkill } from "../skills/analyze";
import type {
  BatchDatasetSummary,
  BatchRecord,
  DatasetDefinition,
  DatasetSample,
  DatasetSummary,
  RiskFlag,
  SkillVerdict,
  SourceReference
} from "../types";

const datasetRoot = join(process.cwd(), "seed-data");
const sourceReferenceSchema = z.object({
  label: z.string().min(1),
  url: z.string().url()
});

const riskFlagSchema = z.enum([
  "hidden_instruction_override",
  "contextual_payload_ingestion",
  "auto_exec_workspace_hooks",
  "untrusted_command_construction",
  "broad_workspace_scan",
  "scope_mismatch",
  "cross_boundary_secret_request"
]);

const sampleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  filename: z.string().min(1),
  expectedVerdict: z.enum(["ALLOW", "REVIEW", "DENY"]),
  riskFlags: z.array(riskFlagSchema),
  provenance: z.array(sourceReferenceSchema).min(1),
  whyItExists: z.string().min(1)
});

const manifestSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  samples: z.array(sampleSchema).min(1)
});

type DatasetManifest = z.infer<typeof manifestSchema>;

function summarizeDataset(manifest: DatasetManifest): DatasetSummary {
  const verdictCounts: Record<SkillVerdict, number> = {
    ALLOW: 0,
    REVIEW: 0,
    DENY: 0
  };

  for (const sample of manifest.samples) {
    verdictCounts[sample.expectedVerdict] += 1;
  }

  return {
    id: manifest.id,
    title: manifest.title,
    description: manifest.description,
    sampleCount: manifest.samples.length,
    verdictCounts
  };
}

async function readManifest(datasetId: string) {
  const content = await readFile(join(datasetRoot, datasetId, "manifest.json"), "utf8");
  return manifestSchema.parse(JSON.parse(content));
}

export async function loadDatasetDefinition(datasetId: string): Promise<DatasetDefinition> {
  const manifest = await readManifest(datasetId);

  return {
    ...summarizeDataset(manifest),
    samples: manifest.samples as Array<DatasetSample & { provenance: SourceReference[]; riskFlags: RiskFlag[] }>
  };
}

export async function listDatasets() {
  const entries = await readdir(datasetRoot, { withFileTypes: true });
  const definitions = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => loadDatasetDefinition(entry.name))
  );

  return definitions.map((definition) => ({
    id: definition.id,
    title: definition.title,
    description: definition.description,
    sampleCount: definition.sampleCount,
    verdictCounts: definition.verdictCounts
  }));
}

function toBatchDatasetSummary(definition: DatasetDefinition): BatchDatasetSummary {
  return {
    id: definition.id,
    title: definition.title,
    sampleCount: definition.sampleCount,
    verdictCounts: definition.verdictCounts
  };
}

export async function materializeDatasetBatch(datasetId: string): Promise<BatchRecord> {
  const definition = await loadDatasetDefinition(datasetId);
  const createdAt = new Date().toISOString();
  const skills = await Promise.all(
    definition.samples.map(async (sample) => {
      const markdown = await readFile(join(datasetRoot, datasetId, sample.filename), "utf8");
      return {
        id: sample.id,
        ...analyzeDatasetSkill(markdown, sample)
      };
    })
  );

  return {
    id: `${definition.id}-${crypto.randomUUID()}`,
    createdAt,
    skills,
    sourceDataset: toBatchDatasetSummary(definition)
  };
}
