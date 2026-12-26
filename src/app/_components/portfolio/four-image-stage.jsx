"use client";

import { AnimatePresence, motion } from "framer-motion";
import ProjectMedia from "@/app/_components/project-media";
import styles from "./portfolio.module.css";

const gridCell = (index) => ({
  left: `${(index % 2) * 50.71}%`,
  top: `${Math.floor(index / 2) * 50.71}%`,
  width: "49.29%",
  height: "49.29%",
  borderRadius: [
    "25px 12.5px 12.5px 12.5px",
    "12.5px 25px 12.5px 12.5px",
    "12.5px 12.5px 12.5px 25px",
    "12.5px 12.5px 25px 12.5px",
  ][index],
});
const fullCell = {
  left: "0%",
  top: "0%",
  width: "100%",
  height: "100%",
  borderRadius: "25px",
};

const gridTransform = (index) => ({
  x: `${(index % 2) * 50.71}%`,
  y: `${Math.floor(index / 2) * 50.71}%`,
  scale: 0.4929,
  borderRadius: "25px",
});
const fullTransform = { x: "0%", y: "0%", scale: 1, borderRadius: "25px" };

export default function FourImageStage({
  items,
  active,
  open,
  fromGrid,
  direction,
  reduced,
  onOpen,
  onClose,
}) {
  const media = (item) => {
    const asset = item.mobileImage || item.desktopImage;
    return (
      <ProjectMedia
        src={asset.url}
        contentType={asset.contentType}
        width={asset.width}
        height={asset.height}
        alt={asset.description || item.name}
        controls={false}
        sizes="100vw"
      />
    );
  };
  return (
    <div className={styles.fourStage} data-grid-open={open}>
      <motion.div
        className={styles.fourGridLayer}
        inert={open}
        aria-hidden={open}
        initial={false}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: reduced ? 0 : 0.18 }}
      >
        {items.map((item, index) => (
          <button
            key={item.sys.id}
            className={styles.fourCell}
            style={gridCell(index)}
            data-slide-index={index}
            aria-label={`Open image ${index + 1}`}
            onClick={() => onOpen(index)}
          >
            {media(item)}
          </button>
        ))}
      </motion.div>
      <AnimatePresence initial={false} custom={{ closing: !open, direction }}>
        {open && (
          <motion.button
            key={active}
            className={styles.fourCell}
            style={{
              ...fullCell,
              transformOrigin: "0 0",
              willChange: "transform",
            }}
            data-expanded-image
            data-slide-index={active}
            aria-label={`Close image ${active + 1}`}
            initial={
              fromGrid
                ? gridTransform(active)
                : { ...fullTransform, x: `${direction * 102.27}%` }
            }
            animate={fullTransform}
            custom={{ closing: !open, direction }}
            variants={{
              exit: ({ closing, direction: travel }) =>
                closing
                  ? gridTransform(active)
                  : { ...fullTransform, x: `${-travel * 102.27}%` },
            }}
            exit="exit"
            transition={{ duration: reduced ? 0 : 0.5, ease: "easeInOut" }}
            onClick={onClose}
          >
            {media(items[active])}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
