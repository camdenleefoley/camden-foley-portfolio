# Fitbit design preview

This is an isolated review of the completed Figma design at `/design-preview/fitbit`.
The route is unavailable on Vercel Production and requires the Contentful environment
`camden-foley-portfolio-new`. Existing public routes, password checks, and Original
content are unchanged. No Contentful content needs publishing to review it.

The page reads the current Fitbit draft and its linked draft sections on the server.
The Work grid reads all 29 draft thumbnail summaries in Figma order, including
the six Amazon placeholders. Exact tile labels and proportional type/layout come
from the approved Work design. No password values or other draft project bodies
are passed to the browser. Only Fitbit has the new project-page design; other
project links still lead to their existing pages. INFO opens the redesigned Info
screen within the preview. The curated Amazon collection is available at
`/design-preview/fitbit#collections`; it does not add a navigation item to Figma's
two-item header.

## Review

- Open the preview on desktop and mobile.
- Check INTRO, OUTCOME, and ROLE & TEAM; only one panel opens at a time.
- Expand each gallery description. On mobile, swiping or using the arrow keys
  switches the square and lifestyle images together with the description state.
- Choose WORK, scroll to Fitness Trackers, and open its tile. Choose WORK again
  to check the reverse animation and preserved grid scroll position.
- Check browser back/forward and reduced-motion preferences.

The six Amazon placeholders remain unpublished; showing them on this protected
review route does not publish them to the live Work page. Their preview tiles are
not linked to unfinished project pages.

## Source

Figma file `aXO3n1VKyDwbDP4SbfhS7C`: desktop `3521:35119`, mobile `3521:35287`,
mobile gallery states `2813:10441` / `2813:10447`, Work `3521:10870`,
Fitbit transition flow `3619:21744`.

Uses existing Contentful Fitbit photography, exact Figma logo/panel icons,
Instrument Sans, existing rich-text/media components, and Framer Motion panels.
The Work ↔ Fitbit transition uses one measured Web Animations overlay; both real
layouts remain mounted, preserving scroll position and the animation origin.
Navigation and browser Back/Forward use the same path. The legacy native page-
transition provider is bypassed only on the review route so it cannot start a
second transition on hash-history events. Rapid navigation queues
the latest request, and resizing safely settles the active transition.

The dependency security advisory has been resolved by the Next.js 16.5.3 update.
The complete dependency audit reports zero vulnerabilities.

## Mobile refinement pass

The tile's three text lines now scale as fixed-font layers, avoiding per-frame
font reflow and clipping. Offscreen navigation uses a 600 ms crossfade. Expanding
text follows its lower edge only when needed to keep the new content visible.
Footer labels use symmetric padding and a 20 px line height; visual controls
retain their design while gaining larger tap areas and bottom safe-area spacing.

Light and Dark follow the device color-scheme setting, using the approved Figma
Website Theme variables and the existing light/dark logo assets. Photos are not
inverted. Reduced-motion preferences still bypass navigation motion.

Image context menus, dragging, and iOS touch callouts are discouraged only within
the preview's media regions. This is a convenience deterrent, not copy protection:
image URLs, browser tools, screenshots, and device-specific behavior remain outside
what a website can prevent. Normal text selection and touch gallery gestures remain.

## Info, Collections, and second mobile pass

Info uses the existing New Contentful draft text and highlights, arranged to match
Figma desktop `3521:11256` and mobile `3521:12351`. The default portrait was verified
byte-for-byte against Figma and reuses its existing Contentful asset; the exact
hover asset is stored locally. The current Contentful count of 12 patents is
retained; Figma's older copy says 9. No content is published by this preview.

Collections matches `3521:11117` / `3521:12127`: Amazon introduction, Future
Refrigeration, Gateway Routers, Seiren Microphones, and Immersive Spaces. It uses
the existing thumbnail data and a local Figma Amazon icon. “View full portfolio”
reveals the complete Work grid below the selection and scrolls to it. This is a
design preview, not a change to existing collection records or live URLs.

Gallery arrows now have transparent backgrounds. Description expansion lasts
650 ms and the viewport eases toward its final geometry over 700 ms. The final
gallery also includes the closing slogan in that geometry. User touch, pointer,
keyboard, or wheel input cancels the automatic scroll; reduced motion bypasses it.
Work, Info, Collections, and Fitbit hash navigation supports browser Back/Forward.

## Full-project review and interaction corrections

All 23 non-placeholder Work tiles and collection tiles now use the shared new
project layout. Selected project content is requested on demand through
`/api/design-preview/project`; only allowlisted, completed project slugs are
accepted. Password fields are never queried or returned. The endpoint follows the
same New-only, non-production boundary as the protected author-review page and
returns 404 on Production. Existing public project routes and their password
checks remain unchanged. Six unfinished Amazon placeholders still return 404.

The shared mobile footer has a full-width email pill and centered copyright.
Gallery arrows are black without shadow. Entire desktop tiles scale to 101% on
hover. Desktop overview panels scroll within the left column; mobile auto-scroll
never moves the desktop right column. Mobile collapse reserves scroll extent
before the panel shrinks, then eases the image/heading back toward the center.
Tile transitions hold the destination background hidden for the first 55% before
fading it in. Collection tiles animate from their actual collection positions.

Desktop Collections now fits its introduction, four tiles, closing text, and CTA
inside one available viewport. Its full-portfolio divider scrolls to the fixed
header boundary and the two sections use desktop scroll snapping. The existing
Figma desktop Collection was updated with 24 px top padding and gaps and 300 px
selected tiles, saved as version 2436653785044355396.

## Figma content, four-photo grids, video, and security correction

The earlier full-project pass reused old CMS copy. This pass synchronizes the
approved Final-page text for all 23 completed projects into New Contentful drafts:
names, tags, overview copy, section titles/subtitles/descriptions, closing lines,
and four-image captions. Rich-text emphasis follows Figma. Nothing is published;
Original is untouched. A private before-change snapshot is stored outside Git.

Four-photo sections use equal square cells in a four-column desktop row and a
2×2 mobile grid. On mobile, selecting a cell opens its image and corresponding
caption; collapsing restores the grid. Desktop expansion shows four captions.
Desktop gallery autoscroll is enabled while overview panels remain independent.
Arrows use difference blending against the image. Info body copy is slightly
smaller: 22/29 px desktop and 17/23 px mobile. At 960 px the grid moves to four
columns and the project layout becomes desktop; 1280 px uses five columns.

Shared media detects video MIME types and MP4/WebM/MOV URLs. Project heroes,
thumbnail wrappers, collections, process slides, and image galleries can render
native video. Ambient previews are muted, looping, and inline; playable media
retains native controls. Actual Fitbit video replacement remains a later content
edit. No audio or video is newly generated for this pass.

Next.js and eslint-config-next are updated to 16.5.3 with compatible dependency
security fixes. npm audit reports zero vulnerabilities. Local dependencies are
isolated from the read-only Original backup.

New Contentful media validations now accept both images and videos in project
heroes/process slides, collection heroes, and Info media. Only these model
capabilities were activated; no content entries were published. Social share
images remain still images, with a branded fallback when a hero is video.

## Gallery interaction and spacing review

Four-image sections now distinguish shared section descriptions (Returns and
Modularity) from per-image captions. The audit covers 23 projects, 69 sections,
and 10 four-image sections; all section descriptions are present. No CMS fields,
content types, internal names, or content entries were changed in this pass.

Mobile four-image cells animate in place over 550ms, click open/close, and retain
swipe/arrow navigation. Other carousels use an 8px gap and cloned boundary slides
for continuous wraparound. Arrows sample image-edge luminance and use plain black
or white without shadow or blend effects. Loading is announced accessibly with a
subtle tile fade, rather than a floating notification.

Desktop project titles scale within their sidebar container to retain a single
line. The Work secondary company line follows the rendered tile company size.
Collections has equal top/side insets (40px desktop, 20px mobile), and the full
portfolio button positions the divider against the fixed header boundary using
the actual nested scroller. Responsive column thresholds retain four-column
desktop at 960px while reducing abrupt tile-size jumps.

## Components / Final / CMS synchronization and navigation refinement

Collections now reads its greeting, intro, and selected project references from
its existing Amazon collection entry in New. That entry was updated as a draft;
its ID, internal name, slug, and image link were preserved. No content models or
asset duplicates were created. Work tile names, companies, and tags now read the
same existing project entries as the project pages. The former design JSON is
only an ordered slug/placeholder allowlist, not a second copy of project text.

Camden’s latest Collections edits were synchronized from Components to Final and
code. Both use 40px desktop / 20px mobile top padding, 40px bottom padding, and a
100px desktop / 80px mobile divider approach. The divider itself aligns under the
fixed header without producing a second adjacent line. Native mandatory snapping
uses the same anchor on mobile and desktop. Closing copy is one shared regular
body paragraph. Shared Collections body styles keep it independent of Info’s
approved 22/29px desktop and 17/23px mobile body styles.

Desktop project pages restore Figma’s 393px sidebar track and 30px title rather
than shrinking titles. The unnecessary Work-company size observer was removed;
the existing shared Work typography remains the design reference.

Page content has one shared rise/fade entrance (20px, 500ms, stagger capped at
175ms), represented with native motion on Components and Final. Measured project
tile transitions retain their own geometry and use 800–1400ms based on horizontal
travel. Browser history preserves the preview state and scroll position, and
height-only browser chrome changes no longer cancel the tile animation.

Four-image galleries use a static grid and only entering/exiting expanded-image
layers, clipped inside the rounded image viewport. Offscreen wraparound no longer
repositions the whole image set. Compact expanded sections center when there is
room; longer sections prioritize full copy and the closing slogan. Desktop
sidebar overview panels retain their independent behavior.

Project data uses one nested, password-free GraphQL query instead of two serial
requests. Visible/approaching tiles preload with at most two requests at a time;
hover, focus, and touch also preload, sharing in-flight requests and the existing
per-page cache. Draft responses remain private/no-store and Production keeps the
preview route and endpoint disabled.

The gesture check found a mobile-specific snap ambiguity when Collection is taller
than the viewport. A boundary handler now sends an upward wheel/swipe/PageUp from
the Portfolio anchor to the top of Collection, and advances downward from the end
of Collection. It does not intercept reading within either long section. Shared
700ms scrolling temporarily suspends native snap, then restores it at the exact
anchor, preventing competing scroll animations.
