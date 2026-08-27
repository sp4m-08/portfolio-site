import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * useGsapReveal
 * Smooth staggered reveal for elements matching `selector` inside the ref.
 * Works seamlessly in both fixed spatial viewports and standard scrolling.
 */
export function useGsapReveal(config = {}, externalRef) {
  const {
    selector = "[data-gsap-reveal]",
    style = "fade",
    stagger = 0.08,
    duration = 0.75,
    distance = 30,
    ease = "power3.out",
  } = config;

  const ref = useRef(null);

  useEffect(() => {
    const el = (externalRef || ref).current;
    if (!el) return;

    const targets = el.querySelectorAll(selector);
    if (targets.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(targets, { clearProps: "all", opacity: 1, transform: "none" });
      return;
    }

    // Immediate gentle stagger animation
    gsap.fromTo(
      targets,
      {
        opacity: 0,
        y: distance,
        scale: style === "scale" ? 0.96 : 1,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration,
        stagger,
        ease,
        clearProps: "transform",
      }
    );
  }, [selector, style, stagger, duration, distance, ease, externalRef]);

  return ref;
}

export default useGsapReveal;
