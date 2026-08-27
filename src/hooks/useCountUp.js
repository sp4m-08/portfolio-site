import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";

/**
 * useCountUp — animates a number from 0 to `target` when `ref` scrolls into view.
 */
export function useCountUp(target, options = {}) {
  const { duration = 1200, suffix = "" } = options;
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(id);
    }

    const obj = { value: 0 };
    let done = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !done) {
          done = true;
          animate(obj, {
            value: target,
            round: 1,
            duration,
            ease: "outExpo",
            update: () => setDisplay(Math.round(obj.value)),
          });
          io.unobserve(el);
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return { ref, display: `${display}${suffix}` };
}

export default useCountUp;

