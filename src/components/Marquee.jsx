import { useEffect, useRef } from "react";
import gsap from "gsap";
import { TechIcon } from "./TechIcons";

function MarqueeItem({ item }) {
  return (
    <div
      className="marquee-badge group inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-bone/10 bg-bone/[0.03] backdrop-blur-md transition-all duration-300 hover:border-lime/50 hover:bg-lime/[0.06] hover:shadow-[0_0_20px_rgba(198,244,50,0.15)] cursor-default select-none"
      style={{ "--tone": item.tone || "#c6f432" }}
    >
      <span className="flex h-6 w-6 items-center justify-center transition-transform duration-300 group-hover:scale-110">
        <TechIcon name={item.name} size={20} />
      </span>
      <span className="font-mono text-xs sm:text-sm font-medium tracking-wide text-bone/90 transition-colors group-hover:text-bone">
        {item.name}
      </span>
      {item.category && (
        <span className="hidden sm:inline-block font-mono text-[0.65rem] uppercase tracking-widest text-graphite/70 group-hover:text-lime/80 transition-colors">
          &bull; {item.category}
        </span>
      )}
    </div>
  );
}

/**
 * Marquee — infinite horizontal scroll strip with real tech logos.
 * Features:
 *  - Seamless infinite loop
 *  - Left/right edge gradient masks
 *  - Pause on hover for easy inspection
 *  - High-fidelity vector SVG brand logos
 */
export default function Marquee({
  items = [],
  direction = "left",
  speed = 35,
  className = "",
}) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fromX = direction === "left" ? "0%" : "-50%";
    const toX = direction === "left" ? "-50%" : "0%";

    gsap.set(track, { x: fromX });

    const tween = gsap.to(track, {
      x: toX,
      duration: speed,
      ease: "none",
      repeat: -1,
    });
    tweenRef.current = tween;

    const onEnter = () => tween.timeScale(0.3);
    const onLeave = () => tween.timeScale(1);

    track.addEventListener("mouseenter", onEnter);
    track.addEventListener("mouseleave", onLeave);

    return () => {
      track.removeEventListener("mouseenter", onEnter);
      track.removeEventListener("mouseleave", onLeave);
      tween.kill();
    };
  }, [direction, speed]);

  return (
    <div
      className={`marquee-container relative w-full overflow-hidden py-4 border-y border-graphite/20 bg-ink/40 ${className}`}
      role="region"
      aria-label="Technologies and tools"
    >
      {/* Edge gradient fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-ink to-transparent" />

      {/* Infinite moving track */}
      <div
        ref={trackRef}
        className="marquee-track flex w-max items-center gap-4 sm:gap-6 will-change-transform"
      >
        {/* Set 1 */}
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          {items.map((item, idx) => (
            <MarqueeItem key={`set1-${item.name}-${idx}`} item={item} />
          ))}
        </div>

        {/* Set 2 (Duplicate for seamless loop) */}
        <div
          className="flex items-center gap-4 sm:gap-6 shrink-0"
          aria-hidden="true"
        >
          {items.map((item, idx) => (
            <MarqueeItem key={`set2-${item.name}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
