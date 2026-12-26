const entrances = new WeakMap();

// A shared, restrained content entrance; it never moves the measured tile overlay.
export function enterPage(root, reduced = false) {
  if (!root || reduced) return;
  entrances.get(root)?.forEach((animation) => animation.cancel());
  const viewport = root.getBoundingClientRect();
  const elements = [...root.querySelectorAll("[data-page-enter]")].filter(
    (element) => {
      const box = element.getBoundingClientRect();
      return (
        box.height && box.bottom > viewport.top && box.top < viewport.bottom
      );
    },
  );
  const animations = elements.map((element, index) =>
    element.animate(
      [
        { opacity: 0, transform: "translateY(20px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      {
        duration: 500,
        delay: Math.min(index * 25, 175),
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      },
    ),
  );
  entrances.set(root, animations);
  Promise.all(animations.map((animation) => animation.finished)).then(
    () => {
      animations.forEach((animation) => animation.cancel());
      if (entrances.get(root) === animations) entrances.delete(root);
    },
    () => {},
  );
}

export function tileTravelDuration(from, to) {
  const a = from.getBoundingClientRect(),
    b = to.getBoundingClientRect();
  return Math.round(800 + Math.min(600, Math.abs(a.left - b.left) * 0.35));
}

const scrolls = new WeakMap();

export function smoothScrollTo(scroller, target, reduced = false) {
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
  const cancel = () => {
    cancelAnimationFrame(frame);
    scroller.style.scrollSnapType = previousSnap;
    delete scroller.dataset.snapAnimating;
    if (scrolls.get(scroller) === cancel) scrolls.delete(scroller);
  };
  scrolls.set(scroller, cancel);
  const started = performance.now();
  const step = (now) => {
    const progress = reduced ? 1 : Math.min(1, (now - started) / 700);
    const eased =
      progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
    scroller.scrollTop = start + (destination - start) * eased;
    if (progress < 1) frame = requestAnimationFrame(step);
    else cancel();
  };
  frame = requestAnimationFrame(step);
  return cancel;
}
