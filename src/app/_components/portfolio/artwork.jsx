import ProjectMedia from "@/app/_components/project-media";
import styles from "./portfolio.module.css";
const year = (date) => date?.slice(0, 4);

export default function Artwork({ project, expanded = false, locked = false }) {
  return (
    <>
      <div data-protected-media className={`${styles.hero} tile-image`}>
        <ProjectMedia
          key={project.heroImage.url}
          src={project.heroImage.url}
          contentType={project.heroImage.contentType}
          controls={false}
          width={project.heroImage.width}
          height={project.heroImage.height}
          alt={project.heroImage.description || `${project.name} project`}
          sizes={
            expanded
              ? "(min-width: 1024px) 22vw, 100vw"
              : "(min-width: 1280px) 14vw, (min-width: 768px) 24vw, 50vw"
          }
          priority={expanded}
          draggable={false}
        />
        {locked && (
          <span className={styles.tileLock} aria-label="Password protected">
            <picture>
              <source
                media="(max-width: 959px)"
                srcSet="/design-preview/lock-mobile.svg"
              />
              <img src="/design-preview/lock.svg" alt="" />
            </picture>
          </span>
        )}
      </div>
      <div className={`${styles.tileText} tile-copy`}>
        {expanded ? (
          <h1 className="tile-title" tabIndex={-1} data-preview-title>
            {project.name}
          </h1>
        ) : (
          <h2 className="tile-title">{project.name}</h2>
        )}
        <p className={`${styles.company} tile-company`}>
          {project.company || `${project.client} | ${year(project.date)}`}
        </p>
        <p className={`${styles.tags} tile-tags`}>{project.tags}</p>
      </div>
    </>
  );
}
