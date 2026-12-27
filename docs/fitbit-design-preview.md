# Portfolio design review

The complete redesign is reviewed at `/design-preview/fitbit`. The historical
route name is retained so existing review links continue working; it now covers
all completed projects, Work, Info, and Collections.

## Review links

Append these hashes to the latest authenticated Vercel preview URL:

| Screen        | Path                                                          |
| ------------- | ------------------------------------------------------------- |
| Work          | `/design-preview/fitbit#work`                                 |
| Collections   | `/design-preview/fitbit#collections`                          |
| Info          | `/design-preview/fitbit#info`                                 |
| Fitbit        | `/design-preview/fitbit#fitbit`                               |
| Other project | `/design-preview/fitbit#project/<slug-without-leading-slash>` |

Vercel Authentication protects unpublished review content. It can require the
reviewer to sign in. It is separate from the public site's project-password
sessions. Do not create anonymous sharing links to bypass this boundary.

## Sources and boundaries

- Repository: `camdenleefoley/camden-foley-portfolio`.
- Review branch: `design/fitbit-preview`; draft PR #6 targets
  `camden-foley-portfolio-new`.
- Production branch: `camden-foley-portfolio-new`.
- Original backup branch: `camden-foley-portfolio-original`; preserve it unchanged.
- Contentful space: `3bqquvn9o16i`. All review content comes from existing entries
  in `camden-foley-portfolio-new`; `master` aliases that environment.
- Figma file: `aXO3n1VKyDwbDP4SbfhS7C`; Components page `9:132`, Final page `9:68`.
- Content, media, and copy use existing Contentful drafts. The Work design JSON
  holds ordering and placeholder flags, not duplicate project copy.
- All 23 completed projects use the shared new layout. Six unfinished Amazon
  placeholders remain unpublished and cannot open project bodies.
- `/api/design-preview/project` uses an allowlist and excludes password fields.
  Both this endpoint and the review page return 404 on Vercel Production and
  refuse environments other than New. These guards must remain until a separate
  public renderer is wired to published content and existing access checks.

## Code organization

| Location                                             | Responsibility                                    |
| ---------------------------------------------------- | ------------------------------------------------- |
| `src/app/design-preview/fitbit/page.jsx`             | Guarded review entry point                        |
| `src/app/_components/portfolio/portfolio-shell.jsx`  | Navigation, project state, overview and galleries |
| `src/app/_components/portfolio/supporting-pages.jsx` | Info and Collections                              |
| `src/app/_components/portfolio/artwork.jsx`          | Shared project artwork                            |
| `src/app/_components/portfolio/four-image-stage.jsx` | Masked mobile four-image expansion and carousel   |
| `src/app/_components/portfolio/process-viewer.jsx`   | Desktop Process overlay using existing CMS slides |
| `src/app/_components/portfolio/page-motion.js`       | Shared entrances and interruptible scrolling      |
| `src/app/_components/portfolio/tile-transition.js`   | Measured tile overlay and text layers             |
| `src/app/_components/portfolio/reveal-panel.js`      | Expansion/collapse scroll geometry                |
| `src/lib/api/design-preview.js`                      | Password-free draft queries and mapping           |
| `src/lib/work-design.json`                           | Work ordering and unfinished flags                |

## Current behavior

- Visible text groups and tiles enter from below the viewport at zero opacity,
  rising/fading over 1100ms with 50ms stagger capped at 300ms. Content clicks wait until the
  entrance finishes, while scrolling remains available and does not cancel it.
  Reduced-motion preferences skip it. Figma's existing
  Components and Final layers carry equivalent fixed-artboard keyframes; browser
  offsets adapt to the actual viewport.
- Work/project transitions use one overlay with separate fixed-font text layers.
  Duration responds to horizontal travel. Collection-origin projects return to
  their matching main Work tile. An offscreen project hero can still use the
  intentional 600ms dissolve. Back/Forward follows the same navigation path.
- Desktop overview panels remain independent of page scrolling. Mobile centering
  accounts for an adjacent accordion collapsing. Gallery expansion/collapse uses
  gentle, interruptible scrolling and considers the final closing slogan.
- Four-image sections use square desktop cells and a mobile 2×2 grid. Mobile
  expansion/swipes use clipped entering/exiting transform layers. Existing shared
  or individual Contentful descriptions determine caption behavior.
- Image arrows use sampled black/white colors without shadows or pill backgrounds.
  Image dragging/context menus are discouraged; this cannot prevent saving assets.
- Collections uses 40px desktop / 20px mobile top and side padding, a 40px bottom
  gap, and an 100px / 80px divider approach. The button aligns the portfolio divider
  with the header. Scrolling is free: there is no native snapping or boundary
  handler forcing the reader to the top.
- Media accepts images and MP4/WebM/MOV assets. Existing content models support
  video; actual Fitbit video replacements are a separate content task.
- Light/dark follows the device theme. Photos are not inverted. Footer and Info
  styling follow the shared Figma designs.

## Verification and remaining review

Build, lint, six session tests, responsive interaction checks at
402/768/960/1440/1728px, reduced motion, Collection return/free scrolling, desktop
sidebar independence, and rapid gallery actions have been checked. Repeated
navigation left no retained transition layers or animations in Chrome. The
reported intermittent phone lag has not been reproduced conclusively; actual
phone/Safari review remains necessary. Figma motion track checks do not establish
that every browser interaction is reproduced in the Figma prototype.

The exact approved Info body is published and preserved as two paragraphs.
See [launch-checklist.md](launch-checklist.md) for release preparation and gates.

## Navigation data integrity

Browser Back from a Collection-origin project uses the same reverse tile overlay
and restores the Collection scroll position. Only the Portfolio button initiates
the guided 700ms scroll.

Cold project URLs keep the review surface hidden until their requested project is
resolved, then reveal that project directly without flashing Work. Project
responses must match both the requested entry ID and slug and contain media and
sections before replacing the selection. Hero media is keyed by asset URL to
avoid reusing a previous project's decoded image. Desktop copyright is 10/12px,
matching the existing Figma design; mobile remains 10/16px.

The public routes now reuse the shared renderer with published content and the
existing server access checks. Nine published completed projects are protected;
the author-review route remains intentionally unlocked and production-disabled.
See [figma-audit.md](figma-audit.md) for the file-organization audit scope.

## Process and media review

Desktop project pages expose PROCESS when their existing Contentful Process slide
list is nonempty. The viewer follows Figma's 1199×610 proportions, side controls,
gentle upward move-in, 400ms synchronized image/control dissolve, dots, cover close control, Escape/backdrop dismissal, focus trap,
and focus restoration. It is hidden on mobile, matching the current design.
Cart, Session, and Verizon use 27, 24, and 19 ordered slides respectively.

Desktop right-column content enters late in the hero transition or on direct
project entry; mobile retains its stacked presentation without this extra entrance.
Pointer navigation suppresses the returned tile's focus outline while preserving
keyboard focus indication. Mobile Portfolio scrolling conceals the section border
under the header divider to avoid a doubled line.

See [content-media-audit.md](content-media-audit.md) for the draft media migration
and [figma-audit.md](figma-audit.md) for the confirmed playback correction and audit scope.

The Process button shares the slogan row on desktop (143×50px, 16px Medium),
with a 12px gap and centered alignment. Dark mode uses a white 30% backdrop;
light mode retains the black 75% backdrop. The image, side controls, and dots
begin their 400ms transition together rather than updating after the fade.

Collections Portfolio is held invisible during the guided scroll, then its
heading and visible cards use the shared Work entrance. User interruption also
reveals the content; reduced motion skips the entrance. Placeholder cards use
the same markers, and free scrolling remains available.

Process entrance and exit share a 1.022-second duration with reversed easing.
The closing backdrop fades only during the final 300ms, preserving the visible
exit instead of hiding it early. The closing slogan uses the intended 600 weight,
including rich-text bold spans; its line box is vertically centered on the 50px button.

Public release integration and verification are recorded in [launch-checklist.md](launch-checklist.md).
The live order comes from existing Contentful displayOrder/isPlaceholder fields.
Review JSON remains only an author-review allowlist; it is not the public content source.


## Collection mark review

Review any existing Collection draft with:
`/design-preview/fitbit?collection=<slug>#collections`, using amazon, anduril,
samsclub, twelvesouth, or walmart. The existing New records supply the draft
greetings, standardized introduction, and standalone marks. This route remains
404 on Production and protected by Vercel Authentication on the review deployment.
Use the preview deployment root Work page to test real locked-project password
states; the author-review route intentionally unlocks completed projects.

The owner approved direct live updates on December 27. Current official logo
exports and the layered working file are in Drive with verified, dated archives.
The same existing Collection records and asset IDs are used for publication;
Original remains the backup. See the launch checklist for release verification.
