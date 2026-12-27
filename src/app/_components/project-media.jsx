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
// Derived browser posters are reused across responsive copies of the same asset.
// Keep this bounded: no uploaded asset or Contentful record is created.
const videoPosters = new Map();
function ManagedVideo({
  src,
  contentType,
  controls = true,
  animate = true,
  fill = false,
  style,
  ...props
}) {
  const element = useRef(null),
    visible = useMediaPlayback(element),
    allowed = visible && animate,
    resume = useRef(false),
    [ready, setReady] = useState(false),
    [hovered, setHovered] = useState(false),
    [preferences, setPreferences] = useState({ hover: false, reduced: false }),
    [poster, setPoster] = useState(() => videoPosters.get(src)),
    [playing, setPlaying] = useState(false),
    [manualPlayback, setManualPlayback] = useState(false);

  useEffect(() => {
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)"),
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setPreferences({ hover: hover.matches, reduced: reduced.matches });
    update();
    hover.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      hover.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const video = element.current;
    const target = video.closest("[data-project-slug]") || video;
    const enter = () => setHovered(true),
      leave = () => setHovered(false);
    target.addEventListener("pointerenter", enter);
    target.addEventListener("pointerleave", leave);
    target.addEventListener("focusin", enter);
    target.addEventListener("focusout", leave);
    return () => {
      target.removeEventListener("pointerenter", enter);
      target.removeEventListener("pointerleave", leave);
      target.removeEventListener("focusin", enter);
      target.removeEventListener("focusout", leave);
    };
  }, []);

  const capturePoster = (video) => {
    if (!poster && video.readyState >= 2 && video.videoWidth) {
      try {
        const canvas = document.createElement("canvas"),
          scale = Math.min(1, 1280 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas
          .getContext("2d")
          .drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = canvas.toDataURL("image/jpeg", 0.85);
        if (videoPosters.size >= 24)
          videoPosters.delete(videoPosters.keys().next().value);
        videoPosters.set(src, image);
        setPoster(image);
      } catch {
        // Native paused first-frame rendering also works if canvas export is unavailable.
      }
    }
    setReady(true);
  };

  useEffect(() => {
    const video = element.current;
    if (!video) return;
    const shouldPlay =
      allowed &&
      ready &&
      (controls
        ? resume.current || !video.paused
        : !preferences.reduced && (!preferences.hover || hovered));
    if (shouldPlay) {
      const timer = setTimeout(() => {
        video.play().catch(() => setManualPlayback(true));
        resume.current = false;
      }, 120);
      return () => clearTimeout(timer);
    }
    if (controls) resume.current = !video.paused || resume.current;
    video.pause();
    if (!controls && ready && video.currentTime > 0.01)
      video.currentTime = 0.001;
  }, [allowed, ready, controls, hovered, preferences]);

  return (
    <video
      {...props}
      ref={element}
      src={src.includes("#") ? src : src + "#t=0.001"}
      poster={poster}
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
      controls={controls || manualPlayback}
      muted={!controls}
      loop={!controls}
      playsInline
      preload={visible ? "metadata" : "none"}
      controlsList="nodownload"
      disablePictureInPicture={!controls}
      onLoadedData={(event) => capturePoster(event.currentTarget)}
      onPlay={(event) => {
        if (!allowed) event.currentTarget.pause();
        else setPlaying(true);
      }}
      onPause={() => setPlaying(false)}
      data-animated-media="video"
      data-media-playing={playing && allowed}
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
        key={src}
        src={src}
        animate={animate}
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
