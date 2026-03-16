import { Redis } from "@upstash/redis";
import type { BatchRecord, BundleRecord } from "../types";

const defaultTtlSeconds = 60 * 60 * 24;

export interface KvStoreConfig {
  prefix?: string;
  token: string;
  ttlSeconds?: number;
  url: string;
}

export function coerceStoredRecord<T>(value: T | string | null) {
  if (typeof value === "string") {
    return JSON.parse(value) as T;
  }

  if (value === null) {
    throw new Error("Stored record was empty.");
  }

  return value;
}

export class KvStorageAdapter {
  readonly kind = "kv";

  private readonly prefix: string;
  private readonly redis: Redis;
  private readonly ttlSeconds: number;

  constructor(config: KvStoreConfig) {
    this.prefix = config.prefix ?? "skill-bouncer";
    this.ttlSeconds = config.ttlSeconds ?? defaultTtlSeconds;
    this.redis = new Redis({
      url: config.url,
      token: config.token
    });
  }

  async saveBatch(batch: BatchRecord) {
    await this.redis.set(this.key("batch", batch.id), JSON.stringify(batch), {
      ex: this.ttlSeconds
    });
  }

  async loadBatch(batchId: string): Promise<BatchRecord> {
    const batch = await this.redis.get<BatchRecord | string>(this.key("batch", batchId));

    if (!batch) {
      throw new Error(`Batch ${batchId} was not found.`);
    }

    return coerceStoredRecord(batch);
  }

  async saveBundle(bundle: BundleRecord) {
    await this.redis.set(this.key("bundle", bundle.id), JSON.stringify(bundle), {
      ex: this.ttlSeconds
    });
  }

  private key(kind: "batch" | "bundle", id: string) {
    return `${this.prefix}:${kind}:${id}`;
  }
}
