import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";

/**
 * SectionCounter — `01 PROJECTS` pill with a border-draw reveal + digit flip.
 * The pill's clipPath reveals left→right; the number flips from previous.
 */
export default function SectionCounter({ number, label, previous }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(previous ?? number);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    let done = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !done) {
          done = true;
          animate(el, {
            clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"],
            duration: 500,
            ease: "outQuad",
          });
          // digit flip
          setTimeout(() => {
            setShown(number);
            setFlipped(true);
          }, 220);
          io.unobserve(el);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [number]);

  useEffect(() => {
    if (!flipped || !ref.current) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;
    animate(ref.current.querySelector(".counter-num"), {
      translateY: [8, 0],
      opacity: [0, 1],
      duration: 320,
      ease: "outQuad",
    });
  }, [flipped]);

  return (
    <span ref={ref} className="counter-pill">
      <span className="counter-dot" aria-hidden="true" />
      <span className="counter-num">{String(shown).padStart(2, "0")}</span>
      <span>{label}</span>
    </span>
  );
}
