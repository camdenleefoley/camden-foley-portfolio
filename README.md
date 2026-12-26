# Camden Foley portfolio

Next.js portfolio backed by Contentful and deployed through the existing Vercel
project `camden-foley-portfolio`. Use Node.js 24.x and the committed lockfile.

## Local development

```sh
npm ci
npm run dev
```

Configure credentials in private local environment files or Vercel environment
variables. Never commit credentials, exports containing private data, or session
values. See the existing verification scripts for required configuration.

## Branches and content

- `camden-foley-portfolio-new`: ongoing production code.
- `design/fitbit-preview`: protected redesign review, draft PR #6.
- `camden-foley-portfolio-original`: preserved handover baseline; leave unchanged.

Contentful New is `camden-foley-portfolio-new`; `master` aliases it. Original uses
its separate preserved environment. Ordinary public routes read published content;
the isolated design review reads New drafts and is disabled on Vercel Production.
Publishing triggers the authenticated `/api/revalidation` webhook.

## Review and release

- [Current design preview guide](docs/fitbit-design-preview.md): links, source map,
  behavior, and review boundaries.
- [Launch checklist](docs/launch-checklist.md): final acceptance, public-route
  integration, content publication, release, and rollback.

```sh
npm run lint
npm test
npm run build
```

The build includes authenticated localhost regression checks and requires service
configuration. Check a protected Vercel preview before any merge to New. Confirm
Production still tracks New after reconnecting GitHub.

## Access and secrets

Password access uses signed eight-hour sessions. `SESSION_SECRET` must be a
randomly generated value of at least 32 characters, stored as a Vercel Secret,
with independent values for Production, Preview, and Development. Rotation
invalidates existing sessions; never reuse a site password as the signing key.
Contentful preview and revalidation secrets must also remain independent.
