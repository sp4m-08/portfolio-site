import { useRef } from "react";
import { animate } from "animejs";
import { ArrowUpRight } from "lucide-react";

/**
 * ArrowButton — 40×40 lime square with dark arrow.
 * Magnetic: translates up to ±8px toward cursor; arrow rotates 45° on hover.
 */
export default function ArrowButton({ href, label = "Open", ariaLabel }) {
  const ref = useRef(null);
  const arrowRef = useRef(null);
  const isMagnetic = window.matchMedia("(pointer: fine)").matches;

  const handleMove = (e) => {
    if (!isMagnetic) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const px = Math.max(-8, Math.min(8, dx * 0.15));
    const py = Math.max(-8, Math.min(8, dy * 0.15));
    animate(ref.current, {
      translateX: px,
      translateY: py,
      duration: 200,
      ease: "outQuad",
    });
  };

  const handleEnter = () => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;
    animate(arrowRef.current, { rotate: 45, duration: 300, ease: "outBack" });
  };

  const handleLeave = () => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;
    animate(arrowRef.current, { rotate: 0, duration: 300, ease: "outBack" });
    if (isMagnetic) {
      animate(ref.current, {
        translateX: 0,
        translateY: 0,
        duration: 600,
        ease: "outElastic(1, .6)",
      });
    }
  };

  const inner = (
    <>
      <ArrowUpRight
        ref={arrowRef}
        size={18}
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span className="sr-only">{ariaLabel || label}</span>
    </>
  );

  const cls = "arrow-btn";

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        className={cls}
        aria-label={ariaLabel || label}
        onMouseMove={handleMove}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      className={cls}
      aria-label={ariaLabel || label}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {inner}
    </button>
  );
}
