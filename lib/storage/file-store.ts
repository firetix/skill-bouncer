import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { BatchRecord, BundleRecord } from "../types";

const dataRoot = join(process.cwd(), "data", "demo");
const batchesDir = join(dataRoot, "batches");
const bundlesDir = join(dataRoot, "bundles");

async function ensureDir(path: string) {
  await mkdir(path, { recursive: true });
}

export class FileStorageAdapter {
  readonly kind = "file";

  async saveBatch(batch: BatchRecord) {
    await ensureDir(batchesDir);
    await writeFile(join(batchesDir, `${batch.id}.json`), JSON.stringify(batch, null, 2), "utf8");
  }

  async loadBatch(batchId: string): Promise<BatchRecord> {
    const content = await readFile(join(batchesDir, `${batchId}.json`), "utf8");
    return JSON.parse(content) as BatchRecord;
  }

  async saveBundle(bundle: BundleRecord) {
    await ensureDir(bundlesDir);
    await writeFile(join(bundlesDir, `${bundle.id}.json`), JSON.stringify(bundle, null, 2), "utf8");
  }
}
