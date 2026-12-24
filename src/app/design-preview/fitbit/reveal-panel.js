// Follow only a user-requested expansion, and only by the amount clipped below
// the viewport. Panels already in view never move the reader's scroll position.
export function revealPanelBottom(panel) {
  const scroller = panel?.closest("#fitbit-content");
  if (!scroller || scroller.dataset.active !== "true") return;
  const viewport = window.visualViewport;
  const bottom =
    Math.min(
      scroller.getBoundingClientRect().bottom,
      viewport ? viewport.offsetTop + viewport.height : window.innerHeight,
    ) - 16;
  const overflow = panel.getBoundingClientRect().bottom - bottom;
  if (overflow > 0.5) scroller.scrollTop += overflow;
}
