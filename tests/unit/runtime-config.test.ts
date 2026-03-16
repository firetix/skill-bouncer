import { readRuntimeConfig, resolveStorageMode } from "../../lib/config";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

test("defaults to local file storage when KV credentials are absent", () => {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;

  expect(resolveStorageMode(process.env)).toBe("file");
});

test("switches to KV storage when both production credentials are present", () => {
  process.env.KV_REST_API_URL = "https://example.upstash.io";
  process.env.KV_REST_API_TOKEN = "token";

  expect(resolveStorageMode(process.env)).toBe("kv");
});

test("reads the public app URL when configured", () => {
  process.env.NEXT_PUBLIC_APP_URL = "https://skill-bouncer.example";

  expect(readRuntimeConfig()).toEqual({
    appUrl: "https://skill-bouncer.example",
    kvRestApiToken: undefined,
    kvRestApiUrl: undefined,
    storageMode: "file"
  });
});
