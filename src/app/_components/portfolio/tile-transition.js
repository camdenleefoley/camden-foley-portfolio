// A single overlay owns the tile geometry; the three text lines are independent
// fixed-size layers. Scaling layers avoids mobile font reflow/rasterization and
// prevents the card's changing height from clipping or shuffling its text.
const boxProperties = [
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
];
const textProperties = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariationSettings",
  "letterSpacing",
  "textTransform",
  "color",
];
const easing = "cubic-bezier(0.65, 0, 0.35, 1)";
const computed = (element, properties) => {
  const style = getComputedStyle(element);
  return Object.fromEntries(properties.map((name) => [name, style[name]]));
};
const textBounds = (element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
};

export function intersectsViewport(element) {
  if (!element) return false;
  const r = element.getBoundingClientRect();
  return (
    r.width > 0 &&
    r.height > 0 &&
    r.bottom > 61 &&
    r.top < innerHeight &&
    r.right > 0 &&
    r.left < innerWidth
  );
}

export function animateTile({ from, to, host, duration = 800, onFinish }) {
  const start = from.getBoundingClientRect(),
    end = to.getBoundingClientRect();
  const startBox = computed(from, boxProperties),
    endBox = computed(to, boxProperties);
  const ghost = from.cloneNode(true);
  ghost.className = from.classList[0];
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  ghost.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  ghost.querySelector(".tile-copy").remove();
  const style = getComputedStyle(from);
  Object.assign(ghost.style, startBox, {
    position: "fixed",
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${start.width}px`,
    height: `${start.height}px`,
    margin: "0",
    background: style.backgroundColor,
    boxSizing: "border-box",
    overflow: "hidden",
    borderStyle: "solid",
    borderColor: style.borderColor,
    transform: "none",
    containerType: "normal",
    pointerEvents: "none",
  });
  const sourceImage = from.querySelector(".tile-image"),
    targetImage = to.querySelector(".tile-image"),
    image = ghost.querySelector(".tile-image");
  Object.assign(image.style, {
    height: `${sourceImage.getBoundingClientRect().height}px`,
    aspectRatio: "auto",
    flex: "none",
  });
  ghost.querySelectorAll("img").forEach((img, i) => {
    const target = to.querySelectorAll("img")[i];
    const original =
      target?.complete && target?.naturalWidth > 0
        ? target
        : from.querySelectorAll("img")[i];
    if (original.currentSrc) {
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.src = original.currentSrc;
    }
    img.style.transition = "none";
    img.style.transform = "none";
  });
  ghost.querySelectorAll("video").forEach((video, i) => {
    const original = from.querySelectorAll("video")[i];
    video.muted = true;
    video.playsInline = true;
    video.removeAttribute("autoplay");
    video.pause();
    if (original?.readyState >= 2) {
      try {
        const frame = document.createElement("canvas");
        const scale = Math.min(1, 1024 / original.videoWidth);
        frame.width = original.videoWidth * scale;
        frame.height = original.videoHeight * scale;
        frame
          .getContext("2d")
          .drawImage(original, 0, 0, frame.width, frame.height);
        video.poster = frame.toDataURL("image/jpeg", 0.85);
        video.removeAttribute("src");
        video.load();
      } catch {
        if (original.poster) video.poster = original.poster;
      }
    }
  });
  const lines = [".tile-title", ".tile-company", ".tile-tags"].map(
    (selector) => {
      const a = from.querySelector(selector),
        b = to.querySelector(selector),
        source = textBounds(a),
        target = textBounds(b);
      const layer = document.createElement("div"),
        label = document.createElement("span");
      layer.dataset.transitionText = selector.slice(1);
      layer.setAttribute("aria-hidden", "true");
      Object.assign(layer.style, {
        position: "fixed",
        left: `${source.left}px`,
        top: `${source.top}px`,
        width: `${source.width}px`,
        height: `${source.height}px`,
        transformOrigin: "0 0",
        pointerEvents: "none",
        whiteSpace: "nowrap",
        overflow: "visible",
      });
      label.textContent = a.textContent;
      Object.assign(label.style, computed(a, textProperties), {
        display: "inline-block",
        lineHeight: "normal",
        whiteSpace: "nowrap",
        margin: "0",
        padding: "0",
        position: "relative",
      });
      layer.append(label);
      return {
        layer,
        label,
        source,
        target,
        scaleY:
          parseFloat(getComputedStyle(b).fontSize) /
          parseFloat(getComputedStyle(a).fontSize),
      };
    },
  );
  host.replaceChildren(ghost, ...lines.map((line) => line.layer));
  // Align the fixed font's actual glyph box, rather than its line-height box.
  for (const line of lines) {
    const raw = textBounds(line.label);
    const visualScale = raw.width ? line.source.width / raw.width : 1;
    // A hovered card is already 101% of its resting size. Preserve that visual
    // text size in the overlay instead of losing the hover scale on click.
    line.label.style.transformOrigin = "0 0";
    line.label.style.transform = `scale(${visualScale})`;
    line.scaleY /= visualScale;
    const r = textBounds(line.label),
      box = line.layer.getBoundingClientRect();
    Object.assign(line.label.style, {
      left: `${box.left - r.left}px`,
      top: `${box.top - r.top}px`,
    });
  }
  from.style.visibility = "hidden";
  to.style.visibility = "hidden";
  const options = { duration, easing, fill: "both" };
  const animations = [
    ghost.animate(
      [
        {
          ...startBox,
          left: `${start.left}px`,
          top: `${start.top}px`,
          width: `${start.width}px`,
          height: `${start.height}px`,
        },
        {
          ...endBox,
          left: `${end.left}px`,
          top: `${end.top}px`,
          width: `${end.width}px`,
          height: `${end.height}px`,
        },
      ],
      options,
    ),
    image.animate(
      [
        { height: `${sourceImage.getBoundingClientRect().height}px` },
        { height: `${targetImage.getBoundingClientRect().height}px` },
      ],
      options,
    ),
  ];
  for (const { layer, source, target, scaleY } of lines) {
    animations.push(
      layer.animate(
        [
          {
            left: `${source.left}px`,
            top: `${source.top}px`,
            transform: "scale(1,1)",
          },
          {
            left: `${target.left}px`,
            top: `${target.top}px`,
            transform: `scale(${target.width / source.width},${scaleY})`,
          },
        ],
        options,
      ),
    );
  }
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    from.style.visibility = "";
    to.style.visibility = "";
    host.replaceChildren();
    onFinish();
  };
  Promise.all(animations.map((a) => a.finished)).then(finish, finish);
  return () => {
    animations.forEach((a) => a.cancel());
    finish();
  };
}
