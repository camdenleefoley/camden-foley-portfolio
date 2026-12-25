"use client";

import { useRef, useState } from "react";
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
        <div className={styles.infoHeading}>
          <h1 tabIndex={-1} data-support-title>
            {info.headline}
          </h1>
          <p>{info.subHeadline.replace(/\.\s*/g, " • ").replace(/ • $/, "")}</p>
        </div>
        <div className={styles.portrait} data-protected-media>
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
        <div className={styles.infoBody}>
          {body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <p className={styles.infoHighlights}>
          {Array.from({ length: Math.ceil(info.tags.length / 2) }, (_, i) => (
            <span key={i}>{info.tags.slice(i * 2, i * 2 + 2).join(" ")}</span>
          ))}
        </p>
      </div>
      <Footer links={footerLinks} />
    </>
  );
}

function Card({ project, onProject }) {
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
      onClick={(event) => onProject(project, true, event.currentTarget)}
      aria-label={"Open " + project.name + " design preview"}
    >
      {artwork}
    </button>
  );
}

export function CollectionsPage({ projects, footerLinks, onProject, reduced }) {
  const [full, setFull] = useState(false);
  const portfolio = useRef(null);
  const selected = [
    "Future Refrigeration",
    "Gateway Routers",
    "Seiren Microphones",
    "Immersive Spaces",
  ]
    .map((name) => projects.find((project) => project.name === name))
    .filter(Boolean);
  return (
    <>
      <div className={styles.collectionLayout}>
        <div className={styles.collectionIntro}>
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
            Hello Amazon folks!
          </h1>
          <p>
            I’ve selected four projects as a starting point for our
            conversation.
          </p>
        </div>
        <div className={styles.selectedProjects}>
          {selected.map((project) => (
            <Card
              key={project.sys.id}
              project={project}
              onProject={onProject}
            />
          ))}
        </div>
        <div className={styles.collectionClosing}>
          <div>
            <h2>Thanks for taking a look!</h2>
            <p>
              Check out my full portfolio for even more work. I look forward
              sharing my experience in our next conversation.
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
                    scroller.getBoundingClientRect().top;
                  scroller.scrollTo({
                    top,
                    behavior: reduced ? "instant" : "smooth",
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
