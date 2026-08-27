import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * useCustomCursor — powers the CustomCursor component.
 * Returns a ref to attach to the trailing ring. Tracks a fast dot directly
 * and eases a ring behind it. Adds a `.cursor-hover` state on interactive
 * elements and a `.cursor-down` while the mouse is pressed.
 */
export function useCustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let x = mouseX;
    let y = mouseY;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.to(dot, { x: mouseX, y: mouseY, duration: 0.1, ease: "power2.out" });
    };

    const onHover = (e) => {
      const interactive = e.target.closest(
        "a, button, [data-cursor], input, textarea"
      );
      ring.classList.toggle("cursor-hover", Boolean(interactive));
    };

    const onDown = () => ring.classList.add("cursor-down");
    const onUp = () => ring.classList.remove("cursor-down");

    // RAF loop to ease ring behind
    let raf;
    const loop = () => {
      x += (mouseX - x) * 0.16;
      y += (mouseY - y) * 0.16;
      gsap.to(ring, { x, y, duration: 0.05, ease: "none" });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    document.body.style.cursor = "none";
    document.querySelectorAll("a, button").forEach((n) => {
      n.style.cursor = "none";
    });

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onHover);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onHover);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.querySelectorAll("a, button").forEach((n) => {
        n.style.cursor = "";
      });
    };
  }, []);

  return { dotRef, ringRef };
}

export default useCustomCursor;
