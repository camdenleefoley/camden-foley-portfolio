"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
const PlaybackContext = createContext({
  blocked: false,
  modalOpen: false,
  revision: 0,
});

// One boundary observes page/gallery motion and visibility state; still images
// have no observers or playback hooks. Hidden views must not keep decoding GIFs.
export function MediaPlaybackBoundary({ moving, children }) {
  const root = useRef(null),
    [state, setState] = useState({
      blocked: true,
      modalOpen: false,
      revision: 0,
    });
  useEffect(() => {
    const element = root.current;
    const update = () =>
      setState((previous) => ({
        blocked: Boolean(
          document.hidden ||
          element.querySelector("[data-entering], [data-media-moving]"),
        ),
        modalOpen: Boolean(element.querySelector('[role="dialog"]')),
        revision: previous.revision + 1,
      }));
    const observer = new MutationObserver(update);
    observer.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "data-entering",
        "data-media-moving",
        "data-active",
        "aria-hidden",
        "inert",
        "class",
      ],
    });
    const visibility = () => update();
    document.addEventListener("visibilitychange", visibility);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const value = useMemo(
    () => ({
      blocked: moving || state.blocked,
      modalOpen: state.modalOpen,
      revision: state.revision,
    }),
    [moving, state],
  );
  return (
    <PlaybackContext.Provider value={value}>
      <div ref={root} style={{ display: "contents" }}>
        {children}
      </div>
    </PlaybackContext.Provider>
  );
}
export function useMediaPlayback(ref) {
  const policy = useContext(PlaybackContext);
  const [intersects, setIntersects] = useState(false);
  const [exposed, setExposed] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIntersects(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  useEffect(() => {
    const check = () => {
      const node = ref.current;
      setExposed(
        Boolean(node) &&
          !document.hidden &&
          !node.closest(
            '[data-active="false"], [inert], [aria-hidden="true"]',
          ) &&
          (!policy.modalOpen || Boolean(node.closest('[role="dialog"]'))),
      );
    };
    const frame = requestAnimationFrame(check);
    document.addEventListener("visibilitychange", check);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", check);
    };
  }, [ref, policy.revision, policy.modalOpen]);
  return intersects && exposed && !policy.blocked;
}
