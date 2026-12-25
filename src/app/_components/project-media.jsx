import Image from "next/image";

const isVideo = (contentType, src) =>
  Boolean(
    contentType?.startsWith("video/") ||
    /\.(mp4|webm|mov)(?:$|[?#])/i.test(src || ""),
  );

// Renders a project section image, or a native <video> in its place when the
// Contentful asset's content type is a video (e.g. mp4). `controls` toggles
// between an interactive player (main slides) and a silent, looping preview
// (grid thumbnails, where native controls would conflict with tap-to-expand).
export default function ProjectMedia({
  src,
  contentType,
  width,
  height,
  alt,
  style,
  className,
  priority,
  sizes,
  fill = false,
  controls = true,
}) {
  if (isVideo(contentType, src)) {
    return (
      <video
        src={src}
        width={width}
        height={height}
        style={
          fill
            ? {
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                ...style,
              }
            : style
        }
        className={className}
        controls={controls}
        autoPlay={!controls}
        muted={!controls}
        loop={!controls}
        playsInline
        preload="metadata"
        controlsList="nodownload"
        disablePictureInPicture={!controls}
        aria-label={alt || undefined}
      />
    );
  }

  return (
    <Image
      src={src}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      fill={fill}
      alt={alt || ""}
      style={style}
      className={className}
      priority={priority}
      sizes={sizes}
      draggable={false}
    />
  );
}
