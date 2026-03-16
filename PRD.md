# Skill Bouncer PRD

## One-Liner

An open-source intake gate that screens third-party `SKILL.md` files before they reach an agent bundle.

## Product Position

Skill Bouncer is not trying to be a general runtime AI security platform. The wedge is narrower and easier to understand:

- inspect the skill before install
- deny overreach with a readable receipt
- bundle only the approved survivors

That makes the product legible in a short demo and useful as an open-source control that can sit in front of registries or internal skill catalogs.

## Problem

Skill installation is still mostly trust-based. A skill can claim a small job while quietly asking for shell, unrestricted filesystem access, network access, or secrets. Builders need a pre-install checkpoint that is faster than a manual review but more concrete than vibes.

## Target Users

- Developers assembling agents from third-party skills
- Teams curating internal skill registries or MCP-style tool bundles
- Security-minded builders who want a narrow, explainable intake control
- Hackathon judges and early adopters evaluating practical agent-security products

## Product Requirements

### FR-1: Anonymous Skill Intake

- Accept plain markdown skill files
- Enforce upload caps suitable for a public demo
- Treat all uploaded content as untrusted text

### FR-2: Deterministic Analysis

- Parse frontmatter and instructions
- Infer a fixed capability taxonomy
- Apply explicit risk flags and policy rules
- Produce stable `ALLOW`, `REVIEW`, or `DENY` results

### FR-3: Explainable Receipts

- Show one short reason line
- Quote exact lines from the skill text
- Suggest a safer path instead of only blocking

### FR-4: Seeded Research Eval

- Ship a built-in `research-10` dataset
- Attach provenance links and curated ground truth
- Surface matched versus missed verdicts directly in the UI

### FR-5: Bundle Composition

- Allow only approved skills into a bundle
- Generate a deterministic manifest
- Keep the bundle flow available for both uploaded and seeded batches

### FR-6: Public Deployment Safety

- Use TTL-backed KV storage in public deployments
- Rate-limit anonymous routes
- Avoid public listing of stored user batches
- Support smoke testing against the deployed URL

## Non-Goals

- Runtime sandbox execution
- Auth, accounts, or team review queues
- Full MCP registry hosting
- Broad AI-security claims outside pre-install intake review

## Success Criteria

- A first-time visitor understands the product in under 15 seconds
- A denial receipt is readable in under 3 seconds
- The seeded dataset shows selectivity, not a blanket blocklist
- Anonymous users can upload, inspect, and bundle safely on a public Vercel deploy
- Repo onboarding works from a clean clone with documented env vars and CI

## Constraints

- Deterministic backend behavior
- Repo-backed seeded datasets
- No execution of uploaded content
- No external API dependency for the main product flow other than optional KV in production
