import { readRuntimeConfig } from "../config";
import type { BatchRecord, BundleRecord } from "../types";
import { FileStorageAdapter } from "./file-store";
import { KvStorageAdapter } from "./kv-store";

export interface StorageAdapter {
  readonly kind: "file" | "kv";
  loadBatch(batchId: string): Promise<BatchRecord>;
  saveBatch(batch: BatchRecord): Promise<void>;
  saveBundle(bundle: BundleRecord): Promise<void>;
}

let storageAdapter: StorageAdapter | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (storageAdapter) {
    return storageAdapter;
  }

  const config = readRuntimeConfig();

  storageAdapter =
    config.storageMode === "kv" && config.kvRestApiUrl && config.kvRestApiToken
      ? new KvStorageAdapter({
          url: config.kvRestApiUrl,
          token: config.kvRestApiToken
        })
      : new FileStorageAdapter();

  return storageAdapter;
}

export async function saveBatch(batch: BatchRecord) {
  await getStorageAdapter().saveBatch(batch);
}

export async function loadBatch(batchId: string) {
  return getStorageAdapter().loadBatch(batchId);
}

export async function saveBundle(bundle: BundleRecord) {
  await getStorageAdapter().saveBundle(bundle);
}

export function resetStorageAdapterForTests() {
  storageAdapter = null;
}
