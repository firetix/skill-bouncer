import { NextResponse } from "next/server";
import { listDatasets } from "../../../lib/datasets/research-dataset";

export async function GET() {
  const datasets = await listDatasets();
  return NextResponse.json({ datasets }, { status: 200 });
}
