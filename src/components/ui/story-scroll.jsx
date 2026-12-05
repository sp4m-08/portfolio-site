"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

export function FlowSection({
  className,
  innerClassName,
  style = {},
  bare = false,
  children,
  "aria-label": ariaLabel,
}) {
  return (
    <div
      data-flow-section
      aria-label={ariaLabel}
      className={cx("relative w-full overflow-x-clip", className)}
    >
      <div
        data-flow-inner
        className={cx(
          "flow-art-container relative w-full",
          !bare &&
            "flex min-h-screen flex-col justify-between gap-6 px-[4vw] pt-[clamp(2rem,8vw,4vw)] pb-[4vw]",
          innerClassName
        )}
        style={{ transformOrigin: "0px 100vh", ...style }}
      >
        {children}
      </div>
    </div>
  );
}

export default function FlowArt({
  children,
  as = "div",
  rotation = 24,
  className,
  "aria-label": ariaLabel = "Story scroll",
}) {
  const containerRef = useRef(null);
  const count = React.Children.count(children);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      if (!containerRef.current || reducedMotion) return;

      const sections = Array.from(
        containerRef.current.querySelectorAll("[data-flow-section]")
      );
      if (sections.length === 0) return;

      const triggers = [];
      const tiltDeg =
        typeof window !== "undefined" && window.innerWidth < 768
          ? Math.min(rotation, 14)
          : rotation;

      sections.forEach((section, i) => {
        gsap.set(section, { zIndex: i + 1 });

        const inner = section.querySelector(".flow-art-container");
        if (!inner) return;

        if (i > 0) {
          const getPivot = () =>
            `0px ${Math.min(
              inner.offsetHeight || window.innerHeight,
              window.innerHeight
            )}px`;

          gsap.set(inner, {
            rotation: tiltDeg,
            transformOrigin: getPivot(),
          });

          const tween = gsap.to(inner, {
            rotation: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "top 25%",
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: () => {
                gsap.set(inner, { transformOrigin: getPivot() });
              },
              onUpdate: (self) => {
                // Remove CSS transform once settled so inner position:sticky runways work natively
                if (self.progress >= 0.999) {
                  gsap.set(inner, { clearProps: "transform" });
                }
              },
              onLeave: () => {
                gsap.set(inner, { clearProps: "transform" });
              },
            },
          });
          if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
        }

        if (i < sections.length - 1) {
          triggers.push(
            ScrollTrigger.create({
              trigger: section,
              start: "bottom bottom",
              end: "bottom top",
              pin: true,
              pinSpacing: false,
              invalidateOnRefresh: true,
            })
          );
        }
      });

      let refreshId = 0;
      const scheduleRefresh = () => {
        if (refreshId) cancelAnimationFrame(refreshId);
        refreshId = requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          refreshId = 0;
        });
      };

      const ro = new ResizeObserver(scheduleRefresh);
      sections.forEach((sec) => ro.observe(sec));
      scheduleRefresh();

      return () => {
        ro.disconnect();
        if (refreshId) cancelAnimationFrame(refreshId);
        triggers.forEach((t) => t.kill());
      };
    },
    { scope: containerRef, dependencies: [count, reducedMotion, rotation] }
  );

  const Tag = as;

  return (
    <Tag
      ref={containerRef}
      aria-label={ariaLabel}
      className={cx("relative w-full overflow-x-clip", className)}
    >
      {children}
    </Tag>
  );
}
