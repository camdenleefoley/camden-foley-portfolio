# Portfolio launch checklist

## Current release state

The redesign is a protected draft preview on `design/fitbit-preview` (PR #6).
Production still uses the established public routes and published Contentful
content. A successful preview deployment does not switch those public routes to
the redesign. No merge, content publication, or production promotion is part of
review preparation.

## Before the release candidate

1. Complete phone review of the new entrance, Collections scrolling, galleries,
   and repeated project navigation. Check Safari on the actual phone for lag.
2. Complete desktop/tablet review, light/dark, keyboard navigation, browser
   Back/Forward, and reduced motion.
3. Approve Info copy and the final list of content changes. Keep unfinished Amazon
   placeholders unpublished. Confirm all required linked media/sections are ready.
4. Integrate the approved shared redesign into the existing public Work, Info,
   collection, and project routes. Use published Delivery API content for ordinary
   visitors; retain explicit authenticated draft preview, site login, project
   locks, signed sessions, and existing deep links. Never expose the review-only
   draft endpoint by removing its production guard.
5. Integrate all five existing Collection URLs (/amazon, /anduril, /samsclub,
   /twelvesouth, /walmart) with their existing records and selected projects.
   Review the updated draft media and desktop Process viewer before publishing.
6. Verify the resulting release candidate against real public URL paths in a
   protected deployment. Check collection/project direct entry, refresh, navigation,
   unpublished/locked projects, no password fields in responses, and no draft leaks.
   The shared metadata base is configured for `https://www.camdenleefoley.com`;
   verify the resulting social-image URLs on the public-route candidate.

## Required checks

Use Node 24.x and the lockfile (`npm ci`). Configure local service credentials
privately; never commit environment files or place secret values in commands/logs.

```sh
npm run lint
npm test
npm run build
```

`npm run build` includes `scripts/verify-build.cjs`, which exercises authentication
and routing against a built local app. It requires the configured Contentful and
authentication environment variables. Keep script output redacted. Re-run the
specific browser acceptance flows affected by the candidate; a build alone does
not validate animation, responsive layout, or mobile Safari.

## Release and rollback

- Record the approved Git commit, deployment ID, Contentful entry versions, and
  Figma version in the release record. Verify the Original branch/environment and
  the user's Google Drive backup before changing published content.
- Preserve a Contentful export or version record of every entry to be published.
  Code rollback does not roll back content automatically.
- Confirm Vercel project `camden-foley-portfolio` still tracks
  `camden-foley-portfolio-new` for Production and has the correct New environment,
  API-key environment access, preview secret, revalidation secret, and session key.
  Do not create a replacement Vercel project.
- After explicit final launch approval: publish only approved content and deploy
  the approved release candidate through the established production workflow.
- Check the actual custom domain, key project/collection URLs, password access,
  Info, media, draft preview, and a real publishing webhook delivery. Keep the
  deployment and Contentful rollback records available.
- If a release fails, restore the prior known-good deployment and, where needed,
  the matching Contentful versions. Do not modify Original as part of rollback.

## Organization decisions

Keep existing routes and asset IDs stable during the final review. Do not rename
all files, create duplicate Contentful entries, delete historical assets, or
rewrite the gallery/navigation architecture merely to tidy names before launch.
The review guide is the single current behavior reference; release actions belong
here. Temporary screenshots, browser diagnostics, and credentials stay outside Git.

## Lock-state release acceptance

The author-review route intentionally opens all completed project drafts. The
published New environment currently has seven locked projects among 21 published
projects. Preserve Contentful's per-project flags and existing server checks;
confirm the final approved draft/publication set before release. The redesigned
public cards must show the Figma lock icon for protected projects, prompt for a
valid password/session, and keep their bodies inaccessible before authorization.
Do not reuse the unlocked author-review body-prefetch endpoint on public routes.
