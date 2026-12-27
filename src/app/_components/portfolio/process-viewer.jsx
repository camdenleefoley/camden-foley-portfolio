"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Slider from "react-slick";
import Image from "next/image";
import ProjectMedia from "@/app/_components/project-media";
import ArrowLeft from "@/app/_components/arrow-left";
import styles from "./portfolio.module.css";

const BOOK_DURATION = 1.022;
const BACKDROP_DURATION = 0.3;
const BOOK_ENTER_EASE = [0.22, 1, 0.36, 1];
const BOOK_EXIT_EASE = [0.64, 0, 0.78, 0];

function ProcessArrow({
  onClick,
  currentSlide = 0,
  previous = false,
  onClose,
}) {
  const closing = previous && currentSlide === 0;
  return (
    <button
      className={`${styles.processArrow} ${previous ? styles.processPrevious : styles.processNext}`}
      aria-label={
        closing
          ? "Close process"
          : previous
            ? "Previous process slide"
            : "Next process slide"
      }
      onClick={closing ? onClose : onClick}
    >
      {previous && !closing ? (
        <ArrowLeft />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- Preserve the Figma SVG control’s intrinsic fractional dimensions.
        <img
          src={`/design-preview/process-${closing ? "close" : "next"}.svg`}
          alt=""
        />
      )}
    </button>
  );
}

export default function ProcessViewer({
  open,
  onClose,
  slides,
  projectName,
  reduced,
}) {
  const dialog = useRef(null);
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    dialog.current?.querySelector("button")?.focus({ preventScroll: true });
    const key = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key !== "Tab") return;
      const buttons = [
        ...(dialog.current?.querySelectorAll("button") || []),
      ].filter((b) => !b.disabled && b.getBoundingClientRect().width);
      if (!buttons.length) return;
      const first = buttons[0],
        last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && slides.length > 0 && (
        <motion.div
          className={styles.processBackdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: reduced ? 0 : BACKDROP_DURATION,
              delay: reduced ? 0 : BOOK_DURATION - BACKDROP_DURATION,
            },
          }}
          transition={{ duration: reduced ? 0 : BACKDROP_DURATION }}
          onClick={onClose}
        >
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={`${projectName} process`}
            className={styles.processDialog}
            data-cover={slide === 0}
            data-reduced={reduced}
            initial={reduced ? false : { y: "calc(50dvh + 50%)" }}
            animate={{ y: 0 }}
            exit={{
              y: reduced ? 0 : "calc(50dvh + 50%)",
              transition: {
                duration: reduced ? 0 : BOOK_DURATION,
                ease: BOOK_EXIT_EASE,
              },
            }}
            transition={{
              duration: reduced ? 0 : BOOK_DURATION,
              ease: BOOK_ENTER_EASE,
            }}
            onAnimationStart={() => {
              if (dialog.current) dialog.current.dataset.mediaMoving = "true";
            }}
            onAnimationComplete={() => {
              if (dialog.current) delete dialog.current.dataset.mediaMoving;
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <Slider
              dots
              infinite
              fade
              speed={reduced ? 0 : 400}
              slidesToShow={1}
              slidesToScroll={1}
              onInit={() => setSlide(0)}
              beforeChange={(_, next) => {
                setSlide(next);
                if (dialog.current) dialog.current.dataset.mediaMoving = "true";
              }}
              afterChange={() => {
                if (dialog.current) delete dialog.current.dataset.mediaMoving;
              }}
              cssEase="ease-in-out"
              accessibility
              nextArrow={<ProcessArrow />}
              prevArrow={<ProcessArrow previous onClose={onClose} />}
              customPaging={(index) => (
                <button aria-label={`Go to process slide ${index + 1}`}>
                  <Image
                    src={`/design-preview/process-dot${index === slide ? "-active" : ""}.svg`}
                    width={5}
                    height={5}
                    alt=""
                  />
                </button>
              )}
            >
              {slides.map((asset, index) => (
                <div key={asset.sys.id} className={styles.processSlide}>
                  <ProjectMedia
                    src={asset.url}
                    width={asset.width}
                    height={asset.height}
                    contentType={asset.contentType}
                    alt={
                      asset.description ||
                      `${projectName} process slide ${index + 1}`
                    }
                    priority={index === 0}
                    sizes="1080px"
                    controls={false}
                  />
                </div>
              ))}
            </Slider>
            <span className={styles.srOnly} aria-live="polite">
              Slide {slide + 1} of {slides.length}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
