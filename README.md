# Skill Bouncer

**TSA for agent skills. Scan the skill before install, deny overreach with a readable receipt, then bundle the safe ones.**

Skill Bouncer is an open-source Next.js app for reviewing third-party `SKILL.md` files before they reach an agent bundle. It parses the skill, infers implied capabilities, applies deterministic policy rules, shows an explainable `ALLOW` / `REVIEW` / `DENY` receipt, and lets you compose a bundle from the approved set.

Live demo: [skill-bouncer.vercel.app](https://skill-bouncer.vercel.app)

## Demo

![Skill Bouncer demo](./output/playwright/launch-demo.gif)

Additional screenshots:

- [Home / intake state](./output/playwright/launch-home.png)
- [Seeded research dataset](./output/playwright/launch-research-dataset.png)
- [Denied receipt with quoted evidence](./output/playwright/launch-deny-receipt.png)
- [Approved bundle summary](./output/playwright/launch-bundle-summary.png)

## Why This Exists

Most agent ecosystems still treat skill installation as a trust problem. A skill can claim a narrow job while quietly asking for shell access, broad filesystem reads, or secret access. Skill Bouncer is intentionally narrower than a full runtime AI firewall: it is a fast intake gate for pre-install review.

That positioning matters:

- Runtime AI security platforms focus on live enforcement and governance.
- Eval tools focus on generic testing and prompt attacks.
- MCP registries focus on discovery and distribution.
- Skill Bouncer sits earlier in the workflow: *before* a third-party skill is trusted or bundled.

## What You Can Do

- Upload your own markdown skill batch anonymously
- Load the built-in `research-10` dataset with curated allow/review/deny ground truth
- Inspect receipts with exact quoted evidence lines from the skill
- See provenance links for seeded research samples
- Build a clean bundle from approved skills only

## Product Scope

Included in v1:

- Plain `SKILL.md` intake
- Deterministic capability extraction and policy evaluation
- Explainable receipts with exact quoted evidence
- Repo-backed seeded dataset flow
- Bundle composition from approved skills
- Public-deploy abuse controls for anonymous uploads

Explicitly out of scope:

- Runtime sandbox enforcement
- Marketplace publishing
- Authentication and teams
- Broad “AI firewall” claims beyond pre-install intake gating

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Public Deployment Model

- Development uses file-backed JSON under `data/demo`
- Public Vercel deployments switch to KV automatically when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set
- Uploaded batches and bundles expire after 24 hours in KV
- Repo-backed seeded datasets stay read-only
- Anonymous uploads are limited to 10 files, 256 KB per file, 1 MB total, plus per-route rate limits

Deployment details and env setup live in [DEPLOYMENT.md](./DEPLOYMENT.md).

## Verification

```bash
npm test
npm run build
npx playwright test tests/e2e/skill-bouncer.spec.ts
```

To smoke test a deployed URL:

```bash
PLAYWRIGHT_BASE_URL=https://your-skill-bouncer.vercel.app \
  npx playwright test tests/e2e/skill-bouncer.spec.ts
```

## Public Release Workflow

- `npm run release:check`
  - runs the docs check, secret-pattern scan, dependency audit, tests, and build
- `npm run public:export`
  - creates `dist/public-repo` without internal planning artifacts or local build output

## Repo Layout

```text
app/                   Next.js pages and route handlers
components/            Upload, triage, receipt, and bundle UI
lib/                   Parser, analyzer, storage, datasets, and rate limits
seed-data/             Built-in `research-10` dataset
tests/                 Unit, integration, and Playwright coverage
docs/public-launch/    Positioning, launch copy, and distribution assets
```

## Launch Material

- Competitor and positioning brief:
  [docs/public-launch/competitor-landscape.md](./docs/public-launch/competitor-landscape.md)
- Launch content pack:
  [docs/public-launch/launch-kit.md](./docs/public-launch/launch-kit.md)
- Public release checklist:
  [docs/public-launch/public-release-checklist.md](./docs/public-launch/public-release-checklist.md)

## License

MIT. See [LICENSE](./LICENSE).
