"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaPlayback } from "./media-playback";
const isVideo = (type, src) =>
  Boolean(
    type?.startsWith("video/") || /\.(mp4|webm|mov)(?:$|[?#])/i.test(src || ""),
  );
const isGif = (type, src) =>
  type === "image/gif" || /\.gif(?:$|[?#])/i.test(src || "");
function gifPoster(src, width) {
  const url = new URL(src);
  if (url.hostname !== "images.ctfassets.net") return src;
  url.searchParams.set("fm", "jpg");
  url.searchParams.set("w", String(Math.min(width || 1280, 1280)));
  url.searchParams.set("q", "80");
  return url.toString();
}
function AnimatedImage({ src, contentType, animate = true, ...props }) {
  const element = useRef(null),
    allowed = useMediaPlayback(element) && animate,
    [ready, setReady] = useState(null);
  useEffect(() => {
    if (!allowed) return;
    let canceled = false,
      preload,
      idle;
    const timer = setTimeout(() => {
      const start = () => {
        preload = new window.Image();
        preload.decoding = "async";
        preload.onload = () => {
          if (!canceled) setReady(src);
        };
        preload.src = src;
      };
      if (window.requestIdleCallback)
        idle = window.requestIdleCallback(start, { timeout: 350 });
      else start();
    }, 120);
    return () => {
      canceled = true;
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
      if (preload) {
        preload.onload = null;
        preload.src = "";
      }
    };
  }, [allowed, src]);
  const playing = allowed && ready === src;
  return (
    <Image
      {...props}
      alt={props.alt || ""}
      ref={element}
      src={playing ? src : gifPoster(src, props.width)}
      unoptimized={playing}
      data-animated-media="gif"
      data-media-playing={playing}
      decoding="async"
    />
  );
}
function ManagedVideo({
  src,
  contentType,
  controls = true,
  fill = false,
  style,
  ...props
}) {
  const element = useRef(null),
    allowed = useMediaPlayback(element),
    resume = useRef(false);
  useEffect(() => {
    const video = element.current;
    if (!video) return;
    if (!allowed) {
      resume.current = !video.paused || resume.current;
      video.pause();
    } else if (!controls || resume.current) {
      video.play().catch(() => {});
      resume.current = false;
    }
  }, [allowed, controls]);
  return (
    <video
      {...props}
      ref={element}
      src={src}
      crossOrigin="anonymous"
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
      controls={controls}
      muted={!controls}
      loop={!controls}
      playsInline
      preload={allowed ? "metadata" : "none"}
      controlsList="nodownload"
      disablePictureInPicture={!controls}
      data-animated-media="video"
    />
  );
}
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
  animate = true,
}) {
  if (isVideo(contentType, src))
    return (
      <ManagedVideo
        src={src}
        contentType={contentType}
        width={width}
        height={height}
        style={style}
        className={className}
        controls={controls}
        fill={fill}
        aria-label={alt || undefined}
      />
    );
  const props = {
    width: fill ? undefined : width,
    height: fill ? undefined : height,
    fill,
    alt: alt || "",
    style,
    className,
    priority,
    sizes,
    draggable: false,
  };
  return isGif(contentType, src) ? (
    <AnimatedImage
      {...props}
      src={src}
      contentType={contentType}
      animate={animate}
    />
  ) : (
    <Image {...props} alt={alt || ""} src={src} />
  );
}
