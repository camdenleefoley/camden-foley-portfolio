"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import styles from "./portfolio.module.css";
export default function UnlockDialog({
  project,
  onClose,
  onUnlocked,
  reduced,
}) {
  const dialog = useRef(null),
    input = useRef(null),
    [password, setPassword] = useState(""),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const previous = document.activeElement;
    input.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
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
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus?.({ preventScroll: true });
    };
  }, [onClose]);
  async function submit(event) {
    event.preventDefault();
    if (pending || !password) return;
    setPending(true);
    setError("");
    try {
      const r = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, projectSlug: project.slug }),
      });
      if (!r.ok) {
        setError(
          r.status === 401
            ? "Incorrect password. Please try again."
            : "Unable to unlock right now. Please try again.",
        );
        return;
      }
      const a = await fetch("/api/portfolio/access", { cache: "no-store" });
      if (!a.ok) throw Error("Access unavailable");
      onUnlocked(await a.json());
    } catch {
      setError("Unable to unlock right now. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <motion.div
      className={styles.unlockBackdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.3 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={"Unlock " + project.name}
        className={styles.unlockDialog}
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
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            placeholder="Enter Password"
            aria-invalid={!!error}
            aria-describedby={error ? "unlock-error" : undefined}
          />
          <button
            type="submit"
            disabled={pending || !password}
            aria-label={pending ? "Unlocking" : "Unlock project"}
            data-filled={!!password}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- Exact existing Figma submit vector. */}
            <img src="/design-preview/unlock-submit.svg" alt="" />
          </button>
        </form>
        {error && (
          <p id="unlock-error" role="alert" className={styles.unlockError}>
            {error}
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}
