const entrances = new WeakMap();

export function cancelPageEntrance(root) {
  if (root) entrances.get(root)?.();
}

// Each visible group starts entirely below the scroll viewport. The shared
// transform/opacity animation does not change layout or the tile overlay.
export function enterPage(
  root,
  reduced = false,
  { viewportRoot = root, startDelay = 0 } = {},
) {
  if (!root) return;
  cancelPageEntrance(root);
  if (reduced) return;
  const viewport = viewportRoot.getBoundingClientRect();
  const bottom = Math.min(viewport.bottom, window.innerHeight);
  const targets = [...root.querySelectorAll("[data-page-enter]")]
    .map((element) => ({ element, box: element.getBoundingClientRect() }))
    .filter(
      ({ box }) => box.height && box.bottom > viewport.top && box.top < bottom,
    );
  const travel = Math.ceil(bottom - viewport.top + 24);
  const animations = targets.map(({ element }, index) =>
    element.animate(
      [
        {
          opacity: 0,
          transform: `translateY(${travel}px)`,
        },
        { opacity: 1, transform: "translateY(0)" },
      ],
      {
        duration: 1100,
        delay: startDelay + Math.min(index * 50, 300),
        easing: "cubic-bezier(0.22, 0.8, 0.25, 1)",
        fill: "both",
      },
    ),
  );
  const cancel = () => {
    animations.forEach((animation) => animation.cancel());
    root.removeEventListener("click", blockClick, true);
    delete root.dataset.entering;
    if (entrances.get(root) === cancel) entrances.delete(root);
  };
  // Allow scrolling throughout the entrance; briefly block clicks so a moving
  // tile cannot navigate from geometry that is still changing.
  const blockClick = (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  entrances.set(root, cancel);
  root.dataset.entering = "true";
  root.addEventListener("click", blockClick, true);
  Promise.all(animations.map((animation) => animation.finished)).then(
    cancel,
    cancel,
  );
}

export function tileTravelDuration(from, to) {
  const a = from.getBoundingClientRect(),
    b = to.getBoundingClientRect();
  return Math.round(800 + Math.min(600, Math.abs(a.left - b.left) * 0.35));
}

const scrolls = new WeakMap();

export function smoothScrollTo(
  scroller,
  target,
  reduced = false,
  { onComplete, onInterrupt } = {},
) {
  scrolls.get(scroller)?.();
  const start = scroller.scrollTop;
  const destination = Math.max(
    0,
    Math.min(target, scroller.scrollHeight - scroller.clientHeight),
  );
  const previousSnap = scroller.style.scrollSnapType;
  scroller.style.scrollSnapType = "none";
  scroller.dataset.snapAnimating = "true";
  let frame;
  const cancel = (event) => {
    cancelAnimationFrame(frame);
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) =>
      scroller.removeEventListener(type, cancel),
    );
    scroller.style.scrollSnapType = previousSnap;
    delete scroller.dataset.snapAnimating;
    if (scrolls.get(scroller) === cancel) scrolls.delete(scroller);
    if (event) onInterrupt?.();
  };
  scrolls.set(scroller, cancel);
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"];
  inputs.forEach((type) =>
    scroller.addEventListener(type, cancel, { passive: true }),
  );
  const started = performance.now();
  const step = (now) => {
    const progress = reduced ? 1 : Math.min(1, (now - started) / 700);
    const eased =
      progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
    scroller.scrollTop = start + (destination - start) * eased;
    if (progress < 1) frame = requestAnimationFrame(step);
    else {
      cancel();
      onComplete?.();
    }
  };
  frame = requestAnimationFrame(step);
  return cancel;
}
