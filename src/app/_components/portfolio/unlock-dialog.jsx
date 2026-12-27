"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import styles from "./portfolio.module.css";
const STATE_DURATION = 1.2501229;
const icons = {
  unfilled: "submit",
  filled: "filled",
  denied: "denied",
  accepted: "accepted",
};
export default function UnlockDialog({
  project,
  onClose,
  onUnlocked,
  reduced,
}) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);
  const dialog = useRef(null),
    input = useRef(null),
    settle = useRef(null),
    mounted = useRef(true),
    inFlight = useRef(false);
  const [password, setPassword] = useState(""),
    [pending, setPending] = useState(false),
    [state, setState] = useState("unfilled"),
    [message, setMessage] = useState("");
  useEffect(() => {
    mounted.current = true;
    const previous = document.activeElement;
    // Focus the dialog first on touch: opening it must not summon the keyboard or zoom.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      input.current?.focus({ preventScroll: true });
    else dialog.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      }
      if (e.key === "Tab") {
        const controls = [
            ...dialog.current.querySelectorAll("input,button"),
          ].filter((e) => !e.disabled),
          first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            document.activeElement === dialog.current)
        ) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      mounted.current = false;
      clearTimeout(settle.current);
      document.removeEventListener("keydown", key);
      previous?.focus?.({ preventScroll: true });
    };
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (inFlight.current || pending || !password || state === "accepted")
      return;
    if (state === "denied") {
      setState("filled");
      setMessage("");
      input.current?.focus({ preventScroll: true });
      input.current?.select();
      return;
    }
    inFlight.current = true;
    setPending(true);
    setMessage("");
    try {
      const r = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, projectSlug: project.slug }),
      });
      if (!mounted.current) return;
      if (!r.ok) {
        setState("denied");
        setMessage(
          r.status === 401
            ? "Incorrect password. Try again."
            : "Unable to unlock right now. Try again.",
        );
        return;
      }
      const access = await fetch("/api/portfolio/access", {
        cache: "no-store",
      });
      if (!access.ok) throw Error("Access unavailable");
      const next = await access.json();
      if (!mounted.current) return;
      setState("accepted");
      setMessage("Project unlocked.");
      input.current?.blur();
      settle.current = setTimeout(
        () => {
          if (mounted.current) onUnlocked(next);
        },
        reduced ? 0 : STATE_DURATION * 1000 + 450,
      );
    } catch {
      if (mounted.current) {
        setState("denied");
        setMessage("Unable to unlock right now. Try again.");
      }
    } finally {
      inFlight.current = false;
      if (mounted.current) setPending(false);
    }
  }
  const icon =
    state === "unfilled"
      ? "unfilled"
      : state === "denied"
        ? "denied"
        : state === "accepted"
          ? "accepted"
          : "filled";
  return (
    <motion.div
      className={styles.unlockBackdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.3 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={"Unlock " + project.name}
        className={styles.unlockDialog}
        data-state={state}
        initial={reduced ? false : { y: 40 }}
        animate={{ y: 0 }}
        transition={{ duration: reduced ? 0 : 0.4 }}
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={submit} aria-busy={pending}>
          <label className={styles.srOnly} htmlFor="portfolio-password">
            Password
          </label>
          <input
            ref={input}
            id="portfolio-password"
            type="password"
            autoComplete="current-password"
            value={password}
            readOnly={state === "accepted"}
            onChange={(e) => {
              if (pending || state === "accepted") return;
              setPassword(e.target.value);
              setState(e.target.value ? "filled" : "unfilled");
              setMessage("");
            }}
            placeholder="Enter Password"
            aria-invalid={state === "denied"}
            aria-describedby={message ? "unlock-status" : undefined}
          />
          <button
            type="submit"
            disabled={pending || !password || state === "accepted"}
            aria-label={
              pending
                ? "Unlocking"
                : state === "denied"
                  ? "Try password again"
                  : state === "accepted"
                    ? "Project unlocked"
                    : "Unlock project"
            }
          >
            {Object.entries(icons).map(([name, file]) => (
              <motion.img
                key={name}
                src={"/design-preview/unlock-" + file + ".svg"}
                alt=""
                initial={false}
                animate={{ opacity: name === icon ? 1 : 0 }}
                transition={{
                  duration: reduced ? 0 : STATE_DURATION,
                  ease: "easeInOut",
                }}
              />
            ))}
          </button>
        </form>
        <p
          id="unlock-status"
          role="status"
          aria-live="polite"
          className={styles.srOnly}
        >
          {message}
        </p>
      </motion.div>
    </motion.div>
  );
}
