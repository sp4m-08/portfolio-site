import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { profile } from "../data/content";

/**
 * Preloader
 * Cinematic intro: counts 0 → 100, reveals the name letter-by-letter, then
 * the panels wipe upward to unveil the site. Calls `onComplete` when done.
 */
export default function Preloader({ onComplete }) {
  const rootRef = useRef(null);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete?.();
      return;
    }

    const counter = { value: 0 };
    const tween = gsap.to(counter, {
      value: 100,
      duration: 1.8,
      ease: "power2.inOut",
      onUpdate: () => setCount(Math.round(counter.value)),
    });

    // Name reveal
    const nameEl = rootRef.current?.querySelector(".preloader-name");
    if (nameEl) {
      gsap.fromTo(
        nameEl.querySelectorAll(".pl-letter"),
        { yPercent: 120, opacity: 0, rotateX: -90 },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          stagger: 0.04,
          duration: 0.8,
          ease: "power4.out",
          delay: 0.5,
        },
      );
    }

    const timer = setTimeout(() => {
      // Wipe panels upward
      const panels = rootRef.current?.querySelectorAll(".preloader-panel");
      gsap.to(panels, {
        yPercent: -100,
        stagger: 0.08,
        duration: 0.9,
        ease: "power4.inOut",
        onComplete: () => {
          setDone(true);
          onComplete?.();
        },
      });
      gsap.to(".preloader-content", {
        opacity: 0,
        y: -30,
        duration: 0.5,
        ease: "power2.in",
      });
    }, 2100);

    return () => {
      tween.kill();
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (done) return null;

  const name = profile.name.split("");

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div className="preloader-content">
        <div className="preloader-name">
          {name.map((ch, i) => (
            <span key={i} className="pl-letter">
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </div>
        <div className="preloader-count">
          <span className="font-mono text-2xl text-lime sm:text-3xl">
            {count}
          </span>
          <span className="font-mono text-sm text-graphite">%</span>
        </div>
        <div className="preloader-line">
          <div
            className="preloader-line-fill"
            style={{ transform: `scaleX(${count / 100})` }}
          />
        </div>
      </div>
      <div className="preloader-panel preloader-panel--1" />
      <div className="preloader-panel preloader-panel--2" />
      <div className="preloader-panel preloader-panel--3" />
    </div>
  );
}
