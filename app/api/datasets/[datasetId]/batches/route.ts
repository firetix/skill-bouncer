import { NextResponse } from "next/server";
import { materializeDatasetBatch } from "../../../../../lib/datasets/research-dataset";
import { consumeRateLimit } from "../../../../../lib/rate-limit";
import { saveBatch } from "../../../../../lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ datasetId: string }> }
) {
  const rateLimit = await consumeRateLimit(request, "dataset");

  if (!rateLimit.allowed) {
    console.warn("[rate-limit] blocked dataset load");
    return NextResponse.json({ error: rateLimit.errorMessage }, { status: 429, headers: rateLimit.headers });
  }

  const { datasetId } = await context.params;

  try {
    const batch = await materializeDatasetBatch(datasetId);
    await saveBatch(batch);

    return NextResponse.json(
      {
        batchId: batch.id,
        skills: batch.skills,
        dataset: batch.sourceDataset
      },
      { status: 201, headers: rateLimit.headers }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Could not load the requested dataset."
      },
      { status: 404 }
    );
  }
}
