"use client";

import { useEffect, useRef, useState } from "react";
import { smoothScrollTo } from "./page-motion";
import Image from "next/image";
import Artwork from "./artwork";
import styles from "./preview.module.css";

function Footer({ links }) {
  return (
    <footer className={`${styles.workFooter} ${styles.supportFooter}`}>
      <Image
        className={styles.footerDivider}
        src="/design-preview/divider.svg"
        width={402}
        height={1}
        alt=""
      />
      <div className={styles.footerLinks}>
        {links.map((link) => (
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
      <span>SITE CONTENT © CAMDEN FOLEY 2015–2026. ALL RIGHTS RESERVED.</span>
    </footer>
  );
}

export function InfoPage({ info, footerLinks }) {
  const paragraphs = info.body.json.content
    .map(
      (node) => node.content?.map((child) => child.value || "").join("") || "",
    )
    .filter((p) => p.trim());
  const body = paragraphs
    .join("\n")
    .split(/\s*(?=Although grounded)/)
    .filter(Boolean);
  return (
    <>
      <div className={styles.infoLayout}>
        <div className={styles.infoHeading} data-page-enter>
          <h1 tabIndex={-1} data-support-title>
            {info.headline}
          </h1>
          <p>{info.subHeadline.replace(/\.\s*/g, " • ").replace(/ • $/, "")}</p>
        </div>
        <div className={styles.portrait} data-page-enter data-protected-media>
          <Image
            className={styles.portraitDefault}
            src={info.image.url}
            width={info.image.width}
            height={info.image.height}
            alt="Camden Foley"
            sizes="(min-width: 1024px) 35vw, 350px"
            draggable={false}
            loading="eager"
          />
          <Image
            className={styles.portraitHover}
            src="/design-preview/portrait-hover.png"
            width={885}
            height={885}
            alt=""
            sizes="(min-width: 1024px) 35vw, 350px"
            draggable={false}
          />
        </div>
        <div className={styles.infoBody} data-page-enter>
          {body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <p className={styles.infoHighlights} data-page-enter>
          {Array.from({ length: Math.ceil(info.tags.length / 2) }, (_, i) => (
            <span key={i}>{info.tags.slice(i * 2, i * 2 + 2).join(" ")}</span>
          ))}
        </p>
      </div>
      <Footer links={footerLinks} />
    </>
  );
}

function Card({ project, onProject, onPrefetch }) {
  const artwork = (
    <div className={`${styles.artwork} ${styles.workArtwork}`}>
      <Artwork project={project} />
    </div>
  );
  if (project.isPlaceholder)
    return (
      <article
        className={styles.workTile}
        aria-label={`${project.name} — unpublished placeholder`}
      >
        {artwork}
      </article>
    );
  return (
    <button
      className={styles.workTile}
      data-page-enter
      onPointerEnter={() => onPrefetch?.(project)}
      onFocus={() => onPrefetch?.(project)}
      onTouchStart={() => onPrefetch?.(project)}
      onClick={(event) => onProject(project, true, event.currentTarget)}
      aria-label={"Open " + project.name + " design preview"}
    >
      {artwork}
    </button>
  );
}

export function CollectionsPage({
  projects,
  footerLinks,
  onProject,
  onPrefetch,
  reduced,
  collection,
}) {
  const [full, setFull] = useState(false);
  const portfolio = useRef(null);
  const scrolling = useRef(null);
  useEffect(() => {
    if (!full) return;
    const element = portfolio.current;
    const scroller = element?.closest("main");
    if (!element || !scroller) return;
    const anchor = () =>
      scroller.scrollTop +
      element.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      parseFloat(getComputedStyle(element).paddingTop) +
      1;
    const destination = (direction, top = scroller.scrollTop) => {
      const boundary = anchor();
      if (direction < 0 && Math.abs(top - boundary) < 24) return 0;
      const collectionHeight =
        element.previousElementSibling.getBoundingClientRect().height;
      const collectionEnd = Math.max(
        0,
        collectionHeight - scroller.clientHeight,
      );
      if (direction > 0 && top >= collectionEnd - 4 && top < boundary - 24)
        return boundary;
      return null;
    };
    const move = (target) => {
      scrolling.current = smoothScrollTo(scroller, target, reduced);
    };
    const wheel = (event) => {
      if (scroller.dataset.snapAnimating) {
        event.preventDefault();
        return;
      }
      if (
        Math.abs(event.deltaY) < 8 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      )
        return;
      const target = destination(Math.sign(event.deltaY));
      if (target !== null) {
        event.preventDefault();
        move(target);
      }
    };
    let gesture = null;
    const touchStart = (event) => {
      gesture = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        top: scroller.scrollTop,
        handled: false,
      };
    };
    const touchMove = (event) => {
      if (!gesture) return;
      if (gesture.handled) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      const dx = event.touches[0].clientX - gesture.x,
        dy = event.touches[0].clientY - gesture.y;
      if (Math.abs(dy) < 30 || Math.abs(dy) < Math.abs(dx)) return;
      const target = destination(dy > 0 ? -1 : 1, gesture.top);
      if (target !== null) {
        if (event.cancelable) event.preventDefault();
        gesture.handled = true;
        move(target);
      }
    };
    const key = (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("input,textarea,select")
      )
        return;
      const direction = ["ArrowUp", "PageUp"].includes(event.key)
        ? -1
        : ["ArrowDown", "PageDown"].includes(event.key)
          ? 1
          : 0;
      const target = direction ? destination(direction) : null;
      if (target !== null) {
        event.preventDefault();
        move(target);
      }
    };
    scroller.addEventListener("wheel", wheel, { passive: false });
    scroller.addEventListener("touchstart", touchStart, { passive: true });
    scroller.addEventListener("touchmove", touchMove, { passive: false });
    scroller.addEventListener("keydown", key);
    return () => {
      scrolling.current?.();
      scroller.removeEventListener("wheel", wheel);
      scroller.removeEventListener("touchstart", touchStart);
      scroller.removeEventListener("touchmove", touchMove);
      scroller.removeEventListener("keydown", key);
    };
  }, [full, reduced]);
  const selected = (collection?.projectsCollection?.items || [])
    .map((item) => projects.find((project) => project.sys.id === item.sys.id))
    .filter(Boolean);
  return (
    <>
      <div className={styles.collectionLayout}>
        <div className={styles.collectionIntro} data-page-enter>
          <div className={styles.collectionEyebrow}>
            <span>A COLLECTION FOR AMAZON</span>
            <Image
              src="/design-preview/amazon-icon.png"
              width={50}
              height={50}
              alt="Amazon"
              draggable={false}
            />
          </div>
          <h1 tabIndex={-1} data-support-title>
            {collection?.name}
          </h1>
          <p>{collection?.description}</p>
        </div>
        <div className={styles.selectedProjects}>
          {selected.map((project) => (
            <Card
              key={project.sys.id}
              project={project}
              onProject={onProject}
              onPrefetch={onPrefetch}
            />
          ))}
        </div>
        <div className={styles.collectionClosing} data-page-enter>
          <div>
            <p>
              Thanks for taking a look! Check out my full portfolio for even
              more work.
            </p>
          </div>
          <button
            aria-expanded={full}
            aria-controls="collection-full-portfolio"
            onClick={() => {
              setFull(true);
              requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                  const element = portfolio.current;
                  const scroller = element?.closest("main");
                  if (!element || !scroller) return;
                  const top =
                    scroller.scrollTop +
                    element.getBoundingClientRect().top -
                    scroller.getBoundingClientRect().top +
                    parseFloat(getComputedStyle(element).paddingTop) +
                    1;
                  scrolling.current = smoothScrollTo(scroller, top, reduced);
                }),
              );
            }}
          >
            VIEW FULL PORTFOLIO&nbsp; →
          </button>
        </div>
      </div>
      <div
        ref={portfolio}
        id="collection-full-portfolio"
        hidden={!full}
        className={styles.collectionPortfolio}
      >
        <div className={styles.workIntro}>
          <h2>Portfolio</h2>
          <div>
            <p>Amazon • Walmart • Razer • IDEO • NewDeal</p>
            <p>
              Google • Meta • Verizon • Fitbit • Belkin • Herschel • J&amp;J •
              Verb Surgical • Ford • Lilly • Michelin • Kohls • Marvin • Willow
            </p>
          </div>
        </div>
        <div className={styles.grid}>
          {projects.map((project) => (
            <Card
              key={project.sys.id}
              project={project}
              onProject={onProject}
            />
          ))}
        </div>
      </div>
      <Footer links={footerLinks} />
    </>
  );
}
