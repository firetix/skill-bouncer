# Deployment

## Public Vercel Deployment

Skill Bouncer is designed to run anonymously on Vercel with repo-backed seeded datasets and TTL-backed KV storage for uploaded batches and bundles.

### Required Environment Variables

Copy [.env.example](./.env.example) into your Vercel project settings:

- `NEXT_PUBLIC_APP_URL`: the public Vercel URL, for example `https://skill-bouncer.vercel.app`
- `KV_REST_API_URL`: your Upstash / Vercel KV REST endpoint
- `KV_REST_API_TOKEN`: the matching REST token

### Storage Behavior

- Local development falls back to file-backed JSON under `data/demo`
- Public deployments switch to KV automatically when both KV env vars are present
- Uploaded batches and bundle manifests are stored with a 24 hour TTL
- Seeded datasets remain repo-backed and read-only

### Abuse Controls

- `POST /api/batches`
  - max `10` files per request
  - max `256 KB` per file
  - max `1 MB` aggregate upload size
  - rate limit: `5` requests per IP per `10` minutes
- `POST /api/batches/:batchId/bundles`
  - rate limit: `20` requests per IP per `10` minutes
- `POST /api/datasets/:datasetId/batches`
  - rate limit: `20` requests per IP per `10` minutes

### Monitoring

- Enable Vercel Web Analytics for top referrers and page-level traffic
- Watch Vercel request/error logs for `rate-limit` and `validation` markers
- Track upload error rate and batch sizes from route logs during launch week
- Keep the public demo anonymous until usage justifies auth or account-level quotas

### Smoke Test Against A Deployed URL

The Playwright config supports an external base URL:

```bash
PLAYWRIGHT_BASE_URL=https://your-skill-bouncer.vercel.app \
  npx playwright test tests/e2e/skill-bouncer.spec.ts
```

### Public Repo Export

To create a clean export for a fresh public GitHub repo:

```bash
npm run public:export
```

The export lands in `dist/public-repo` and excludes internal planning artifacts plus local test/build output.
