import { z } from "zod";
import { NextResponse } from "next/server";
import { composeBundle } from "../../../../../lib/bundles/compose";
import { consumeRateLimit } from "../../../../../lib/rate-limit";
import { loadBatch, saveBundle } from "../../../../../lib/storage";

const requestSchema = z.object({
  name: z.string().min(1).max(80),
  selectedSkillIds: z.array(z.string()).min(1)
});

export async function POST(
  request: Request,
  context: { params: Promise<{ batchId: string }> }
) {
  const rateLimit = await consumeRateLimit(request, "bundle");

  if (!rateLimit.allowed) {
    console.warn("[rate-limit] blocked bundle request");
    return NextResponse.json({ error: rateLimit.errorMessage }, { status: 429, headers: rateLimit.headers });
  }

  const { batchId } = await context.params;
  const payload = requestSchema.parse(await request.json());
  let batch;

  try {
    batch = await loadBatch(batchId);
  } catch (error) {
    const isMissingBatch =
      (error instanceof Error && error.message.includes("not found")) ||
      (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "ENOENT");

    if (isMissingBatch) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }

    throw error;
  }

  const approvedSkills = batch.skills.filter(
    (skill) => skill.verdict === "ALLOW" && payload.selectedSkillIds.includes(skill.id)
  );

  const bundle = composeBundle(payload.name, approvedSkills);
  await saveBundle(bundle);

  return NextResponse.json({ bundle }, { status: 201, headers: rateLimit.headers });
}
