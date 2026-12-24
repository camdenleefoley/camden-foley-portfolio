const scrolling = new WeakMap();

// Ease toward final expanded geometry. A deliberate touch or wheel gesture
// immediately returns control to the reader.
export function revealPanelBottom(
  panel,
  { reduced = false, closing = false } = {},
) {
  const scroller = panel?.closest("#fitbit-content");
  if (!scroller || scroller.dataset.active !== "true") return;
  scrolling.get(scroller)?.();
  let frame;
  let stopped = false;
  const cancel = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    scroller.removeEventListener("touchstart", cancel);
    scroller.removeEventListener("wheel", cancel);
    scroller.removeEventListener("pointerdown", cancel);
    scroller.removeEventListener("keydown", cancel);
    if (scrolling.get(scroller) === cancel) scrolling.delete(scroller);
  };
  scrolling.set(scroller, cancel);
  frame = requestAnimationFrame(() => {
    const body = panel.querySelector("[data-expanding-copy]");
    const remaining = body
      ? Math.max(0, body.scrollHeight - body.getBoundingClientRect().height)
      : 0;
    const anchor = closing
      ? scroller.querySelector("[data-project-closing]") || panel
      : panel;
    const viewport = window.visualViewport;
    const bottom =
      Math.min(
        scroller.getBoundingClientRect().bottom,
        viewport ? viewport.offsetTop + viewport.height : window.innerHeight,
      ) - 16;
    const distance = Math.max(
      0,
      anchor.getBoundingClientRect().bottom + remaining - bottom,
    );
    if (distance < 0.5) {
      cancel();
      return;
    }
    const start = scroller.scrollTop;
    const started = performance.now();
    scroller.addEventListener("touchstart", cancel, { passive: true });
    scroller.addEventListener("wheel", cancel, { passive: true });
    scroller.addEventListener("pointerdown", cancel, { passive: true });
    scroller.addEventListener("keydown", cancel);
    const step = (now) => {
      if (
        stopped ||
        !scroller.isConnected ||
        scroller.dataset.active !== "true"
      ) {
        cancel();
        return;
      }
      const progress = reduced ? 1 : Math.min(1, (now - started) / 700);
      const eased =
        progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      scroller.scrollTop = start + distance * eased;
      if (progress < 1) frame = requestAnimationFrame(step);
      else cancel();
    };
    frame = requestAnimationFrame(step);
  });
  return cancel;
}
