// A transition owns one clone outside both scroll containers. Neither real tile
// is unmounted, so its measured origin survives forward, reverse, and history.
const properties = [
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "marginTop",
  "marginBottom",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "textTransform",
  "lineHeight",
  "letterSpacing",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "gap",
];
const parts = [
  ".tile-image",
  ".tile-copy",
  ".tile-title",
  ".tile-company",
  ".tile-tags",
];
const easing = "cubic-bezier(0.65, 0, 0.35, 1)";

export function intersectsViewport(element) {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 61 &&
    rect.top < window.innerHeight &&
    rect.right > 0 &&
    rect.left < window.innerWidth
  );
}

function styles(element) {
  const computed = getComputedStyle(element);
  return Object.fromEntries(properties.map((name) => [name, computed[name]]));
}

export function animateTile({ from, to, host, duration = 800, onFinish }) {
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  const ghost = from.cloneNode(true);
  ghost.className = from.classList[0];
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  ghost.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  const rootStart = styles(from),
    rootEnd = styles(to);
  const computed = getComputedStyle(from);
  Object.assign(ghost.style, rootStart, {
    position: "fixed",
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${start.width}px`,
    height: `${start.height}px`,
    margin: "0",
    background: "white",
    boxSizing: "border-box",
    overflow: "hidden",
    fontFamily: computed.fontFamily,
    borderStyle: "solid",
    borderColor: computed.borderColor,
    transform: "none",
    containerType: "normal",
    zIndex: "30",
    pointerEvents: "none",
  });
  // The clone has no Work container; resolve every width-based unit before moving it.
  const snapshots = parts.map((selector) => {
    const a = from.querySelector(selector),
      b = to.querySelector(selector),
      clone = ghost.querySelector(selector);
    return { selector, a, b, clone, start: styles(a), end: styles(b) };
  });
  for (const item of snapshots) {
    if (item.selector === ".tile-copy") {
      item.start.gap = item.start.gap === "normal" ? "0px" : item.start.gap;
      item.end.gap = item.end.gap === "normal" ? "0px" : item.end.gap;
      Object.assign(item.clone.style, {
        display: "flex",
        flexDirection: "column",
      });
    }
    Object.assign(item.clone.style, item.start);
    if (item.selector === ".tile-image") {
      item.start.height = `${item.a.getBoundingClientRect().height}px`;
      item.end.height = `${item.b.getBoundingClientRect().height}px`;
      Object.assign(item.clone.style, {
        height: item.start.height,
        aspectRatio: "auto",
        flex: "none",
      });
    }
  }
  ghost.querySelectorAll("img").forEach((image, index) => {
    const original =
      to.querySelectorAll("img")[index] || from.querySelectorAll("img")[index];
    if (original?.currentSrc) {
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.src = original.currentSrc;
    }
    image.style.transition = "none";
    image.style.transform = "none";
  });
  host.replaceChildren(ghost);
  from.style.visibility = "hidden";
  to.style.visibility = "hidden";
  const options = { duration, easing, fill: "both" };
  const animations = [
    ghost.animate(
      [
        {
          ...rootStart,
          left: `${start.left}px`,
          top: `${start.top}px`,
          width: `${start.width}px`,
          height: `${start.height}px`,
        },
        {
          ...rootEnd,
          left: `${end.left}px`,
          top: `${end.top}px`,
          width: `${end.width}px`,
          height: `${end.height}px`,
        },
      ],
      options,
    ),
  ];
  for (const item of snapshots)
    animations.push(item.clone.animate([item.start, item.end], options));
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    from.style.visibility = "";
    to.style.visibility = "";
    ghost.remove();
    onFinish();
  };
  Promise.all(animations.map((animation) => animation.finished)).then(
    finish,
    finish,
  );
  return () => {
    animations.forEach((animation) => animation.cancel());
    finish();
  };
}
