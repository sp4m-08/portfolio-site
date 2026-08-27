import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

/**
 * useClipReveal — clip-path word-by-word reveal for a heading.
 * Splits `text` into word spans; animates each span's clipPath from
 * `inset(0 100% 0 0)` to `inset(0 0 0 0)` with a stagger.
 * Also triggers a fade/translate on `[data-reveal]` children.
 */
export function useClipReveal(text, options = {}) {
  const { delay = 0, staggerMs = 60, duration = 900 } = options;
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.querySelectorAll(".clip-word").forEach((n) => {
        n.style.clipPath = "none";
        n.style.opacity = "1";
        n.style.transform = "none";
      });
      el.querySelectorAll("[data-reveal]").forEach((n) => {
        n.style.opacity = "1";
        n.style.transform = "none";
      });
      return;
    }

    const words = el.querySelectorAll(".clip-word");
    if (words.length > 0) {
      animate(words, {
        clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"],
        delay: stagger(staggerMs),
        duration,
        ease: "outExpo",
        // The delay param here is the initial offset; stagger handles per-word
      });
    }

    const revealables = el.querySelectorAll("[data-reveal]");
    if (revealables.length > 0) {
      animate(revealables, {
        opacity: [0, 1],
        translateY: [16, 0],
        delay: delay + words.length * staggerMs + 200,
        duration: 700,
        ease: "out(3)",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return ref;
}

export default useClipReveal;

