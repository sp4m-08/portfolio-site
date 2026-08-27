import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * useTilt
 * 3D perspective tilt that follows the cursor. Returns a ref to attach to the
 * card element. `max` is the max tilt in degrees; `scale` applies a hover zoom.
 * Respects prefers-reduced-motion and coarse pointers.
 */
export function useTilt({ max = 8, scale = 1.02, glare = true } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * max * 2;
      const ry = (px - 0.5) * max * 2;

      gsap.to(el, {
        rotateX: rx,
        rotateY: ry,
        scale,
        transformPerspective: 800,
        duration: 0.5,
        ease: "power2.out",
      });

      if (glare) {
        const glareEl = el.querySelector("[data-glare]");
        if (glareEl) {
          gsap.to(glareEl, {
            background: `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.18), transparent 55%)`,
            duration: 0.4,
            overwrite: "auto",
          });
        }
      }
    };

    const handleLeave = () => {
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.7,
        ease: "elastic.out(1, 0.5)",
      });
      const glareEl = el.querySelector("[data-glare]");
      if (glareEl) {
        gsap.to(glareEl, {
          background: "radial-gradient(circle at 50% 50%, transparent, transparent)",
          duration: 0.4,
        });
      }
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [max, scale, glare]);

  return ref;
}

export default useTilt;
