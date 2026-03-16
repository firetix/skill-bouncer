export type StorageMode = "file" | "kv";

export interface RuntimeConfig {
  appUrl?: string;
  kvRestApiToken?: string;
  kvRestApiUrl?: string;
  storageMode: StorageMode;
}

export function resolveStorageMode(env: NodeJS.ProcessEnv = process.env): StorageMode {
  return env.KV_REST_API_URL && env.KV_REST_API_TOKEN ? "kv" : "file";
}

export function readRuntimeConfig(env: NodeJS.ProcessEnv = process.env): RuntimeConfig {
  const appUrl = env.NEXT_PUBLIC_APP_URL;
  const kvRestApiUrl = env.KV_REST_API_URL;
  const kvRestApiToken = env.KV_REST_API_TOKEN;

  return {
    appUrl,
    kvRestApiToken,
    kvRestApiUrl,
    storageMode: resolveStorageMode(env)
  };
}

export function readMetadataBase(env: NodeJS.ProcessEnv = process.env) {
  const { appUrl } = readRuntimeConfig(env);
  return appUrl ? new URL(appUrl) : undefined;
}
