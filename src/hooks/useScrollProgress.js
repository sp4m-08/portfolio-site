import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * useScrollProgress — returns a ref to attach to the progress bar element.
 * GSAP ScrollTrigger scrubs the bar's scaleX from 0 to 1 across the page.
 */
export function useScrollProgress() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.set(el, { scaleX: 0, transformOrigin: "0% 50%" });

    const st = gsap.to(el, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.3,
      },
    });

    return () => st.scrollTrigger && st.scrollTrigger.kill();
  }, []);

  return ref;
}

export default useScrollProgress;
