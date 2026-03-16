# Public Release Checklist

## Repo Safety

- Run `npm run release:check`
- Review `.public-releaseignore` and `.gitattributes`
- Create a clean export with `npm run public:export`
- Publish from the export into a fresh public repo or squashed public branch
- Replace placeholder repo URLs in `.github/ISSUE_TEMPLATE/config.yml`

## Deployment

- Provision Vercel KV or Upstash Redis
- Set `KV_REST_API_URL`, `KV_REST_API_TOKEN`, and `NEXT_PUBLIC_APP_URL`
- Deploy the app to Vercel
- Run the deployed smoke test:

```bash
PLAYWRIGHT_BASE_URL=https://your-skill-bouncer.vercel.app \
  npx playwright test tests/e2e/skill-bouncer.spec.ts
```

## Content

- Confirm [docs/public-launch/launch-kit.md](./launch-kit.md) still matches the published repo and demo URLs
- Add one demo GIF and three screenshots to the README
- Create the first GitHub release from the public repo

## Launch Order

1. GitHub repo and Vercel demo
2. GitHub release
3. X thread
4. LinkedIn post
5. Show HN
6. Dev.to and Hashnode article
7. Community posts and direct outreach
