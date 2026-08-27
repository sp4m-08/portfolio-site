import { useEffect, useRef } from "react";
import { animate } from "animejs";

/**
 * HairlineDivider — 1px rule that draws in (scaleX 0→1) on scroll-into-view.
 */
export default function HairlineDivider({ className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      el.style.transform = "scaleX(1)";
      return;
    }

    el.style.transform = "scaleX(0)";
    let done = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !done) {
          done = true;
          animate(el, {
            scaleX: [0, 1],
            duration: 600,
            ease: "inOutQuad",
          });
          io.unobserve(el);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`hairline ${className}`} aria-hidden="true" />
  );
}
