"use client";
import { motion } from "framer-motion";
// Geometry and transforms from the existing Figma vector states. Keeping one
// vector group allows rotation and arm length to interpolate instead of fading
// between complete, flattened icon images.
const DURATION = 1.2501229;
const cross =
  "M14.692289352416992 0 L16.106502532958984 1.4142135381698608 L9.742542266845703 7.77817440032959 L16.106502532958984 14.142135620117188 L14.692289352416992 15.55634880065918 L8.053275108337402 8.917333602905273 L1.4142131805419922 15.556396484375 L0 14.142183303833008 L6.3639607429504395 7.77822208404541 L0 1.4142611026763916 L1.4142131805419922 0.00004756450653076172 L8.053226470947266 6.639062404632568 L14.692289352416992 0 Z";
const elbow = (width, height = 11) =>
  `M0 0 L2 0 L2 ${height - 2} L${width} ${height - 2} L${width} ${height} L0 ${height} L0 0 Z`;
export default function UnlockIcon({ state, reduced }) {
  const denied = state === "denied",
    accepted = state === "accepted",
    filled = state !== "unfilled";
  const transition = reduced
    ? { duration: 0 }
    : { type: "spring", duration: DURATION, bounce: 0 };
  // Keep the glyph handoff brief: a full spring-length crossfade leaves two
  // translucent symbols overlapping while the group rotates into place.
  const glyphTransition = {
    ...transition,
    opacity: { duration: reduced ? 0 : 0.14, ease: "easeInOut" },
  };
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
        style={{ originX: 0, originY: 0 }}
        animate={{
          x: denied
            ? 21.946748733520508
            : accepted
              ? 17.928932189941406
              : 26.818019484660535,
          y: denied
            ? 22.2218017578125
            : accepted
              ? 31.110912703473986
              : 37.77817459305202,
          rotate: denied ? 0 : accepted ? -45 : -135,
          fill: filled ? "var(--surface)" : "var(--ink)",
        }}
        transition={transition}
      >
        <motion.path
          data-unlock-elbow
          initial={false}
          animate={{
            d: elbow(
              accepted ? 23.142135620117188 : denied ? 16.106502532958984 : 11,
              denied ? 15.556396484375 : 11,
            ),
            opacity: denied ? 0 : 1,
          }}
          transition={glyphTransition}
        />
        <motion.path
          data-unlock-cross
          d={cross}
          initial={false}
          style={{ originX: 0, originY: 0 }}
          animate={{
            opacity: denied ? 1 : 0,
            scaleX: denied ? 1 : 11 / 16.106502532958984,
            scaleY: denied ? 1 : 11 / 15.556396484375,
          }}
          transition={glyphTransition}
        />
      </motion.g>
    </svg>
  );
}
