import React, { useRef, useEffect } from "react";
import gsap from "gsap";

/**
 * InteractiveTitle
 * Kinetic 3D typography with:
 * - Magnetic 3D tilt & individual letter elevation on mouse hover
 * - Bioluminescent gradient shimmer sweep
 * - Screen-reader friendly aria-label
 */
export default function InteractiveTitle({ text, className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = container.querySelectorAll(".kinetic-letter");

    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      letters.forEach((letter) => {
        const lRect = letter.getBoundingClientRect();
        const lCenterX = lRect.left + lRect.width / 2 - rect.left;
        const lCenterY = lRect.top + lRect.height / 2 - rect.top;

        const dist = Math.hypot(mouseX - lCenterX, mouseY - lCenterY);
        const maxDist = 180;

        if (dist < maxDist) {
          const factor = (1 - dist / maxDist);
          const pullX = ((mouseX - lCenterX) / maxDist) * 14 * factor;
          const pullY = ((mouseY - lCenterY) / maxDist) * 14 * factor;
          const rotateZ = (mouseX - lCenterX) * 0.08 * factor;

          gsap.to(letter, {
            x: pullX,
            y: pullY - factor * 8,
            z: factor * 25,
            rotateZ: rotateZ,
            rotateX: -pullY * 1.2,
            rotateY: pullX * 1.2,
            color: factor > 0.4 ? "#c6f432" : "#efede8",
            duration: 0.3,
            ease: "power2.out",
          });
        } else {
          gsap.to(letter, {
            x: 0,
            y: 0,
            z: 0,
            rotateZ: 0,
            rotateX: 0,
            rotateY: 0,
            color: "#efede8",
            duration: 0.6,
            ease: "elastic.out(1, 0.4)",
          });
        }
      });
    };

    const onMouseLeave = () => {
      letters.forEach((letter) => {
        gsap.to(letter, {
          x: 0,
          y: 0,
          z: 0,
          rotateZ: 0,
          rotateX: 0,
          rotateY: 0,
          color: "#efede8",
          duration: 0.8,
          ease: "elastic.out(1, 0.3)",
        });
      });
    };

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", onMouseLeave);

    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  const words = text.split(" ");

  return (
    <span
      ref={containerRef}
      className={`interactive-title-wrap inline-block cursor-default select-none ${className}`}
      style={{ perspective: "1000px", transformStyle: "preserve-3d" }}
      aria-label={text}
    >
      {words.map((word, wordIdx) => (
        <span
          key={wordIdx}
          className="inline-block whitespace-nowrap"
          style={{ transformStyle: "preserve-3d" }}
        >
          {word.split("").map((char, charIdx) => (
            <span
              key={charIdx}
              className="kinetic-letter inline-block transition-colors will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                display: "inline-block",
              }}
            >
              {char}
            </span>
          ))}
          {wordIdx < words.length - 1 && (
            <span className="inline-block">&nbsp;</span>
          )}
        </span>
      ))}
    </span>
  );
}
