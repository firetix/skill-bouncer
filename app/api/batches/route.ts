import { z } from "zod";
import { NextResponse } from "next/server";
import { analyzeSkillMarkdown, buildReviewRecord, skillIdFromFilename } from "../../../lib/skills/analyze";
import { consumeRateLimit } from "../../../lib/rate-limit";
import { saveBatch } from "../../../lib/storage";
import type { BatchRecord, SkillRecord } from "../../../lib/types";

const maxFilesPerBatch = 10;
const maxFileSize = 256 * 1024;
const maxTotalBatchSize = 1024 * 1024;
const allowedExtension = /\.md$/i;
const allowedMimeTypes = new Set(["", "text/markdown", "text/plain"]);

const batchResponseSchema = z.object({
  batchId: z.string(),
  skills: z.array(
    z.object({
      id: z.string(),
      verdict: z.enum(["ALLOW", "REVIEW", "DENY"])
    }).passthrough()
  )
});

function validateSkillFile(file: File) {
  if (!allowedExtension.test(file.name)) {
    throw new Error("Only .md skill files are supported.");
  }

  if (!allowedMimeTypes.has(file.type)) {
    throw new Error("Unsupported file type.");
  }

  if (file.size > maxFileSize) {
    throw new Error("File is too large.");
  }
}

function validateBatch(files: File[]) {
  if (files.length > maxFilesPerBatch) {
    return "Upload up to 10 markdown skill files at a time.";
  }

  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  if (totalSize > maxTotalBatchSize) {
    return "Upload batch exceeds the 1 MB total limit.";
  }

  return null;
}

export async function POST(request: Request) {
  const rateLimit = await consumeRateLimit(request, "upload");

  if (!rateLimit.allowed) {
    console.warn("[rate-limit] blocked upload batch request");
    return NextResponse.json({ error: rateLimit.errorMessage }, { status: 429, headers: rateLimit.headers });
  }

  const formData = await request.formData();
  const files = formData.getAll("skills").filter((value): value is File => value instanceof File);

  if (files.length === 0) {
    return NextResponse.json({ error: "No skill files uploaded." }, { status: 400 });
  }

  const batchValidationError = validateBatch(files);
  if (batchValidationError) {
    console.warn("[validation] rejected upload batch", batchValidationError);
    return NextResponse.json({ error: batchValidationError }, { status: 400 });
  }

  const batchId = crypto.randomUUID();
  const skills: SkillRecord[] = [];

  for (const [index, file] of files.entries()) {
    const id = skillIdFromFilename(file.name, index);

    try {
      validateSkillFile(file);
      const markdown = await file.text();
      const analyzed = analyzeSkillMarkdown(markdown, file.name);
      skills.push({ id, ...analyzed });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Could not parse skill metadata safely.";
      skills.push({
        id,
        ...buildReviewRecord(file.name, reason.includes("frontmatter") ? "Could not parse skill metadata safely." : reason)
      });
    }
  }

  const batch: BatchRecord = {
    id: batchId,
    createdAt: new Date().toISOString(),
    skills
  };

  await saveBatch(batch);

  return NextResponse.json(
    batchResponseSchema.parse({
      batchId,
      skills
    }),
    { status: 201, headers: rateLimit.headers }
  );
}
