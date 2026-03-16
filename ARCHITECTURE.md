# Skill Bouncer Architecture

## System Overview

Skill Bouncer is a single Next.js app with a deterministic analysis pipeline and a small public-deployment runtime boundary.

```text
Upload UI / Seeded Dataset Loader
              |
              v
       Route Handlers
              |
              v
Parser -> Capability Extractor -> Risk Flags -> Policy Engine -> Receipt Renderer
              |                                                     |
              v                                                     v
        Storage Adapter -------------------------------------> Triage + Detail UI
              |
              v
        Bundle Composer
```

## Core Units

### Frontend

- Uploads local markdown files or loads the built-in `research-10` dataset
- Renders triage cards sorted by risk score
- Shows receipt details, ground truth, and provenance
- Allows bundle creation from approved skills only

### Parser

- Reads `SKILL.md` frontmatter and section bodies
- Preserves raw source and exact quoted evidence lines for receipts
- Falls back to `REVIEW` when metadata is malformed

### Capability And Risk Inference

- Maps skill text into a fixed capability taxonomy
- Applies explicit risk flags such as hidden overrides, broad scans, and untrusted command construction
- Feeds deterministic signals into the policy engine

### Policy Engine

- Produces `ALLOW`, `REVIEW`, or `DENY`
- Combines explicit risk flags with inferred capabilities
- Emits a short reason, exact evidence lines, safer path, and risk score

### Storage Adapter

- Uses file-backed JSON in local development
- Uses TTL-backed KV in public deployments when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set
- Persists analyzed batches and bundle manifests behind the same interface

### Rate Limiter

- Uses in-memory limits locally
- Uses KV-backed counters in public deployments
- Protects anonymous upload, bundle, and seeded-dataset routes with explicit per-IP quotas

## Route Surface

### `GET /api/datasets`

- Lists built-in datasets and summary counts

### `POST /api/datasets/:datasetId/batches`

- Materializes a seeded dataset batch
- Persists it through the storage adapter
- Returns analyzed skill records plus dataset metadata

### `POST /api/batches`

- Accepts uploaded markdown skills
- Enforces file count, file size, aggregate size, and per-IP rate limits
- Parses, analyzes, persists, and returns the batch

### `POST /api/batches/:batchId/bundles`

- Accepts a bundle name and selected skill IDs
- Filters to approved skills only
- Persists and returns a bundle manifest

## Public Deployment Constraints

- No uploaded content is executed
- Uploaded batches and bundles are auto-expired after 24 hours in KV
- There is no public batch listing route
- Anonymous access stays enabled only because the upload caps and rate limits are enforced server-side

## Error Handling

- Malformed skill: mark the item as `REVIEW`
- Missing dataset: return `404`
- Missing batch during bundle creation: return `404`
- Upload cap or rate-limit breach: return a clear `400` or `429`

## Operational Notes

- Route logs include `rate-limit` and `validation` markers for Vercel log filtering
- `PLAYWRIGHT_BASE_URL` allows the same smoke suite to run against a deployed domain
- `.gitattributes` and `scripts/export-public-repo.sh` support a clean public repo export
