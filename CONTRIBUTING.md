# Contributing

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Verification

Run the same checks used in CI before opening a pull request:

```bash
npm test
npm run build
npx playwright test tests/e2e/skill-bouncer.spec.ts
```

For deployment or release work, also run:

```bash
npm run release:check
```

## Contribution Guidelines

- Keep route contracts stable unless the change is intentional and documented.
- Preserve the seeded `research-10` dataset as reconstructed examples, not copied exploit payloads.
- Prefer deterministic policy changes with tests for both the positive and negative case.
- Do not introduce code that executes uploaded skill content.
- Keep README, PRD, and architecture docs aligned with product reality.

## Pull Requests

- Open small, reviewable changes when possible.
- Include screenshots or terminal output when UI or deployment behavior changes.
- Document any new environment variables or operational tradeoffs in the PR body.
