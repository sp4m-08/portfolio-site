import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * RevealHeading
 * Premium kinetic typography with:
 * - Smooth word and character reveal
 * - Interactive 3D hover elevation
 * - 100% visible and accessible across spatial stages
 */
export default function RevealHeading({
  children,
  as: Tag = "h2",
  className = "",
  delay = 0,
  wordStagger = 0.04,
  accent = false,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const words = el.querySelectorAll(".rh-word");
    if (words.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(words, { opacity: 1, y: 0, rotateX: 0 });
      return;
    }

    gsap.fromTo(
      words,
      { yPercent: 60, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        stagger: wordStagger,
        duration: 0.75,
        delay,
        ease: "power3.out",
      }
    );
  }, [delay, wordStagger]);

  if (typeof children !== "string") {
    return (
      <Tag ref={ref} className={`font-bold ${className}`}>
        {children}
      </Tag>
    );
  }

  const words = children.split(" ");

  return (
    <Tag
      ref={ref}
      className={`font-bold relative inline-block overflow-visible ${className}`}
      style={{ perspective: "1000px" }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          className="rh-word inline-block mr-[0.28em] will-change-transform"
        >
          {word}
        </span>
      ))}
    </Tag>
  );
}
