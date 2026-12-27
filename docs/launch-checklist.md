# Portfolio release — 26 December 2026

## Release scope

The approved shared interface is in `src/app/_components/portfolio`; Work, Info,
project pages, all five existing Collection routes, and the protected author-review
route reuse it. Public pages read published Delivery API data; signed draft mode
is explicit. Review-only draft endpoints remain disabled on Production.

The public body API checks each project's lock on the server before returning
sections or Process slides. No password fields reach client props or body responses.
Existing bounded, signed, HttpOnly site/project sessions and password values remain.
A successful unlock refreshes safe access flags and opens the same shared tile flow.

## Pre-release evidence

- Original Drive source ZIP and repository bundle match their saved SHA256 manifest.
- Private before-release Management and Delivery snapshots, schema, ordered
  publication plan, and per-item publication ledger are recorded outside Git.
- Original entries and assets were compared after New publication and are unchanged.
- 151 referenced media changes and 116 entries were published in New, dependency-first,
  using exact version checks. All 269 reachable entries and 336 media records match
  the audited source. All 336 media URLs resolve. Unreferenced drafts were preserved.
- Delivery contains 23 completed projects, nine protected. All nine resolve their
  existing password records; six Amazon placeholders remain unpublished.
- Approved project ordering is in existing Contentful displayOrder/isPlaceholder
  fields. The public renderer uses these fields rather than review JSON order.
- All 18 nonempty Process decks match canonical Drive slide order/count, totaling
  414 references across reused decks. No replacement content entries were created.
- Figma main screens have 286 valid component links, no missing links, and no
  duplicate top-level Final names. Archives and user-fixed playback were preserved.
  Site typography is Instrument Sans; Roboto in desktop references belongs to browser chrome.
- Production dependency audit: zero reported vulnerabilities. Build, lint, six
  session tests, and 24 built-app checks passed, including real project-password
  login, private body API access, forged-cookie rejection, draft guard, and revalidation.

## Staged release and rollback

Keep custom-domain assignment paused while the production-branch build is staged.
Verify the resulting Vercel deployment is READY on the correct project/team, uses
Node 24 and the New content environment, and has working production authentication.
Promote the tested production deployment, then restore automatic domain assignment.
Check the custom domain, Collections, project locks, Info, media and refresh delivery.

Prior production deployment: `dpl_74r5e25sC5icfH1KZ11nxJwBstVr`.
Prior production Git: `b2ea564b39baeb5ee2dc2b2ee99fd2d9ef3c39a2`.
Original backup Git: `9af3e64f7d284dd74e850aebe98c6ebf751d526a`.

If public checks fail materially, restore the prior production deployment. Code
rollback does not restore content automatically: use the saved published-content
snapshots/version records as needed, without altering Original. Never commit the
private snapshots, credentials, browser sessions, or password-bearing test data.

## Intentional boundaries

Amazon placeholders remain unpublished. The exact two-paragraph replacement Info
copy was subsequently applied to the existing New lockup, published, and synced
to all four current desktop/mobile Figma text layers; archives were preserved.
New photos or Fitbit videos not supplied for this release are separate content work.
Actual-device Safari review is supplied by the user's approved mobile review;
automated browser checks do not substitute for every physical device.


## Animated-media follow-up

The shared media renderer shows a static JPEG derivative of each existing Contentful
GIF while page, tile, gallery, or Process motion is running. It loads the original
GIF only after motion settles and the image is visible; hidden views, inactive
slides, offscreen images, and background content behind a modal show the poster.
Four-image overview thumbnails stay still. Videos pause outside the active view,
and transition clones use a still frame rather than starting another video.
No source media, Contentful asset IDs, or project content links were replaced.

Mobile and desktop browser checks verified motion gating, visible GIF playback,
and offscreen/hidden pausing. In a cold Work-to-Returns opening comparison,
animated GIF transfers fell from roughly 12.8 MB to zero during the opening
sequence. This measures deferred downloads, not a guarantee of a particular
frame rate on every device. Full GIFs still load when their visible content is
ready to play; converting large originals to video remains a possible future
content optimization.


### Automatic video previews

Silent inline videos use their opening frame as a still preview. The browser
fetches metadata/initial frame only for an eligible visible view, derives a
bounded cached poster, and waits for navigation/gallery motion to finish before
playback. Fine-pointer desktop previews play on hover or keyboard focus; touch
previews play once settled. Leaving hover, hiding the view, or moving offscreen
pauses playback and returns silent previews to their opening frame. Four-image
overviews remain still. Reduced-motion users retain a still preview, and blocked
autoplay exposes native play controls. Existing manually controlled videos keep
their controls and signed project access is unchanged.

MP4s can replace existing media references without a separate poster upload or
project-specific code. A first visit still needs enough video data to decode the
opening frame; browser preload behavior and MP4 encoding determine transfer size.
No published media was swapped for this feature: an existing Fitbit MP4 was
injected into browser-only test responses to verify desktop and touch playback.


## Mobile consistency and password-dialog follow-up

Phone Work and Collection grids share 10px columns, 20px rows, and the same
scaled tile geometry; current Final and Components Figma layouts are aligned.
The secondary mobile company list is 14px. The Collection action is the existing
250 × 50px design size; only its first reveal plays the Portfolio entrance,
while later clicks scroll to the same divider without replaying it. Collection
audience/company labels render uppercase; company names are still derived from
the existing greeting field until separate interview-role wording is supplied.
The existing Amazon introduction was updated in place. Other tailored Collection
records remain unchanged.

Info keeps the two existing Contentful RichText paragraphs. The renderer no longer
joins them or searches for a particular phrase; paragraph spacing follows the
current type line-height. Figma already contains that paragraph break.

The shared password dialog uses the existing Figma state SVGs and 1.2501229s
state transitions, followed by the 450ms accepted hold. The input is 16px and
touch opening focuses the dialog instead of summoning the keyboard. The neutral
focus treatment replaces the browser's blue ring. Denied/retry/accepted feedback
keeps the 350 × 100px shell and 60px button fixed, announces status to assistive
technology, and adds no visible error-message block. Existing server password
verification and signed sessions are unchanged.


## Collection marks and vector-state refinement

The password indicator now keeps one SVG vector group mounted. It uses the
centered vector geometry and retains the arrow-to-checkmark rotation
(−135° to −45°). The denied X shares the checkmark’s 90° turn and spring timing while growing its
opposite two arms from the same elbow path; retry retracts those arms. The Slow-style spring retains the existing 1.2501229s
settle and 450ms accepted hold; reduced motion remains immediate. This replaces
whole-image crossfades rather than changing authentication or state semantics.

All five Collection records use the same approved introduction. Their existing
greeting field stores short single-line Hi/Hello variants measured at 320px,
without reducing heading font size. The derived company label recognizes Hi as
well as Hello/Welcome; interview-role labels remain a future editorial choice.
Every Collection logo now comes from its existing Contentful hero asset, with no
Amazon-specific override.

Current official vectors replace the outdated Sam’s Club, Twelve South, and
Walmart marks; Amazon restores the original orange Figma tile and Anduril stays
unchanged. Walmart uses current True Blue (#0053E2) and Spark Yellow (#FFC220),
and Sam’s Club uses current blue (#0A6CFF). Existing Contentful and Drive asset
IDs are preserved. The separate working PSD contains six named groups with
transparent mark and background layers; current source SVGs are retained in
Drive for scalable edits. Both the original files and the first review exports
were copied into dated archives before replacement. Original Contentful was not
edited. Operational notes and the desktop organization-review action item stay in the
website release backup; asset folders contain only working/final/source assets.

The owner explicitly approved direct live updates on December 27. Production
release verification is recorded in the release backup; author-review routes
remain unavailable in Production. The glyph regression check measures visible
path outlines in all four states on mobile/desktop in light/dark themes, alongside
continuous rotation, arm morphing, and real password authentication.

All password states share one opaque path with matching corner points. Two
collapsed arms extend to complete the denied X and retract on retry, so the
arrow’s existing strokes remain visible throughout. There is no icon swap or
crossfade. The arrow-to-checkmark geometry, 1.2501229s spring timing, accepted
hold, authentication, and reduced-motion handling are retained.
The Collection eyebrow remains “A Collection for …” by owner choice.
