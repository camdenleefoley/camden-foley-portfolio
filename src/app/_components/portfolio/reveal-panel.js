const scrolling = new WeakMap();

// Ease toward final expanded geometry. A deliberate touch or wheel gesture
// immediately returns control to the reader.
export function revealPanelBottom(
  panel,
  { reduced = false, closing = false, expanded = true, overview = false } = {},
) {
  if (overview && window.matchMedia("(min-width: 960px)").matches) return;
  const scroller = panel?.closest("#fitbit-content");
  if (!scroller || scroller.dataset.active !== "true") return;
  scrolling.get(scroller)?.();
  let frame;
  let stopped = false;
  let reserve;
  const cancel = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    reserve?.remove();
    scroller.removeEventListener("touchstart", cancel);
    scroller.removeEventListener("wheel", cancel);
    scroller.removeEventListener("pointerdown", cancel);
    scroller.removeEventListener("keydown", cancel);
    if (scrolling.get(scroller) === cancel) scrolling.delete(scroller);
  };
  scrolling.set(scroller, cancel);
  const initialTop = scroller.scrollTop;
  let collapseTarget = initialTop;
  if (!expanded) {
    const body = panel.querySelector("[data-expanding-copy]");
    const shrinking = body?.getBoundingClientRect().height || 0;
    const section = panel.closest("section") || panel;
    const box = section.getBoundingClientRect();
    const visible = scroller.clientHeight;
    const finalMax = Math.max(0, scroller.scrollHeight - shrinking - visible);
    const centered =
      initialTop +
      box.top -
      scroller.getBoundingClientRect().top -
      Math.max(16, (visible - (box.height - shrinking)) / 2);
    collapseTarget = Math.min(finalMax, Math.max(0, centered));
    reserve = document.createElement("div");
    reserve.setAttribute("aria-hidden", "true");
    reserve.dataset.scrollReserve = "";
    reserve.style.height = shrinking + "px";
    scroller.append(reserve);
  }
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
    let distance = Math.max(
      0,
      anchor.getBoundingClientRect().bottom + remaining - bottom,
    );
    if (expanded) {
      const section = panel.closest("section") || panel;
      const box = section.getBoundingClientRect();
      const viewTop = Math.max(
        scroller.getBoundingClientRect().top,
        viewport?.offsetTop || 0,
      );
      const visible = bottom - viewTop + 16;
      const closingExtra = closing
        ? Math.max(0, anchor.getBoundingClientRect().bottom - box.bottom)
        : 0;
      const finalHeight = box.height + remaining + closingExtra;
      // Switching accordions also collapses the preceding item. Measure its
      // remaining height so the final target does not use a stale panel top.
      const shrinkingAbove = overview
        ? [...panel.parentElement.children]
            .slice(0, [...panel.parentElement.children].indexOf(panel))
            .reduce((sum, item) => {
              const heading = item.querySelector("button[aria-expanded]");
              const copy = item.querySelector("[data-expanding-copy]");
              return (
                sum +
                (heading?.getAttribute("aria-expanded") === "false"
                  ? copy?.getBoundingClientRect().height || 0
                  : 0)
              );
            }, 0)
        : 0;
      // Center compact sections; longer sections prioritize readable text and
      // the closing slogan rather than trying to center an oversized image.
      if (finalHeight <= visible - 32) {
        const target =
          scroller.scrollTop +
          box.top -
          shrinkingAbove -
          viewTop -
          (visible - finalHeight) / 2;
        distance = Math.max(0, target) - scroller.scrollTop;
      } else if (overview) {
        distance =
          Math.max(
            0,
            scroller.scrollTop + box.top - shrinkingAbove - viewTop - 16,
          ) - scroller.scrollTop;
      }
    }
    if (!expanded) distance = collapseTarget - initialTop;
    if (Math.abs(distance) < 0.5) {
      cancel();
      return;
    }
    const start = expanded ? scroller.scrollTop : initialTop;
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
