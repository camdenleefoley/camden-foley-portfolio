"use client";
import { MediaPlaybackBoundary } from "@/app/_components/media-playback";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useId,
  useCallback,
} from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Artwork from "./artwork";
import FourImageStage from "./four-image-stage";
import {
  cancelPageEntrance,
  enterPage,
  tileTravelDuration,
} from "./page-motion";
import { InfoPage, CollectionsPage } from "./supporting-pages";
import RichText from "@/app/_components/rich-text";
import ProjectMedia from "@/app/_components/project-media";
import styles from "./portfolio.module.css";
import ProcessViewer from "./process-viewer";
import UnlockDialog from "./unlock-dialog";
import { animateTile, intersectsViewport } from "./tile-transition";
import { revealPanelBottom } from "./reveal-panel";

const EASE = [0.65, 0, 0.35, 1];
const text = (doc) =>
  doc?.content
    ?.map((n) => n.content?.map((t) => t.value || "").join("") || "")
    .join("\n") || "";
const richClasses = { paragraph: styles.paragraph, bold: styles.bold };

function Copy({ document }) {
  return document?.json ? (
    <RichText document={document.json} classNames={richClasses} />
  ) : null;
}

function Overview({ project, reduced }) {
  const [active, setActive] = useState("intro");
  const panels = useRef({});
  const reveal = useRef(null);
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
          <div
            className={styles.overviewItem}
            key={id}
            ref={(element) => {
              panels.current[id] = element;
            }}
          >
            <h2>
              <button
                id={`${prefix}-${id}-heading`}
                aria-expanded={open}
                aria-controls={`${prefix}-${id}`}
                onClick={() => {
                  reveal.current = open ? null : id;
                  setActive(open ? null : id);
                }}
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
              data-expanding-copy
              role="region"
              aria-labelledby={`${prefix}-${id}-heading`}
              inert={!open}
              onAnimationStart={() => {
                if (reveal.current === id)
                  revealPanelBottom(panels.current[id], {
                    reduced,
                    overview: true,
                  });
              }}
              onAnimationComplete={() => {
                if (reveal.current === id) {
                  reveal.current = null;
                }
              }}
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

function Gallery({ section, reduced, last = false }) {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const touch = useRef(null);
  const gallery = useRef(null);
  const panel = useRef(null);
  const reveal = useRef(false);
  const prefix = useId();
  const items = section.projectSectionImagesCollection.items.filter(Boolean);
  const desktop = section.reverseDesktopImages ? [...items].reverse() : items;
  const isFour = items.length === 4;
  const [gridOpen, setGridOpen] = useState(false);
  const [fromGrid, setFromGrid] = useState(true);
  const [direction, setDirection] = useState(1);
  const hasIndividualCaptions =
    isFour && items.some((item) => text(item.description?.json));
  const [position, setPosition] = useState(1);
  const [instantTrack, setInstantTrack] = useState(false);
  const [arrowColors, setArrowColors] = useState(["white", "white"]);
  useEffect(() => {
    const root = gallery.current;
    if (!root) return;
    const measure = () => {
      const media = root.querySelector(`[data-slide-index="${active}"] img`);
      if (!media?.complete || !media.naturalWidth) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const scale = Math.max(
          24 / media.naturalWidth,
          24 / media.naturalHeight,
        );
        ctx.drawImage(
          media,
          (24 - media.naturalWidth * scale) / 2,
          (24 - media.naturalHeight * scale) / 2,
          media.naturalWidth * scale,
          media.naturalHeight * scale,
        );
        setArrowColors(
          [2, 20].map((x) => {
            const pixels = ctx.getImageData(x, 9, 2, 6).data;
            let sum = 0;
            for (let i = 0; i < pixels.length; i += 4)
              sum +=
                0.2126 * pixels[i] +
                0.7152 * pixels[i + 1] +
                0.0722 * pixels[i + 2];
            return sum / (pixels.length / 4) > 145 ? "black" : "white";
          }),
        );
      } catch {
        setArrowColors(["white", "white"]);
      }
    };
    measure();
    root.addEventListener("load", measure, true);
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => {
      root.removeEventListener("load", measure, true);
      observer.disconnect();
    };
  }, [active, gridOpen, section.sys.id]);

  const change = (direction) => {
    const next = (active + direction + items.length) % items.length;
    setInstantTrack(false);
    setDirection(direction);
    setFromGrid(false);
    setPosition((value) => value + direction);
    if (isFour) {
      setActive(next);
      setGridOpen(true);
      setExpanded(true);
      return;
    }
    if (expanded && next === 0)
      revealPanelBottom(panel.current, { reduced, expanded: false });
    reveal.current = next !== 0 && !expanded;
    setActive(next);
    setExpanded(next !== 0);
  };
  const toggle = () => {
    if (expanded)
      revealPanelBottom(panel.current, { reduced, expanded: false });
    reveal.current = !expanded;
    if (isFour) setGridOpen(!expanded);
    setExpanded((v) => !v);
    if (!isFour) setActive(expanded ? 0 : 1);
    else if (!expanded) {
      setActive(0);
      setFromGrid(true);
    }
    setInstantTrack(false);
    setPosition(isFour ? 1 : expanded ? 1 : 2);
  };
  return (
    <section
      data-page-enter
      className={styles.section}
      aria-label={text(section.title.json)}
    >
      <div
        data-protected-media
        className={`${styles.desktopImages} ${isFour ? styles.fourImages : ""}`}
      >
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
        data-protected-media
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
          if (!touch.current || (isFour && !gridOpen)) return;
          const dx = e.changedTouches[0].clientX - touch.current.x,
            dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
            change(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        {isFour ? (
          <FourImageStage
            items={items}
            active={active}
            open={gridOpen}
            fromGrid={fromGrid}
            direction={direction}
            reduced={reduced}
            onClose={toggle}
            onOpen={(index) => {
              reveal.current = true;
              setFromGrid(true);
              setActive(index);
              setPosition(index + 1);
              setGridOpen(true);
              setExpanded(true);
            }}
          />
        ) : (
          <motion.div
            className={styles.galleryTrack}
            initial={false}
            animate={{ x: `calc(-${position * 100}% - ${position * 8}px)` }}
            transition={{
              duration: reduced || instantTrack ? 0 : 0.55,
              ease: "easeInOut",
            }}
            onAnimationStart={() => {
              if (gallery.current) gallery.current.dataset.mediaMoving = "true";
            }}
            onAnimationComplete={() => {
              if (gallery.current) delete gallery.current.dataset.mediaMoving;
              if (position === 0 || position === items.length + 1) {
                setInstantTrack(true);
                setPosition(active + 1);
              }
            }}
            data-gallery-track
          >
            {[items[items.length - 1], ...items, items[0]].map((item, i) => {
              const asset = item.mobileImage || item.desktopImage;
              return (
                <div
                  key={`${item.sys.id}-${i}`}
                  className={styles.mobileSlide}
                  data-slide-index={i - 1}
                  aria-hidden={active !== i - 1}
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
        )}
        {(!isFour || gridOpen) && (
          <>
            <button
              className={styles.previousImage}
              style={{ color: arrowColors[0] }}
              onClick={() => change(-1)}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              className={styles.nextImage}
              style={{ color: arrowColors[1] }}
              onClick={() => change(1)}
              aria-label="Next image"
            >
              ›
            </button>
          </>
        )}
        <span className={styles.srOnly} aria-live="polite">
          Image {active + 1} of {items.length}
        </span>
      </div>
      <div ref={panel} className={styles.descriptionPanel}>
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
          data-expanding-copy
          onAnimationStart={() => {
            if (reveal.current)
              revealPanelBottom(panel.current, {
                reduced,
                closing: last,
                expanded,
              });
          }}
          onAnimationComplete={() => {
            if (reveal.current) {
              reveal.current = false;
            }
          }}
          initial={false}
          animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.65, ease: EASE }}
          className={styles.collapse}
        >
          <div
            className={
              styles.descriptionCopy +
              (hasIndividualCaptions ? " " + styles.fourCaptions : "")
            }
          >
            {hasIndividualCaptions ? (
              items.map((item, index) => (
                <div key={item.sys.id} data-caption-active={index === active}>
                  <Copy document={item.description} />
                </div>
              ))
            ) : (
              <Copy document={section.description} />
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function PortfolioShell({
  project: initialProject,
  projects,
  sections: initialSections,
  footerLinks,
  info,
  collection,
  review = false,
  siteTitle = "Camden Foley Design",
  access: initialAccess = { siteAccess: false, unlockedProjects: [] },
}) {
  const [access, setAccess] = useState(initialAccess);
  const [lockTarget, setLockTarget] = useState(null);
  const isLocked = useCallback(
    (p) =>
      !review &&
      p.locked &&
      !access.siteAccess &&
      !access.unlockedProjects.includes(p.slug),
    [review, access],
  );
  const [selection, setSelection] = useState({
    project: initialProject,
    sections: initialSections,
  });
  const { project, sections } = selection;
  const selectionRef = useRef(selection);
  const projectCache = useRef(new Map([[initialProject.slug, selection]]));
  const projectRequest = useRef(0);
  const inFlight = useRef(new Map());
  const savedWorkScroll = useRef(0);
  const openProjectRef = useRef(null);
  const [loading, setLoading] = useState("");
  const [loadError, setLoadError] = useState("");
  const [open, setOpen] = useState(false);
  const [supportPage, setSupportPage] = useState(null);
  const [supportContent, setSupportContent] = useState(null);
  const originTile = useRef(null);
  const collectionOrigin = useRef(false);
  const collectionTile = useRef(null);
  const savedCollectionScroll = useRef(0);
  const support = useRef(null);
  const supportScroll = useRef(null);
  const supportNavigate = useRef(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [processOpen, setProcessOpen] = useState(false);
  const grid = useRef(null);
  const tile = useRef(null);
  const workArtwork = useRef(null);
  const projectArtwork = useRef(null);
  const projectScroll = useRef(null);
  const transitionHost = useRef(null);
  const view = useRef(false);
  const running = useRef(false);
  const queued = useRef(null);
  const cancel = useRef(null);
  const backgroundAnimation = useRef(null);
  const mounted = useRef(false);
  const navigateRef = useRef(null);
  const reduced = useReducedMotion();

  const routeUrl = useCallback(
    (kind, slug) =>
      review
        ? kind === "project"
          ? "#project/" + slug.replace(/^\/+/, "")
          : "#" + kind
        : kind === "project"
          ? "/projects/" +
            slug.replace(/^\/+/, "") +
            (collectionOrigin.current && collection
              ? "?collection=" + encodeURIComponent(collection.slug.slice(1))
              : "")
          : kind === "info"
            ? "/info"
            : kind === "collections" && collection
              ? "/collections" + collection.slug
              : "/",
    [review, collection],
  );
  const readRoute = useCallback(() => {
    if (review) return location.hash || "#work";
    if (location.pathname.startsWith("/projects/"))
      return "#project/" + location.pathname.slice(10);
    if (location.pathname === "/info") return "#info";
    if (location.pathname.startsWith("/collections/")) return "#collections";
    return "#work";
  }, [review]);

  function navigate(next, writeHistory = true, returnTo = "work") {
    setProcessOpen(false);
    const returnCollection = !next && returnTo === "collections";
    const openingFromCollection = next && support.current === "collections";
    if (!next) {
      cancelPageEntrance(
        projectScroll.current?.querySelector("[data-project-body]"),
      );
      setReady(true);
      projectRequest.current++;
      setLoading("");
    }
    if (support.current) {
      support.current = null;
      flushSync(() => setSupportPage(null));
      if (!next) {
        if (writeHistory)
          history.pushState(
            { ...history.state, portfolioPreview: true },
            "",
            routeUrl("work"),
          );
        grid.current?.querySelector("h1")?.focus({ preventScroll: true });
        enterPage(grid.current, reduced);
        return;
      }
    }
    if (running.current) {
      queued.current = { next, writeHistory, returnTo };
      return;
    }
    if (next === view.current) return;
    const source = next
      ? originTile.current?.querySelector(".tile-image")?.parentElement ||
        workArtwork.current
      : projectArtwork.current;
    if (returnCollection && supportContent !== "collections")
      flushSync(() => setSupportContent("collections"));
    const returnTile = returnCollection
      ? collectionTile.current?.isConnected
        ? collectionTile.current
        : [
            ...(supportScroll.current?.querySelectorAll(
              "[data-project-slug]",
            ) || []),
          ].find(
            (node) =>
              node.dataset.projectSlug === selectionRef.current.project.slug,
          )
      : tile.current;
    const destination = next
      ? projectArtwork.current
      : returnCollection
        ? returnTile?.querySelector(".tile-image")?.parentElement
        : workArtwork.current;
    const destinationRoot = next
      ? projectScroll.current
      : returnCollection
        ? supportScroll.current
        : grid.current;
    if (next) {
      savedWorkScroll.current = grid.current.scrollTop;
      projectScroll.current.scrollTop = 0;
    } else if (returnCollection) {
      supportScroll.current.scrollTop = savedCollectionScroll.current;
    } else {
      grid.current.scrollTop = savedWorkScroll.current;
      // A Collection card has a separate scroll container. Bring the matching
      // main Work card into view before measuring its return destination.
      if (collectionOrigin.current && destination) {
        const box = destination.getBoundingClientRect();
        const viewport = grid.current.getBoundingClientRect();
        grid.current.scrollTop +=
          box.top -
          viewport.top -
          Math.max(20, (viewport.height - box.height) / 2);
      }
    }
    const shouldExpand =
      !reduced && intersectsViewport(source) && intersectsViewport(destination);
    running.current = true;
    view.current = next;
    support.current = returnCollection ? "collections" : null;
    flushSync(() => {
      setSupportPage(returnCollection ? "collections" : null);
      setOpen(next);
      setBusy(true);
    });
    if (writeHistory)
      history.pushState(
        {
          ...history.state,
          portfolioPreview: true,
          portfolioOrigin: collectionOrigin.current ? "collections" : "work",
          portfolioCollectionScroll: savedCollectionScroll.current,
          portfolioWorkScroll: savedWorkScroll.current,
        },
        "",
        routeUrl(
          next ? "project" : returnCollection ? "collections" : "work",
          selectionRef.current.project.slug,
        ),
      );
    const finish = () => {
      backgroundAnimation.current?.cancel();
      backgroundAnimation.current = null;
      cancel.current = null;
      originTile.current = null;
      running.current = false;
      if (!mounted.current) return;
      setBusy(false);
      const pending = queued.current;
      queued.current = null;
      if (pending && pending.next !== view.current) {
        navigateRef.current(
          pending.next,
          pending.writeHistory,
          pending.returnTo,
        );
        return;
      }
      if (next)
        projectScroll.current
          ?.querySelector("[data-preview-title]")
          ?.focus({ preventScroll: true });
      else {
        if (returnTile) returnTile.dataset.navigationFocus = "true";
        returnTile?.focus({ preventScroll: true });
      }
    };
    if (shouldExpand) {
      const duration = tileTravelDuration(source, destination);
      if (next && window.matchMedia("(min-width: 960px)").matches)
        enterPage(
          projectScroll.current.querySelector("[data-project-body]"),
          reduced,
          { viewportRoot: projectScroll.current, startDelay: duration * 0.55 },
        );
      // Hide the destination's surroundings behind the moving tile, then
      // reveal them late so the overlay never appears pasted over a full page.
      const background = destinationRoot;
      const backgroundReveal = background.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: 0.55 },
          { opacity: 1, offset: 1 },
        ],
        { duration, easing: "ease-in-out", fill: "both" },
      );
      backgroundAnimation.current = backgroundReveal;
      backgroundReveal.finished.then(
        () => backgroundReveal.cancel(),
        () => {},
      );
      cancel.current = animateTile({
        from: source,
        to: destination,
        host: transitionHost.current,
        duration,
        onFinish: finish,
      });
    } else if (!reduced) {
      // Figma uses a dissolve when the returning mobile tile is off screen.
      const target = destinationRoot;
      const source = next
        ? openingFromCollection
          ? supportScroll.current
          : grid.current
        : projectScroll.current;
      source.style.visibility = "visible";
      if (next && window.matchMedia("(min-width: 960px)").matches)
        enterPage(
          projectScroll.current.querySelector("[data-project-body]"),
          reduced,
          { viewportRoot: projectScroll.current, startDelay: 250 },
        );
      const options = { duration: 600, easing: "ease-in-out", fill: "both" };
      const animations = [
        target.animate([{ opacity: 0 }, { opacity: 1 }], options),
        source.animate([{ opacity: 1 }, { opacity: 0 }], options),
      ];
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        source.style.visibility = "";
        animations.forEach((animation) => animation.cancel());
        finish();
      };
      Promise.all(animations.map((animation) => animation.finished)).then(
        settle,
        settle,
      );
      cancel.current = settle;
    } else finish();
  }

  const loadProject = useCallback(
    async (summary) => {
      const cached = projectCache.current.get(summary.slug);
      if (cached) return cached;
      if (inFlight.current.has(summary.slug))
        return inFlight.current.get(summary.slug);
      const pending = fetch(
        (review
          ? "/api/design-preview/project?slug="
          : "/api/portfolio/project?slug=") + encodeURIComponent(summary.slug),
      )
        .then(async (response) => {
          if (!response.ok) {
            const error = new Error("Project unavailable");
            error.status = response.status;
            throw error;
          }
          const data = await response.json();
          if (
            data.project?.slug !== summary.slug ||
            data.project?.sys?.id !== summary.sys.id ||
            !data.project?.heroImage?.url ||
            !Array.isArray(data.sections) ||
            !data.sections.length
          )
            throw new Error("Project response mismatch");
          projectCache.current.set(summary.slug, data);
          return data;
        })
        .finally(() => inFlight.current.delete(summary.slug));
      inFlight.current.set(summary.slug, pending);
      return pending;
    },
    [review],
  );

  function prefetchProject(summary) {
    if (summary && !summary.isPlaceholder && !isLocked(summary))
      loadProject(summary).catch(() => {});
  }

  async function openProject(
    summary,
    writeHistory = true,
    origin = null,
    initial = false,
  ) {
    if (!summary || summary.isPlaceholder) return;
    if (isLocked(summary)) {
      setReady(true);
      setLockTarget({ project: summary, origin });
      return;
    }
    const requestId = ++projectRequest.current;
    setLoading(summary.name);
    setLoadError("");
    try {
      const data = await loadProject(summary);
      if (!mounted.current || requestId !== projectRequest.current) return;
      cancel.current?.();
      cancelPageEntrance(
        projectScroll.current?.querySelector("[data-project-body]"),
      );
      queued.current = null;
      collectionOrigin.current =
        Boolean(origin?.closest("#preview-support")) ||
        Boolean(
          initial &&
          collection &&
          new URLSearchParams(location.search).get("collection"),
        ) ||
        (!origin &&
          (initial || !writeHistory) &&
          history.state?.portfolioOrigin === "collections");
      const matchingCollectionTile =
        collectionOrigin.current && !initial
          ? [
              ...(supportScroll.current?.querySelectorAll(
                "[data-project-slug]",
              ) || []),
            ].find((node) => node.dataset.projectSlug === summary.slug)
          : null;
      originTile.current = origin || matchingCollectionTile;
      collectionTile.current = collectionOrigin.current
        ? originTile.current
        : null;
      if (initial)
        savedWorkScroll.current = history.state?.portfolioWorkScroll || 0;
      if (collectionOrigin.current)
        savedCollectionScroll.current =
          initial || !origin
            ? history.state?.portfolioCollectionScroll || 0
            : supportScroll.current.scrollTop;
      selectionRef.current = data;
      flushSync(() => {
        setSelection(data);
        setLoading("");
      });
      if (initial) {
        view.current = true;
        support.current = null;
        flushSync(() => {
          setOpen(true);
          setSupportPage(null);
          setReady(true);
        });
        projectScroll.current.scrollTop = 0;
      } else navigateRef.current(true, writeHistory);
    } catch (error) {
      if (error.status === 403) setLockTarget({ project: summary, origin });
      if (requestId === projectRequest.current) {
        if (initial) setReady(true);
        setLoading("");
        if (error.status !== 403)
          setLoadError("This project could not load. Please try again.");
      }
    }
  }

  function showSupport(next, writeHistory = true) {
    setProcessOpen(false);
    cancelPageEntrance(
      projectScroll.current?.querySelector("[data-project-body]"),
    );
    projectRequest.current++;
    setLoading("");
    queued.current = null;
    cancel.current?.();
    view.current = false;
    support.current = next;
    flushSync(() => {
      setOpen(false);
      setReady(true);
      setBusy(false);
      setSupportPage(next);
      setSupportContent(next);
    });
    if (writeHistory)
      history.pushState(
        { ...history.state, portfolioPreview: true },
        "",
        routeUrl(next),
      );
    supportScroll.current.scrollTop = 0;
    enterPage(supportScroll.current, reduced);
    supportScroll.current
      .querySelector("[data-support-title]")
      ?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    navigateRef.current = navigate;
    supportNavigate.current = showSupport;
    openProjectRef.current = openProject;
  });
  useLayoutEffect(() => {
    mounted.current = true;
    const entranceRoots = [
      grid.current,
      supportScroll.current,
      projectScroll.current?.querySelector("[data-project-body]"),
    ];
    const initialRoute = readRoute();
    const initial = initialRoute === "#fitbit";
    view.current = initial;
    // Read the browser-only hash before paint to avoid flashing the wrong view.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(initial);
    const initialSupport = ["#info", "#collections"].includes(initialRoute)
      ? initialRoute.slice(1)
      : null;
    support.current = initialSupport;
    setSupportPage(initialSupport);
    setSupportContent(initialSupport);
    const initialSlug = initialRoute.startsWith("#project/")
      ? "/" + decodeURIComponent(initialRoute.slice(9))
      : null;
    const initialSummary = initialSlug
      ? projects.find((p) => p.slug === initialSlug && !p.isPlaceholder)
      : null;
    setReady(!initialSummary);
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    history.replaceState(
      { ...history.state, portfolioPreview: true },
      "",
      review ? location.hash || "#work" : location.pathname + location.search,
    );
    const pop = (event) => {
      if (review && !location.pathname.startsWith("/design-preview/")) return;
      const currentRoute = readRoute();
      if (event?.state?.portfolioPreview) event.stopImmediatePropagation();
      if (currentRoute === "#collections" && view.current)
        navigateRef.current(false, false, "collections");
      else if (["#info", "#collections"].includes(currentRoute))
        supportNavigate.current(currentRoute.slice(1), false);
      else if (currentRoute.startsWith("#project/"))
        openProjectRef.current(
          projects.find(
            (p) => p.slug === "/" + decodeURIComponent(currentRoute.slice(9)),
          ),
          false,
        );
      else if (currentRoute === "#fitbit")
        openProjectRef.current(
          projects.find((p) => p.slug === initialProject.slug),
          false,
        );
      else navigateRef.current(false, false);
    };
    if (initialSummary)
      openProjectRef.current(initialSummary, false, null, true);
    let viewportWidth = innerWidth;
    const resized = () => {
      if (innerWidth !== viewportWidth) {
        viewportWidth = innerWidth;
        cancel.current?.();
      }
    };
    window.addEventListener("popstate", pop, true);
    window.addEventListener("resize", resized);
    return () => {
      mounted.current = false;
      queued.current = null;
      cancel.current?.();
      entranceRoots.forEach(cancelPageEntrance);
      window.removeEventListener("popstate", pop, true);
      history.scrollRestoration = previousRestoration;
      window.removeEventListener("resize", resized);
    };
  }, [initialProject.slug, projects, readRoute, review, routeUrl]);

  useLayoutEffect(() => {
    if (!ready) return;
    if (!view.current)
      enterPage(
        support.current ? supportScroll.current : grid.current,
        reduced,
      );
    else if (window.matchMedia("(min-width: 960px)").matches)
      enterPage(
        projectScroll.current?.querySelector("[data-project-body]"),
        reduced,
        { viewportRoot: projectScroll.current },
      );
  }, [ready, reduced]);

  useEffect(() => {
    if (review || !ready) return;
    const title =
      supportPage === "info"
        ? "Info"
        : supportPage === "collections"
          ? collection?.name || "Collection"
          : open
            ? project.name
            : "Work";
    document.title = title + " | " + siteTitle;
  }, [
    review,
    ready,
    supportPage,
    open,
    project.name,
    collection?.name,
    siteTitle,
  ]);

  useEffect(() => {
    if (!ready) return;
    let stopped = false,
      activeRequests = 0;
    const queue = [];
    const seen = new Set();
    const drain = () => {
      while (!stopped && activeRequests < 2 && queue.length) {
        const summary = queue.shift();
        activeRequests++;
        loadProject(summary)
          .catch(() => {})
          .finally(() => {
            activeRequests--;
            drain();
          });
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            const slug = entry.target.dataset.projectSlug;
            if (seen.has(slug)) continue;
            seen.add(slug);
            observer.unobserve(entry.target);
            const summary = projects.find((project) => project.slug === slug);
            if (summary && !isLocked(summary)) queue.push(summary);
          }
        drain();
      },
      { root: grid.current, rootMargin: "180px 0px" },
    );
    grid.current
      .querySelectorAll("[data-project-slug]")
      .forEach((element) => observer.observe(element));
    return () => {
      stopped = true;
      observer.disconnect();
    };
    // Cache and pending requests live in refs; this observer follows the stable tile list.
  }, [ready, projects, isLocked, loadProject]);

  return (
    <MediaPlaybackBoundary moving={busy}>
      <div
        className={styles.preview}
        data-input-modality="pointer"
        onPointerDownCapture={(event) => {
          event.currentTarget.dataset.inputModality = "pointer";
        }}
        onKeyDownCapture={(event) => {
          event.currentTarget.dataset.inputModality = "keyboard";
        }}
        data-ready={ready}
        aria-busy={busy || !!loading}
        onContextMenu={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("img,video,[data-protected-media]")
          )
            event.preventDefault();
        }}
        onDragStartCapture={(event) => {
          if (
            event.target instanceof Element &&
            event.target.closest("img,video,[data-protected-media]")
          )
            event.preventDefault();
        }}
      >
        <a
          className={styles.skipLink}
          href={
            supportPage
              ? "#preview-support"
              : open
                ? "#fitbit-content"
                : "#preview-work"
          }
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
              className={styles.lightLogo}
              src="/design-preview/logo.jpg"
              width={45}
              height={45}
              alt="Camden Foley Design"
              priority
            />
            <Image
              className={styles.darkLogo}
              src="/design-preview/logo-dark.jpg"
              width={45}
              height={45}
              alt="Camden Foley Design"
              priority
              draggable={false}
            />
          </button>
          <nav aria-label="Main navigation">
            <button
              aria-current={!supportPage ? "page" : undefined}
              onClick={() => navigate(false)}
            >
              WORK
            </button>
            <button
              aria-current={supportPage === "info" ? "page" : undefined}
              onClick={() => showSupport("info")}
            >
              INFO
            </button>
          </nav>
        </header>
        <div
          ref={grid}
          id="preview-work"
          className={styles.workScroll}
          data-active={!open && !supportPage}
          inert={open || !!supportPage}
          aria-hidden={open || !!supportPage}
        >
          <div className={styles.workIntro} data-page-enter>
            <h1>Portfolio</h1>
            <div>
              <p>Amazon • Walmart • Razer • IDEO • NewDeal</p>
              <p>
                Google • Meta • Verizon • Fitbit • Belkin • Herschel • J&amp;J •
                Verb Surgical • Ford • Lilly • Michelin • Kohls • Marvin •
                Willow
              </p>
            </div>
          </div>
          <div className={styles.grid}>
            {projects.map((p) =>
              p.isPlaceholder ? (
                <article
                  key={p.sys.id}
                  className={styles.workTile}
                  data-page-enter
                  aria-label={p.name + " — unpublished placeholder"}
                >
                  <div className={styles.artwork + " " + styles.workArtwork}>
                    <Artwork project={p} locked={isLocked(p)} />
                  </div>
                </article>
              ) : (
                <button
                  key={p.sys.id}
                  className={styles.workTile}
                  data-page-enter
                  data-project-slug={p.slug}
                  onPointerEnter={() => prefetchProject(p)}
                  onFocus={() => prefetchProject(p)}
                  onTouchStart={() => prefetchProject(p)}
                  data-loading={loading === p.name}
                  aria-busy={loading === p.name}
                  ref={p.sys.id === project.sys.id ? tile : undefined}
                  onClick={(event) => openProject(p, true, event.currentTarget)}
                  aria-label={
                    (isLocked(p) ? "Unlock " : "Open ") +
                    p.name +
                    (review ? " design preview" : "")
                  }
                >
                  <div
                    ref={p.sys.id === project.sys.id ? workArtwork : undefined}
                    className={styles.artwork + " " + styles.workArtwork}
                  >
                    <Artwork project={p} locked={isLocked(p)} />
                  </div>
                </button>
              ),
            )}
          </div>
          <footer className={styles.workFooter}>
            <div className={styles.footerLinks}>
              {footerLinks?.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label.toLowerCase()}
                </a>
              ))}
            </div>
            <span>
              SITE CONTENT © CAMDEN FOLEY 2015–2026. ALL RIGHTS RESERVED.
            </span>
          </footer>
        </div>
        <main
          id="fitbit-content"
          ref={projectScroll}
          className={styles.projectScroll}
          data-active={open && !supportPage}
          inert={!open || !!supportPage}
          aria-hidden={!open || !!supportPage}
          aria-label={project.name + " project"}
        >
          <div className={styles.projectLayout}>
            <aside className={styles.sidebar}>
              <div
                ref={projectArtwork}
                className={`${styles.artwork} ${styles.projectArtwork}`}
              >
                <Artwork project={project} expanded />
              </div>
              <div data-project-overview>
                <Overview
                  key={project.sys.id}
                  project={project}
                  reduced={reduced}
                />
              </div>
            </aside>
            <div data-project-body className={styles.projectBody}>
              {sections.map((section, index) => (
                <Gallery
                  key={section.sys.id}
                  section={section}
                  last={index === sections.length - 1}
                  reduced={reduced}
                />
              ))}
              <div
                data-project-closing
                data-page-enter
                className={styles.closing}
              >
                <div className={styles.closingCopy}>
                  <Copy document={project.closing} />
                </div>
                {project.processSlidesCollection?.items?.length > 0 && (
                  <button
                    className={styles.processButton}
                    onClick={() => setProcessOpen(true)}
                  >
                    PROCESS&nbsp; →
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
        <main
          id="preview-support"
          ref={supportScroll}
          className={styles.supportScroll}
          data-active={!!supportPage}
          inert={!supportPage}
          aria-hidden={!supportPage}
          aria-label={
            supportPage === "collections"
              ? (collection?.companyName || "Portfolio") + " collection"
              : "About Camden"
          }
        >
          {supportContent === "info" ? (
            <InfoPage info={info} footerLinks={footerLinks} />
          ) : null}
          {supportContent === "collections" ? (
            <CollectionsPage
              projects={projects}
              footerLinks={footerLinks}
              reduced={reduced}
              collection={collection}
              isLocked={isLocked}
              onPrefetch={prefetchProject}
              onProject={openProject}
            />
          ) : null}
        </main>
        <AnimatePresence>
          {lockTarget && (
            <UnlockDialog
              key={lockTarget.project.slug}
              project={lockTarget.project}
              reduced={reduced}
              onClose={() => setLockTarget(null)}
              onUnlocked={(nextAccess) => {
                const target = lockTarget;
                flushSync(() => {
                  setAccess(nextAccess);
                  setLockTarget(null);
                });
                openProjectRef.current(target.project, true, target.origin);
              }}
            />
          )}
        </AnimatePresence>
        <ProcessViewer
          key={project.sys.id}
          open={processOpen}
          onClose={() => setProcessOpen(false)}
          slides={project.processSlidesCollection?.items?.filter(Boolean) || []}
          projectName={project.name}
          reduced={reduced}
        />
        {loading ? (
          <div className={styles.srOnly} role="status">
            Loading {loading}…
          </div>
        ) : null}
        {loadError ? (
          <div className={styles.previewNotice} role="alert">
            {loadError}
          </div>
        ) : null}
        <div
          ref={transitionHost}
          data-transition-layer
          className={styles.transitionHost}
          aria-hidden="true"
        />
      </div>
    </MediaPlaybackBoundary>
  );
}
