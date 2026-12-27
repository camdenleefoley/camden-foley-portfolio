"use client";

import { useEffect, useRef, useState } from "react";
import { cancelPageEntrance, enterPage, smoothScrollTo } from "./page-motion";
import Image from "next/image";
import Artwork from "./artwork";
import styles from "./portfolio.module.css";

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
  const body = paragraphs;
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

function Card({ project, onProject, onPrefetch, locked = false }) {
  const artwork = (
    <div className={`${styles.artwork} ${styles.workArtwork}`}>
      <Artwork project={project} locked={locked} />
    </div>
  );
  if (project.isPlaceholder)
    return (
      <article
        data-page-enter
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
      data-project-slug={project.slug}
      onPointerEnter={() => onPrefetch?.(project)}
      onFocus={() => onPrefetch?.(project)}
      onTouchStart={() => onPrefetch?.(project)}
      onClick={(event) => onProject(project, true, event.currentTarget)}
      aria-label={(locked ? "Unlock " : "Open ") + project.name}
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
  isLocked = () => false,
}) {
  const [full, setFull] = useState(false);
  const portfolio = useRef(null);
  const scrolling = useRef(null);
  useEffect(() => {
    const element = portfolio.current;
    return () => {
      scrolling.current?.();
      cancelPageEntrance(element);
    };
  }, []);
  const selected = (collection?.projectsCollection?.items || [])
    .map((item) => projects.find((project) => project.sys.id === item.sys.id))
    .filter(Boolean);
  return (
    <>
      <div className={styles.collectionLayout}>
        <div className={styles.collectionIntro} data-page-enter>
          <div className={styles.collectionEyebrow}>
            <span>A COLLECTION FOR {collection?.companyName || "AMAZON"}</span>
            <Image
              src={
                collection?.slug === "/amazon" || !collection?.heroImage
                  ? "/design-preview/amazon-icon.png"
                  : collection.heroImage.url
              }
              width={50}
              height={50}
              alt={collection?.companyName || "Amazon"}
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
              locked={isLocked(project)}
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
                    (window.matchMedia("(max-width: 959px)").matches ? 2 : 1);
                  if (!full) {
                    cancelPageEntrance(element);
                    element.dataset.portfolioRevealing = "true";
                  } else {
                    delete element.dataset.portfolioRevealing;
                  }
                  const reveal = () => {
                    if (full) return;
                    delete element.dataset.portfolioRevealing;
                    if (
                      element.isConnected &&
                      scroller.dataset.active === "true"
                    )
                      enterPage(element, reduced, { viewportRoot: scroller });
                  };
                  scrolling.current = smoothScrollTo(scroller, top, reduced, {
                    onComplete: reveal,
                    onInterrupt: reveal,
                  });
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
        <div className={styles.workIntro} data-page-enter>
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
              locked={isLocked(project)}
              onProject={onProject}
              onPrefetch={onPrefetch}
            />
          ))}
        </div>
      </div>
      <Footer links={footerLinks} />
    </>
  );
}
