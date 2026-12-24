"use client";

import { useEffect, useRef, useState, useId } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import RichText from "@/app/_components/rich-text";
import ProjectMedia from "@/app/_components/project-media";
import styles from "./preview.module.css";

const EASE = [0.65, 0, 0.35, 1];
const text = (doc) =>
  doc?.content
    ?.map((n) => n.content?.map((t) => t.value || "").join("") || "")
    .join("\n") || "";
const year = (date) => date?.slice(0, 4);
const richClasses = { paragraph: styles.paragraph, bold: styles.bold };

function Copy({ document }) {
  return document?.json ? (
    <RichText document={document.json} classNames={richClasses} />
  ) : null;
}

function Artwork({ project, expanded = false }) {
  return (
    <>
      <div className={styles.hero}>
        <Image
          src={project.heroImage.url}
          width={project.heroImage.width}
          height={project.heroImage.height}
          alt={project.heroImage.description || `${project.name} project`}
          sizes={
            expanded
              ? "(min-width: 1024px) 22vw, 100vw"
              : "(min-width: 1280px) 14vw, (min-width: 768px) 24vw, 50vw"
          }
          priority={expanded}
        />
        {project.locked && (
          <span className={styles.lock} aria-label="Password protected">
            Locked
          </span>
        )}
      </div>
      <div className={styles.tileText}>
        {expanded ? (
          <h1 tabIndex={-1} data-preview-title>
            {project.name}
          </h1>
        ) : (
          <h2>{project.mobileName || project.name}</h2>
        )}
        <p className={styles.company}>
          {project.client} | {year(project.date)}
        </p>
        <p className={styles.tags}>{project.tags}</p>
      </div>
    </>
  );
}

function Overview({ project, reduced }) {
  const [active, setActive] = useState("intro");
  const prefix = useId();
  return (
    <div className={styles.overview}>
      {[
        ["intro", "INTRO", project.brief],
        ["outcome", "OUTCOME", project.highlights],
        ["team", "ROLE & TEAM", project.role],
      ].map(([id, title, doc]) => {
        const open = active === id;
        return (
          <div className={styles.overviewItem} key={id}>
            <h2>
              <button
                id={`${prefix}-${id}-heading`}
                aria-expanded={open}
                aria-controls={`${prefix}-${id}`}
                onClick={() => setActive(open ? null : id)}
              >
                {title}
                <span className={styles.sign} aria-hidden="true">
                  <Image
                    src={
                      open
                        ? "/design-preview/minus.svg"
                        : "/design-preview/plus.svg"
                    }
                    width={10}
                    height={10}
                    alt=""
                  />
                </span>
              </button>
            </h2>
            <motion.div
              id={`${prefix}-${id}`}
              role="region"
              aria-labelledby={`${prefix}-${id}-heading`}
              inert={!open}
              initial={false}
              animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.65, ease: EASE }}
              className={styles.collapse}
            >
              <div className={styles.overviewCopy}>
                <Copy document={doc} />
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

function Gallery({ section, reduced }) {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const touch = useRef(null);
  const gallery = useRef(null);
  const prefix = useId();
  const items = section.projectSectionImagesCollection.items.filter(Boolean);
  const desktop = section.reverseDesktopImages ? [...items].reverse() : items;
  const change = (direction) => {
    const next = (active + direction + items.length) % items.length;
    setActive(next);
    setExpanded(next !== 0);
  };
  const toggle = () => {
    setExpanded((v) => !v);
    setActive(expanded ? 0 : 1);
  };
  return (
    <section className={styles.section} aria-label={text(section.title.json)}>
      <div className={styles.desktopImages}>
        {desktop.map((item) => (
          <div
            key={item.sys.id}
            style={{
              flex: `${item.desktopImage.width > item.desktopImage.height ? 755 : 529} 1 0%`,
            }}
          >
            <ProjectMedia
              {...{
                src: item.desktopImage.url,
                contentType: item.desktopImage.contentType,
                width: item.desktopImage.width,
                height: item.desktopImage.height,
                alt: item.desktopImage.description || item.name,
              }}
              controls={false}
              sizes="(min-width: 1024px) 45vw, 100vw"
            />
          </div>
        ))}
      </div>
      <div
        ref={gallery}
        className={`${styles.mobileGallery} ${expanded ? styles.mobileGalleryExpanded : ""}`}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${text(section.title.json)} images`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            change(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x,
            dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
            change(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <motion.div
          className={styles.galleryTrack}
          initial={false}
          animate={{ x: `-${active * 100}%` }}
          transition={{ duration: reduced ? 0 : 0.3, ease: "easeInOut" }}
        >
          {items.map((item, i) => {
            const asset = item.mobileImage || item.desktopImage;
            return (
              <div
                key={item.sys.id}
                className={styles.mobileSlide}
                aria-hidden={active !== i}
                style={{
                  aspectRatio: expanded
                    ? `${asset.width}/${asset.height}`
                    : "1",
                }}
              >
                <ProjectMedia
                  src={asset.url}
                  contentType={asset.contentType}
                  width={asset.width}
                  height={asset.height}
                  alt={asset.description || item.name}
                  controls={false}
                  sizes="100vw"
                />
              </div>
            );
          })}
        </motion.div>
        <button
          className={styles.previousImage}
          onClick={() => change(-1)}
          aria-label="Previous image"
        >
          ‹
        </button>
        <button
          className={styles.nextImage}
          onClick={() => change(1)}
          aria-label="Next image"
        >
          ›
        </button>
        <span className={styles.srOnly} aria-live="polite">
          Image {active + 1} of {items.length}
        </span>
      </div>
      <div className={styles.descriptionPanel}>
        <h2>
          <button
            className={styles.sectionHeading}
            aria-expanded={expanded}
            aria-controls={`${prefix}-description`}
            onClick={toggle}
          >
            <span className={styles.headingText}>
              <strong>{text(section.title.json)}</strong>
              <span>{section.subtitle}</span>
            </span>
            <span className={styles.sign} aria-hidden="true">
              <Image
                src={
                  expanded
                    ? "/design-preview/minus.svg"
                    : "/design-preview/plus.svg"
                }
                width={10}
                height={10}
                alt=""
              />
            </span>
          </button>
        </h2>
        <motion.div
          id={`${prefix}-description`}
          inert={!expanded}
          initial={false}
          animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.3, ease: "easeInOut" }}
          className={styles.collapse}
        >
          <div className={styles.descriptionCopy}>
            <Copy document={section.description} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function FitbitPreview({ project, projects, sections }) {
  const [open, setOpen] = useState(true);
  const [animateTile, setAnimateTile] = useState(true);
  const grid = useRef(null);
  const tile = useRef(null);
  const projectScroll = useRef(null);
  const reduced = useReducedMotion();
  const duration = reduced ? 0 : 0.8;
  const shared = animateTile ? "fitbit-preview-artwork" : undefined;
  useEffect(() => {
    const pop = () => {
      setAnimateTile(false);
      setOpen(location.hash !== "#work");
    };
    if (!location.hash) history.replaceState(null, "", "#fitbit");
    else pop();
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (open)
        projectScroll.current
          ?.querySelector("[data-preview-title]")
          ?.focus({ preventScroll: true });
      else tile.current?.focus({ preventScroll: true });
    }, duration * 1000);
    return () => clearTimeout(timeout);
  }, [open, duration]);
  function navigate(next) {
    if (next === open) return;
    const rect = tile.current?.getBoundingClientRect();
    const onScreen =
      rect && rect.top >= 60 && rect.bottom <= window.innerHeight;
    setAnimateTile(Boolean(onScreen));
    setOpen(next);
    history.pushState(null, "", next ? "#fitbit" : "#work");
  }
  return (
    <LayoutGroup id="fitbit-design-preview">
      <div className={styles.preview}>
        <a
          className={styles.skipLink}
          href={open ? "#fitbit-content" : "#preview-work"}
        >
          Skip to content
        </a>
        <header className={styles.header}>
          <button
            className={styles.logo}
            onClick={() => navigate(false)}
            aria-label="Back to Work"
          >
            <Image
              src="/design-preview/logo.jpg"
              width={45}
              height={45}
              alt="Camden Foley Design"
              priority
            />
          </button>
          <nav aria-label="Main navigation">
            <button aria-current="page" onClick={() => navigate(false)}>
              WORK
            </button>
            <Link href="/info">INFO</Link>
          </nav>
        </header>
        <div
          ref={grid}
          id="preview-work"
          className={styles.workScroll}
          inert={open}
          aria-hidden={open}
        >
          <div className={styles.workIntro}>
            <h1>Portfolio</h1>
            <div>
              <p>Amazon · Walmart · Razer · IDEO · NewDeal</p>
              <p>
                Google · Meta · Verizon · Fitbit · Belkin · Herschel · J&J ·
                Verb Surgical · Ford · Lilly · Michelin · Kohls · Marvin ·
                Willow
              </p>
            </div>
          </div>
          <div className={styles.grid}>
            {projects.map((p) =>
              p.sys.id === project.sys.id ? (
                <button
                  ref={tile}
                  key={p.sys.id}
                  className={`${styles.workTile} ${styles.fitbitTile}`}
                  onClick={() => navigate(true)}
                  aria-label="Open Fitness Trackers design preview"
                >
                  {!open && (
                    <motion.div
                      layoutId={shared}
                      transition={{ duration, ease: EASE }}
                      className={styles.artwork}
                    >
                      <Artwork project={project} />
                    </motion.div>
                  )}
                </button>
              ) : (
                <a
                  key={p.sys.id}
                  className={styles.workTile}
                  href={`/projects${p.slug}`}
                  aria-label={`${p.name}${p.locked ? " — password protected" : ""}`}
                >
                  <div className={styles.artwork}>
                    <Artwork project={p} />
                  </div>
                </a>
              ),
            )}
          </div>
          <footer className={styles.workFooter}>
            <a href="mailto:camdenfoleydesign@gmail.com">
              camdenfoleydesign@gmail.com
            </a>
            <span>Fitbit design review · unpublished preview</span>
          </footer>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.main
              key="fitbit-project"
              id="fitbit-content"
              ref={projectScroll}
              className={styles.projectScroll}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              aria-label="Fitness Trackers project"
            >
              <div className={styles.projectLayout}>
                <aside className={styles.sidebar}>
                  <motion.div
                    layoutId={shared}
                    transition={{ duration, ease: EASE }}
                    className={`${styles.artwork} ${styles.projectArtwork}`}
                  >
                    <Artwork project={project} expanded />
                  </motion.div>
                  <Overview project={project} reduced={reduced} />
                </aside>
                <motion.div
                  className={styles.projectBody}
                  initial={false}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 0.65 }}
                >
                  {sections.map((section) => (
                    <Gallery
                      key={section.sys.id}
                      section={section}
                      reduced={reduced}
                    />
                  ))}
                  <div className={styles.closing}>
                    <Copy document={project.closing} />
                  </div>
                </motion.div>
              </div>
            </motion.main>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
