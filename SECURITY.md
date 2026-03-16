# Security Policy

## Scope

Skill Bouncer treats uploaded `SKILL.md` files and seeded dataset samples as untrusted text. The app never executes uploaded content, but it does parse and persist analysis results. Public deployments should use TTL-backed KV storage, upload limits, and route rate limits.

## Reporting A Vulnerability

If you find a security issue, please avoid opening a public issue with exploit details.

1. Use GitHub private vulnerability reporting if it is enabled for the public repo.
2. If private reporting is not enabled, contact the maintainer privately before disclosure.
3. Include the affected route or component, reproduction steps, and expected impact.

Please replace any maintainer-specific contact details before publishing the repo if you want a custom disclosure path.

## Deployment Expectations

- Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` for public deployments.
- Set `NEXT_PUBLIC_APP_URL` to the public Vercel domain.
- Keep the default upload caps and rate limits unless you have compensating controls.
- Run `npm run release:check` before public release cuts.
