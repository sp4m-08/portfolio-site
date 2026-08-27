import { useEffect, useRef } from "react";
import { animate } from "animejs";

/**
 * useScrollReveal — generic IntersectionObserver + Anime.js wrapper.
 * Runs `animationFactory(el)` once when `ref.current` scrolls into view.
 */
export function useScrollReveal(animationFactory, options = { threshold: 0.3 }) {
  const ref = useRef(null);
  const factoryRef = useRef(animationFactory);

  useEffect(() => {
    factoryRef.current = animationFactory;
  }, [animationFactory]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.querySelectorAll("[data-reveal]").forEach((n) => {
        n.style.opacity = "1";
        n.style.transform = "none";
        n.style.clipPath = "none";
      });
      return;
    }

    let done = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !done) {
          done = true;
          factoryRef.current(el);
          observer.unobserve(el);
        }
      },
      options
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}

/**
 * useStaggerReveal — fades + translates up every `[data-reveal]` descendant,
 * staggered by each element's `data-reveal-delay` attribute.
 */
export function useStaggerReveal(
  options = { threshold: 0.15, distance: 26, duration: 850 }
) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(node.querySelectorAll("[data-reveal]"));
    if (reduced) {
      items.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.revealDelay || 0);
          animate(el, {
            opacity: [0, 1],
            translateY: [options.distance, 0],
            duration: options.duration,
            delay,
            ease: "out(3)",
          });
          io.unobserve(el);
        });
      },
      { threshold: options.threshold, rootMargin: "0px 0px -8% 0px" }
    );

    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}

export default useScrollReveal;

