import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Orbit, Compass, Radio, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/**
 * CircularIrisPortal
 * Cinematic Circular Iris Peeler & Horizon Expansion.
 * Pins the viewport and expands a circular mask from center to 150% full-screen reveal.
 */
export default function CircularIrisPortal({ children, targetSector = "02 // EXPERIENCE" }) {
  const containerRef = useRef(null);
  const portalRef = useRef(null);
  const ringRef = useRef(null);
  const hudTextRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const portal = portalRef.current;
    const ring = ringRef.current;
    const hudText = hudTextRef.current;
    if (!container || !portal) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      portal.style.clipPath = "none";
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "+=120%",
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
        },
      });

      // Expand Circular Clip-Path Mask from 60px circle to 150% full-screen reveal
      tl.fromTo(
        portal,
        {
          clipPath: "circle(70px at 50% 50%)",
        },
        {
          clipPath: "circle(150% at 50% 50%)",
          ease: "power2.inOut",
        }
      );

      // Expand & Rotate Glowing Aperture Ring
      if (ring) {
        tl.fromTo(
          ring,
          {
            scale: 1,
            opacity: 1,
            rotation: 0,
          },
          {
            scale: 12,
            opacity: 0,
            rotation: 180,
            ease: "power2.in",
          },
          0
        );
      }

      // Fade out center HUD text prompt as the portal opens
      if (hudText) {
        tl.fromTo(
          hudText,
          {
            opacity: 1,
            scale: 1,
          },
          {
            opacity: 0,
            scale: 1.4,
            ease: "power1.out",
          },
          0
        );
      }
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden bg-ink">
      {/* Background Underlay View (Aperture Portal Center) */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0">
        {/* Glowing Neon Iris Ring */}
        <div
          ref={ringRef}
          className="relative flex items-center justify-center h-36 w-36 rounded-full border-2 border-lime/80 bg-lime/[0.04] shadow-[0_0_50px_rgba(198,244,50,0.6)]"
        >
          {/* Dashed outer orbit */}
          <div className="absolute inset-[-12px] rounded-full border border-dashed border-cyan-400/60 animate-spin" style={{ animationDuration: "14s" }} />
          <Radio size={28} className="text-lime animate-pulse" />
        </div>

        {/* Center HUD Telemetry Text */}
        <div ref={hudTextRef} className="mt-8 text-center font-mono">
          <span className="text-[0.72rem] tracking-widest text-lime uppercase font-bold block">
            PORTAL APERTURE ENGAGED
          </span>
          <span className="text-xs text-graphite block mt-1">
            SCROLL TO ENTER {targetSector}
          </span>
        </div>
      </div>

      {/* Foreground Revealing Content Masked by Circular Clip-Path */}
      <div
        ref={portalRef}
        className="relative z-10 w-full min-h-screen bg-ink"
        style={{ clipPath: "circle(70px at 50% 50%)" }}
      >
        {children}
      </div>
    </div>
  );
}
