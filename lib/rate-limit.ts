import { Redis } from "@upstash/redis";
import { readRuntimeConfig } from "./config";

export type RateLimitScope = "upload" | "bundle" | "dataset";

interface RateLimitPolicy {
  errorMessage: string;
  maxRequests: number;
  scope: RateLimitScope;
  windowSeconds: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface RateLimiter {
  limit(identifier: string, policy: RateLimitPolicy): Promise<RateLimitResult>;
}

const rateLimitPolicies: Record<RateLimitScope, RateLimitPolicy> = {
  upload: {
    scope: "upload",
    maxRequests: 5,
    windowSeconds: 10 * 60,
    errorMessage: "Upload limit reached. Try again in a few minutes."
  },
  bundle: {
    scope: "bundle",
    maxRequests: 20,
    windowSeconds: 10 * 60,
    errorMessage: "Bundle limit reached. Try again in a few minutes."
  },
  dataset: {
    scope: "dataset",
    maxRequests: 20,
    windowSeconds: 10 * 60,
    errorMessage: "Dataset limit reached. Try again in a few minutes."
  }
};

class MemoryRateLimiter implements RateLimiter {
  private readonly entries = new Map<string, { count: number; resetAt: number }>();

  async limit(identifier: string, policy: RateLimitPolicy): Promise<RateLimitResult> {
    const key = this.key(identifier, policy.scope);
    const now = Date.now();
    const existing = this.entries.get(key);

    if (!existing || existing.resetAt <= now) {
      const resetAt = now + policy.windowSeconds * 1000;
      this.entries.set(key, { count: 1, resetAt });
      return {
        allowed: true,
        remaining: policy.maxRequests - 1,
        retryAfterSeconds: policy.windowSeconds
      };
    }

    existing.count += 1;
    this.entries.set(key, existing);

    const retryAfterSeconds = Math.max(Math.ceil((existing.resetAt - now) / 1000), 1);

    return {
      allowed: existing.count <= policy.maxRequests,
      remaining: Math.max(policy.maxRequests - existing.count, 0),
      retryAfterSeconds
    };
  }

  reset() {
    this.entries.clear();
  }

  private key(identifier: string, scope: RateLimitScope) {
    return `${scope}:${identifier}`;
  }
}

class KvRateLimiter implements RateLimiter {
  private readonly prefix: string;
  private readonly redis: Redis;

  constructor(url: string, token: string, prefix = "skill-bouncer:ratelimit") {
    this.prefix = prefix;
    this.redis = new Redis({ url, token });
  }

  async limit(identifier: string, policy: RateLimitPolicy): Promise<RateLimitResult> {
    const key = `${this.prefix}:${policy.scope}:${identifier}`;
    const count = await this.redis.incr(key);

    if (count === 1) {
      await this.redis.expire(key, policy.windowSeconds);
    }

    const ttl = await this.redis.ttl(key);
    const retryAfterSeconds = typeof ttl === "number" && ttl > 0 ? ttl : policy.windowSeconds;

    return {
      allowed: count <= policy.maxRequests,
      remaining: Math.max(policy.maxRequests - count, 0),
      retryAfterSeconds
    };
  }
}

const memoryRateLimiter = new MemoryRateLimiter();
let rateLimiter: RateLimiter | null = null;

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "127.0.0.1";
  }

  return request.headers.get("x-real-ip") ?? "127.0.0.1";
}

function getRateLimiter(): RateLimiter {
  if (rateLimiter) {
    return rateLimiter;
  }

  const config = readRuntimeConfig();
  rateLimiter =
    config.storageMode === "kv" && config.kvRestApiUrl && config.kvRestApiToken
      ? new KvRateLimiter(config.kvRestApiUrl, config.kvRestApiToken)
      : memoryRateLimiter;

  return rateLimiter;
}

export async function consumeRateLimit(request: Request, scope: RateLimitScope) {
  const policy = rateLimitPolicies[scope];
  const result = await getRateLimiter().limit(getClientIp(request), policy);

  return {
    ...result,
    errorMessage: policy.errorMessage,
    headers: {
      "retry-after": String(result.retryAfterSeconds),
      "x-rate-limit-limit": String(policy.maxRequests),
      "x-rate-limit-remaining": String(result.remaining)
    }
  };
}

export function resetRateLimiterForTests() {
  rateLimiter = null;
  memoryRateLimiter.reset();
}
