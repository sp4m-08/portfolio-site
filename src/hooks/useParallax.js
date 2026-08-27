import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * useParallax
 * Applies a parallax translateY to the element as it scrolls through the
 * viewport. `speed` is a multiplier (e.g. 0.2 = drifts 20% of scroll distance).
 */
export function useParallax(speed = 0.2) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const st = gsap.to(el, {
      yPercent: -speed * 100,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });

    return () => st.scrollTrigger && st.scrollTrigger.kill();
  }, [speed]);

  return ref;
}

export default useParallax;
