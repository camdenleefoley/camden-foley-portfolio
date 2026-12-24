# Fitbit design preview

This is an isolated review of the completed Figma design at `/design-preview/fitbit`.
The route is unavailable on Vercel Production and requires the Contentful environment
`camden-foley-portfolio-new`. Existing public routes, password checks, and Original
content are unchanged. No Contentful content needs publishing to review it.

The page reads the current Fitbit draft and its linked draft sections on the server.
Other Work tiles use published project summaries; no password values are passed to
the browser. Only Fitbit has the new design in this pilot. Other project links and
Info still lead to their existing pages.

## Review

- Open the preview on desktop and mobile.
- Check INTRO, OUTCOME, and ROLE & TEAM; only one panel opens at a time.
- Expand each gallery description. On mobile, swiping or using the arrow keys
  switches the square and lifestyle images together with the description state.
- Choose WORK, scroll to Fitness Trackers, and open its tile. Choose WORK again
  to check the reverse animation and preserved grid scroll position.
- Check browser back/forward and reduced-motion preferences.

The six Amazon placeholders remain unpublished and are excluded from this pilot's
published-content Work grid. This is not the full Work/Info/Collections redesign.

## Source

Figma file `aXO3n1VKyDwbDP4SbfhS7C`: desktop `3521:35119`, mobile `3521:35287`,
mobile gallery states `2813:10441` / `2813:10447`, Work `3521:10870`,
Fitbit transition flow `3619:21744`.

Uses existing Contentful Fitbit photography, exact Figma logo/panel icons,
Instrument Sans, existing rich-text/media components, and Framer Motion.

Before a production release, resolve the dependency security advisory reported by
Next.js 16.4.3 during local verification. This preview does not change dependencies.
