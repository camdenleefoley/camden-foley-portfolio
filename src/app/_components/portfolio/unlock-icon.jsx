"use client";
import { motion } from "framer-motion";
// Geometry and transforms from the existing Figma vector states. Keeping one
// vector group allows rotation and arm length to interpolate instead of fading
// between complete, flattened icon images.
const DURATION = 1.2501229;
// The existing elbow supplies two arms of the X. Duplicate corner points keep
// the path topology stable while the opposite two arms extend and retract.
const elbow = (width, extension = 0) =>
  `M0 0 L2 0 L2 9 L${width} 9 L${width} 11 L2 11 L2 ${11 + extension} L0 ${11 + extension} L0 11 L${-extension} 11 L${-extension} 9 L0 9 L0 0 Z`;
export default function UnlockIcon({ state, reduced }) {
  const denied = state === "denied",
    accepted = state === "accepted",
    filled = state !== "unfilled";
  const transition = reduced
    ? { duration: 0 }
    : { type: "spring", duration: DURATION, bounce: 0 };
  return (
    <svg
      width="60"
      height="60"
      viewBox="0 0 60 60"
      aria-hidden="true"
      focusable="false"
      data-unlock-icon={state}
    >
      <motion.circle
        cx="30"
        cy="30"
        initial={false}
        animate={{
          r: filled ? 30 : 29.5,
          fill: filled ? "var(--ink)" : "var(--surface)",
          stroke: "var(--ink)",
          strokeWidth: filled ? 0 : 1,
        }}
        transition={transition}
      />
      <motion.g
        data-unlock-glyph
        initial={false}
        // Motion's SVG renderer derives transform-origin from originX/Y; a CSS
        // transformOrigin alone is replaced by its default bounding-box center.
        style={{ originX: 0, originY: 0, transformBox: "view-box" }}
        animate={{
          x: denied
            ? 22.22182540694798
            : accepted
              ? 17.928932189941406
              : 26.818019484660535,
          y: denied
            ? 23.63603896932107
            : accepted
              ? 31.110912703473986
              : 37.77817459305202,
          rotate: denied || accepted ? -45 : -135,
          fill: filled ? "var(--surface)" : "var(--ink)",
        }}
        transition={transition}
      >
        <motion.path
          data-unlock-elbow
          data-unlock-shape={
            denied ? "cross" : accepted ? "checkmark" : "arrow"
          }
          initial={false}
          opacity="1"
          animate={{
            d: elbow(accepted ? 23.142135620117188 : 11, denied ? 9 : 0),
          }}
          transition={transition}
        />
      </motion.g>
    </svg>
  );
}
