"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { attachSectionCurtain } from "../../lib/section-curtain";

gsap.registerPlugin(ScrollTrigger);

/** Clamps into lo..hi. */
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Angle of each name on the ring, degrees clockwise from the top, centred. */
function ringAngles(n, gap = 28, maxSpan = 148) {
  if (n < 2) return n === 1 ? [0] : [];
  const step = Math.min(gap, maxSpan / (n - 1));
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);
}

/** startOffset (%) on a circle path that begins at 9 o'clock and runs clockwise. */
function pathOffset(angle) {
  return ((((angle + 90) % 360) + 360) % 360) / 3.6;
}

/** Continuous slide position (0..n-1) for a scroll progress (0-1). */
function positionAt(progress, n) {
  return clamp(progress, 0, 1) * Math.max(0, n - 1);
}

/** Linear blend between two neighbours of a list at a continuous position. */
function lerpAt(values, p) {
  if (!values.length) return 0;
  const i = clamp(Math.floor(p), 0, values.length - 1);
  const j = Math.min(i + 1, values.length - 1);
  return values[i] + (values[j] - values[i]) * (p - i);
}

/** Opacity of layered backgrounds: holds base steady so incoming image crossfades cleanly without dipping. */
function photoOpacity(i, p) {
  const base = Math.floor(p);
  return i === base ? 1 : i === base + 1 ? p - base : 0;
}

/** Scroll offset that rests on slide i. */
function scrollFor(i, n, start, end) {
  return n > 1 ? start + ((end - start) * i) / (n - 1) : start;
}

/** Signed shortest angular difference in degrees (-180..+180). */
function shortestAngleDelta(nextRad, prevRad) {
  return (Math.atan2(Math.sin(nextRad - prevRad), Math.cos(nextRad - prevRad)) * 180) / Math.PI;
}

const R_TEXT = 92.8;
const R_LINE = 87;
const RING_PATH =
  "M " +
  -R_TEXT +
  " 0 A " +
  R_TEXT +
  " " +
  R_TEXT +
  " 0 1 1 " +
  R_TEXT +
  " 0 A " +
  R_TEXT +
  " " +
  R_TEXT +
  " 0 1 1 " +
  -R_TEXT +
  " 0";

const GROOVE_RADII = [
  95.5, 93.2, 91.0, 88.4, 85.8, 83.6, 81.4, 79.0, 76.2, 73.6, 71.2, 68.8, 66.4,
  64.0, 61.5, 58.6, 56.2, 53.8, 51.4, 49.0, 46.8, 44.6, 42.2,
];

const TRACK_BAND_RADII = [88.4, 76.2, 61.5, 44.6];

const CSS =
  ".rfs-track{position:relative;isolation:isolate;width:100%}" +
  ".rfs-root{position:sticky;top:0;width:100%;overflow:hidden;container-type:size;color:#fff;outline:none;user-select:none;touch-action:pan-y}" +
  ".rfs-root:focus-visible{box-shadow:inset 0 0 0 2px #fff}" +
  ".rfs-stage{position:absolute;inset:0;--u:min(1cqw,1.7cqh)}" +
  "@container (max-width:640px){.rfs-stage{--u:min(1.25cqw,1.2cqh)}.rfs-stage .rfs-wheel{top:79%}.rfs-stage .rfs-copy{top:max(80px,calc(var(--u) * 10));width:min(92%,440px)}.rfs-stage .rfs-cake{box-shadow:0 calc(var(--u) * -.3) calc(var(--u) * 1.6) rgba(0,0,0,.36),0 0 0 1px rgba(255,255,255,.14)}}" +
  ".rfs-bgs{position:absolute;inset:0;pointer-events:none;overflow:hidden}" +
  ".rfs-bg-img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;contain:strict}" +
  ".rfs-shade{position:absolute;inset:0;background:radial-gradient(ellipse 72% 66% at 50% 56%,rgba(6,9,16,.28) 0%,rgba(5,8,15,.72) 64%,#04060B 100%),linear-gradient(180deg,rgba(4,6,12,.92) 0%,rgba(6,9,16,.76) 36%,rgba(6,9,16,.44) 64%,rgba(4,6,12,.74) 100%);pointer-events:none}" +
  ".rfs-copy{position:absolute;left:50%;top:max(76px,calc(var(--u) * 5.2));transform:translateX(-50%);width:min(90%,calc(var(--u) * 60));display:grid;text-align:center}" +
  ".rfs-txt{grid-area:1/1;text-shadow:0 1px 4px rgba(0,0,0,.78)}" +
  ".rfs-eyebrow{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-bottom:calc(var(--u) * .45);font-family:var(--font-mono,monospace);font-size:max(11px,calc(var(--u) * .76));letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.92)}" +
  ".rfs-pill{padding:2px 9px;border-radius:9999px;border:1px solid rgba(255,255,255,.28);background:rgba(4,6,12,.58);color:#fff}" +
  ".rfs-title{margin:0;font-size:clamp(22px,calc(var(--u) * 2.2),38px);font-weight:700;letter-spacing:-.025em;line-height:1.1;color:#fff}" +
  ".rfs-org{margin:calc(var(--u) * .35) 0 0;font-size:clamp(14px,calc(var(--u) * 1.05),18px);font-weight:500;color:rgba(255,255,255,.94)}" +
  ".rfs-desc{margin:calc(var(--u) * .5) auto 0;max-width:66ch;font-size:clamp(12px,calc(var(--u) * .9),15px);line-height:1.45;color:rgba(255,255,255,.92)}" +
  ".rfs-points{margin:calc(var(--u) * .55) auto 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:72ch}" +
  ".rfs-point{font-family:var(--font-mono,monospace);font-size:max(10px,calc(var(--u) * .72));line-height:1.25;padding:3px 9px;border-radius:9999px;background:rgba(4,6,12,.64);border:1px solid rgba(255,255,255,.22);color:rgba(255,255,255,.96)}" +
  ".rfs-wheel{position:absolute;left:50%;top:calc(100% + var(--u) * .5);width:0;height:0}" +
  ".rfs-ring{position:absolute;left:calc(var(--u) * -42);top:calc(var(--u) * -42);width:calc(var(--u) * 84);height:calc(var(--u) * 84);overflow:visible;pointer-events:none}" +
  ".rfs-ring text{fill:#fff;font-family:var(--font-mono,monospace);font-size:3.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;pointer-events:auto}" +
  ".rfs-ring text:focus-visible{outline:none;text-decoration:underline}" +
  ".rfs-dot{transform-box:view-box;transform-origin:0 0}" +
  ".rfs-cake{position:absolute;left:calc(var(--u) * -30);top:calc(var(--u) * -30);width:calc(var(--u) * 60);height:calc(var(--u) * 60);border-radius:50%;" +
  "box-shadow:0 calc(var(--u) * -.6) calc(var(--u) * 3.5) rgba(0,0,0,.48),0 0 0 1px rgba(255,255,255,.14);will-change:transform;cursor:grab;touch-action:pan-y;pointer-events:auto}" +
  ".rfs-cake.is-dragging{cursor:grabbing}" +
  ".rfs-cake-base{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;pointer-events:none}" +
  ".rfs-cake-layer{position:absolute;inset:0;width:100%;height:100%;max-width:none;border-radius:50%;overflow:hidden;pointer-events:none}" +
  ".rfs-cake-layer>img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}" +
  ".rfs-decor{position:absolute;top:calc(var(--u) * -4);width:calc(var(--u) * 21);height:calc(var(--u) * 21);max-width:none;object-fit:contain;pointer-events:none;will-change:opacity,transform}" +
  ".rfs-decor[data-side=l]{left:calc(var(--u) * -4)}" +
  ".rfs-decor[data-side=r]{right:calc(var(--u) * -4)}" +
  ".rfs-decor[data-flip=true]{scale:-1 1}" +
  ".rfs-nav{position:absolute;bottom:max(18px,calc(var(--u) * 2.4));width:max(44px,calc(var(--u) * 2.8));height:max(44px,calc(var(--u) * 2.8));border-radius:50%;" +
  "display:grid;place-items:center;border:1px solid rgba(255,255,255,.26);padding:0;color:#fff;background:rgba(15,23,42,.55);cursor:pointer;transition:background-color .2s,transform .15s}" +
  ".rfs-nav:hover{background:rgba(255,255,255,.24)}" +
  ".rfs-nav:active{transform:scale(.95)}" +
  ".rfs-nav:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
  ".rfs-nav[data-dir=prev]{left:max(16px,calc(var(--u) * 2.4))}" +
  ".rfs-nav[data-dir=next]{right:max(16px,calc(var(--u) * 2.4))}" +
  ".rfs-hint{position:absolute;bottom:max(16px,calc(var(--u) * 1.6));left:50%;transform:translateX(-50%);font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.78);text-shadow:0 1px 8px rgba(0,0,0,.85);pointer-events:none;white-space:nowrap}" +
  "@container (max-width:640px){.rfs-hint{display:none}}" +
  ".rfs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}";

function Chevron({ flip }) {
  return (
    <svg
      width="42%"
      height="42%"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M10 3 5 8l5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Shared grooved vinyl platter rendered once so 60fps continuous rotation stays GPU-lightweight (pure donut paths, zero SVG masks). */
function VinylPlatterBase({ uid }) {
  const rimId = `${uid}-rim`;
  const sheenId = `${uid}-sheen`;

  return (
    <svg
      viewBox="-100 -100 200 200"
      width="100%"
      height="100%"
      aria-hidden="true"
      className="rfs-cake-base"
    >
      <defs>
        <radialGradient id={rimId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A1D24" />
          <stop offset="55%" stopColor="#0D0E12" />
          <stop offset="94%" stopColor="#171920" />
          <stop offset="98.5%" stopColor="#262934" />
          <stop offset="100%" stopColor="#090A0D" />
        </radialGradient>

        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.24)" />
          <stop offset="35%" stopColor="rgba(255,255,255,0.04)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0)" />
          <stop offset="68%" stopColor="rgba(255,255,255,0.06)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
        </linearGradient>
      </defs>

      <path
        d="M 0,-99 A 99,99 0 1,1 0,99 A 99,99 0 1,1 0,-99 Z M 0,-38 A 38,38 0 1,0 0,38 A 38,38 0 1,0 0,-38 Z"
        fillRule="evenodd"
        fill={`url(#${rimId})`}
      />

      {/* Annular turntable sheen wedges spanning r=38..98.5 so center stays cleanly hollow */}
      <path
        d="M -14.7,-35.1 L -38,-91 A 98.5,98.5 0 0 1 36,-92 L 13.9,-35.5 A 38,38 0 0 0 -14.7,-35.1 Z"
        fill="rgba(255,255,255,0.09)"
      />
      <path
        d="M 14.7,35.1 L 38,91 A 98.5,98.5 0 0 1 -36,92 L -13.9,35.5 A 38,38 0 0 0 14.7,35.1 Z"
        fill="rgba(255,255,255,0.07)"
      />
      <path
        d="M -35.8,-13.1 L -93,-34 A 98.5,98.5 0 0 1 -74,-65 L -28.6,-25.1 A 38,38 0 0 0 -35.8,-13.1 Z"
        fill="rgba(255,255,255,0.05)"
      />
      <path
        d="M 35.8,13.1 L 93,34 A 98.5,98.5 0 0 1 74,65 L 28.6,25.1 A 38,38 0 0 0 35.8,13.1 Z"
        fill="rgba(255,255,255,0.05)"
      />
      <path
        d="M 0,-97.5 A 97.5,97.5 0 1,1 0,97.5 A 97.5,97.5 0 1,1 0,-97.5 Z M 0,-38 A 38,38 0 1,0 0,38 A 38,38 0 1,0 0,-38 Z"
        fillRule="evenodd"
        fill={`url(#${sheenId})`}
        opacity="0.6"
      />

      <circle
        r="98.2"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.45"
      />

      {GROOVE_RADII.map((r) => (
        <circle
          key={r}
          r={r}
          fill="none"
          stroke={
            TRACK_BAND_RADII.includes(r)
              ? "rgba(255,255,255,0.17)"
              : "rgba(255,255,255,0.07)"
          }
          strokeWidth={TRACK_BAND_RADII.includes(r) ? "0.42" : "0.22"}
        />
      ))}

      <circle
        r="40.5"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.3"
        strokeDasharray="18 6 42 5"
      />
      <circle
        r="37.4"
        fill="none"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="0.5"
      />
      <circle
        r="21"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.3"
      />
      <circle
        r="7.4"
        fill="rgba(226,232,240,0.22)"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="0.5"
      />
      <circle
        r="4.6"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="0.4"
      />
    </svg>
  );
}

export default function RotatingFlavorSlider({
  slides,
  turn = 95,
  scrollPerSlide = 0.8,
  height = "100svh",
  className,
  ariaLabel = "Experience timeline",
  ringAriaLabel = "Select experience track",
  onChange,
}) {
  const n = slides.length;
  const [active, setActive] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const id = React.useId().replace(/:/g, "");
  const angles = React.useMemo(() => ringAngles(n), [n]);

  const track = React.useRef(null);
  const root = React.useRef(null);
  const cake = React.useRef(null);
  const dot = React.useRef(null);
  const photos = React.useRef([]);
  const bgs = React.useRef([]);
  const texts = React.useRef([]);
  const names = React.useRef([]);
  const decors = React.useRef([]);
  const trigger = React.useRef(null);
  const reduced = React.useRef(false);
  const last = React.useRef(0);
  const changed = React.useRef(onChange);

  // Unified continuous turntable & scroll state
  const posRef = React.useRef(0);
  const targetPosRef = React.useRef(0);
  const idleSpinRef = React.useRef(0);
  const manualSpinRef = React.useRef(0);
  const draggingRef = React.useRef(false);
  const dragLockUntilRef = React.useRef(0);
  const dragStateRef = React.useRef(null);
  const discWidthRef = React.useRef(0);

  React.useEffect(() => {
    changed.current = onChange;
  }, [onChange]);

  React.useEffect(() => {
    if (!n || !track.current || !root.current) return;
    const mixers = slides.map((s, i) =>
      gsap.utils.interpolate(s.color, slides[Math.min(i + 1, n - 1)].color)
    );
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)")?.matches;

    let isVisible = true;
    let tickerAttached = false;
    let lastTime = performance.now();

    const updateDiscWidth = () => {
      if (cake.current) {
        discWidthRef.current = cake.current.clientWidth;
      }
    };
    updateDiscWidth();

    const ro =
      typeof ResizeObserver !== "undefined" && cake.current
        ? new ResizeObserver(updateDiscWidth)
        : null;
    if (ro && cake.current) ro.observe(cake.current);

    let lastRenderedPos = -999;
    let lastRenderedAngle = -999;

    const applyVisuals = (p, platterAngle) => {
      const still = reduced.current;
      const clampedP = clamp(p, 0, Math.max(0, n - 1));
      const posMoved = Math.abs(clampedP - lastRenderedPos) > 1e-4;

      if (cake.current) {
        const finalAngle = still ? 0 : platterAngle;
        if (Math.abs(finalAngle - lastRenderedAngle) > 0.005) {
          cake.current.style.transform = `rotate(${finalAngle.toFixed(3)}deg)`;
          lastRenderedAngle = finalAngle;
        }
      }

      if (!posMoved) return;
      lastRenderedPos = clampedP;

      const base = clamp(Math.floor(clampedP), 0, n - 1);
      if (root.current) {
        root.current.style.backgroundColor = mixers[base](clampedP - base);
      }
      if (dot.current) {
        dot.current.style.transform = `rotate(${lerpAt(angles, clampedP).toFixed(3)}deg)`;
      }

      for (let i = 0; i < n; i++) {
        const d = clampedP - i;
        const near = Math.max(0, 1 - Math.abs(d));
        const op = photoOpacity(i, clampedP);
        const ph = photos.current[i];
        if (ph) {
          ph.style.opacity = String(op);
          ph.style.visibility = op > 0.002 ? "visible" : "hidden";
        }
        const bg = bgs.current[i];
        if (bg) {
          const opStr = op.toFixed(3);
          const visStr = op > 0.002 ? "visible" : "hidden";
          if (bg.__op !== opStr) {
            bg.__op = opStr;
            bg.style.opacity = opStr;
          }
          if (bg.__vis !== visStr) {
            bg.__vis = visStr;
            bg.style.visibility = visStr;
          }
        }
        const tx = texts.current[i];
        if (tx) {
          const txVis = Math.abs(d) < 0.7 ? "visible" : "hidden";
          const txOp = Math.max(0, 1 - Math.abs(d) * 1.6).toFixed(2);
          if (tx.__vis !== txVis) {
            tx.__vis = txVis;
            tx.style.visibility = txVis;
          }
          if (txVis === "visible") {
            const txTf = still
              ? "none"
              : `translateY(calc(var(--u) * ${(-d * 1.6).toFixed(2)}))`;
            if (tx.__op !== txOp) {
              tx.__op = txOp;
              tx.style.opacity = txOp;
            }
            if (tx.__tf !== txTf) {
              tx.__tf = txTf;
              tx.style.transform = txTf;
            }
          }
        }
        const nm = names.current[i];
        if (nm) {
          const nmOp = (0.62 + 0.38 * near).toFixed(2);
          if (nm.__op !== nmOp) {
            nm.__op = nmOp;
            nm.style.opacity = nmOp;
          }
        }
        const [l, r] = decors.current[i] ?? [];
        const decorVisible = Math.abs(d) < 1;
        const t = clamp(d, -1, 1);
        const a = Math.abs(t);
        if (l) {
          l.style.visibility = decorVisible ? "visible" : "hidden";
          if (decorVisible) {
            l.style.opacity = String(1 - a);
            l.style.transform = still
              ? "none"
              : `translate(calc(var(--u) * ${-5 * a}),calc(var(--u) * ${-5 * a})) rotate(${-28 * t}deg) scale(${1 - 0.2 * a})`;
          }
        }
        if (r) {
          r.style.visibility = decorVisible ? "visible" : "hidden";
          if (decorVisible) {
            r.style.opacity = String(1 - a);
            r.style.transform = still
              ? "none"
              : `translate(calc(var(--u) * ${5 * a}),calc(var(--u) * ${-5 * a})) rotate(${28 * t}deg) scale(${1 - 0.2 * a})`;
          }
        }
      }

      const nowIdx = Math.round(clampedP);
      if (nowIdx !== last.current) {
        last.current = nowIdx;
        setActive(nowIdx);
        changed.current?.(nowIdx);
      }
    };

    const st = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        if (draggingRef.current) return;
        const p = positionAt(self.progress, n);
        if (performance.now() < dragLockUntilRef.current) {
          if (Math.abs(p - targetPosRef.current) < 0.08) {
            dragLockUntilRef.current = 0;
          } else {
            return;
          }
        }
        targetPosRef.current = p;
      },
      onRefresh: (self) => {
        if (draggingRef.current) return;
        const p = positionAt(self.progress, n);
        targetPosRef.current = p;
        posRef.current = p;
      },
    });
    trigger.current = st;
    const initialP = positionAt(st.progress, n);
    targetPosRef.current = initialP;
    posRef.current = initialP;

    const tick = () => {
      if (!isVisible || document.hidden) return;
      const nowTime = performance.now();
      const dt = Math.min(0.05, (nowTime - lastTime) / 1000);
      lastTime = nowTime;

      const still = reduced.current;
      const lerp = isCoarsePointer ? 0.36 : 0.14;
      const easeFactor = still || draggingRef.current ? 1 : 1 - Math.pow(1 - lerp, dt * 60);
      posRef.current += (targetPosRef.current - posRef.current) * easeFactor;
      if (Math.abs(targetPosRef.current - posRef.current) < 0.0004) {
        posRef.current = targetPosRef.current;
      }

      // Gentle analog turntable spin while idle & visible (pauses smoothly during cursor grab)
      if (!still && !draggingRef.current) {
        idleSpinRef.current += dt * 14;
      }

      const totalAngle =
        idleSpinRef.current + posRef.current * turn + manualSpinRef.current;
      applyVisuals(posRef.current, totalAngle);
    };

    const syncTicker = () => {
      const shouldRun = isVisible && !document.hidden;
      if (shouldRun && !tickerAttached) {
        lastTime = performance.now();
        gsap.ticker.add(tick);
        tickerAttached = true;
      } else if (!shouldRun && tickerAttached) {
        gsap.ticker.remove(tick);
        tickerAttached = false;
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((e) => e.isIntersecting);
              syncTicker();
            },
            { rootMargin: "160px" }
          )
        : null;
    if (io && track.current) io.observe(track.current);

    document.addEventListener("visibilitychange", syncTicker);
    applyVisuals(posRef.current, posRef.current * turn);
    syncTicker();

    const onMq = () => {
      reduced.current = mq.matches;
      lastRenderedPos = -999;
      lastRenderedAngle = -999;
      applyVisuals(posRef.current, posRef.current * turn);
    };
    mq.addEventListener("change", onMq);

    const detachCurtain = attachSectionCurtain({
      triggerEl: track.current,
      targetEl: root.current,
      reducedMotion: mq.matches,
      entry: { start: "top bottom", end: "top top", insetPct: 4.5, radiusPx: 28, minScale: 0.95 },
      exit: { start: "bottom bottom", end: "bottom top", shiftVh: 14, minScale: 0.945, minOpacity: 0.38, insetPct: 3.8, radiusPx: 26 },
    });

    // Pre-decode slide backgrounds sequentially once idle so transitions never hitch
    let decodeCancelled = false;
    const decodeTimer = window.setTimeout(() => {
      void (async () => {
        for (const img of bgs.current) {
          if (decodeCancelled) break;
          if (img && typeof img.decode === "function") {
            try {
              await img.decode();
            } catch {
              // ignore decode rejection on detached images
            }
          }
        }
      })();
    }, 150);

    return () => {
      decodeCancelled = true;
      window.clearTimeout(decodeTimer);
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", syncTicker);
      if (tickerAttached) gsap.ticker.remove(tick);
      io?.disconnect();
      ro?.disconnect();
      detachCurtain();
      st.kill();
      trigger.current = null;
    };
  }, [n, slides, angles, turn]);

  const go = (i) => {
    const st = trigger.current;
    if (!st) return;
    const to = clamp(i, 0, n - 1);
    dragLockUntilRef.current = performance.now() + 650;
    targetPosRef.current = to;
    window.scrollTo({
      top: scrollFor(to, n, st.start, st.end),
      behavior: reduced.current ? "auto" : "smooth",
    });
  };

  // Smooth circular + horizontal cursor grab directly on the vinyl disc
  const handleDiscPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const disc = cake.current;
    if (!disc) return;

    const rect = disc.getBoundingClientRect();
    discWidthRef.current = rect.width;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx);

    dragStateRef.current = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      cx,
      cy,
      lastX: e.clientX,
      lastY: e.clientY,
      lastAngle: startAngle,
      lastTime: performance.now(),
      velDegPerSec: 0,
      captured: e.pointerType === "mouse",
      moved: false,
    };

    if (e.pointerType === "mouse") {
      disc.setPointerCapture(e.pointerId);
      draggingRef.current = true;
      setIsDragging(true);
    }
  };

  const handleDiscPointerMove = (e) => {
    const ds = dragStateRef.current;
    const disc = cake.current;
    if (!ds || ds.pointerId !== e.pointerId || !disc) return;

    const dx = e.clientX - ds.lastX;
    const dy = e.clientY - ds.lastY;

    // On touch devices, only take over when drag is predominantly horizontal/arc so vertical scroll never locks
    if (!ds.captured) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        dragStateRef.current = null;
        return;
      }
      ds.captured = true;
      draggingRef.current = true;
      setIsDragging(true);
      disc.setPointerCapture(e.pointerId);
    }

    const nowAngle = Math.atan2(e.clientY - ds.cy, e.clientX - ds.cx);
    let deltaDeg = shortestAngleDelta(nowAngle, ds.lastAngle);

    // Fallback linear sensitivity near dead center so dragging near spindle still turns smoothly
    const distFromCenter = Math.hypot(e.clientX - ds.cx, e.clientY - ds.cy);
    if (distFromCenter < (discWidthRef.current || 300) * 0.14) {
      deltaDeg = dx * 0.45;
    }

    const nowTime = performance.now();
    const dtSec = Math.max(0.004, (nowTime - ds.lastTime) / 1000);
    ds.velDegPerSec = ds.velDegPerSec * 0.5 + (deltaDeg / dtSec) * 0.5;
    ds.lastAngle = nowAngle;
    ds.lastX = e.clientX;
    ds.lastY = e.clientY;
    ds.lastTime = nowTime;
    ds.moved = true;

    const rawNext = targetPosRef.current + deltaDeg / Math.max(20, turn);
    if (rawNext >= 0 && rawNext <= n - 1) {
      targetPosRef.current = rawNext;
      posRef.current = rawNext;
    } else {
      // Allow free manual platter spin even past ends with subtle elastic progress
      targetPosRef.current = clamp(rawNext, 0, n - 1);
      posRef.current = targetPosRef.current;
      manualSpinRef.current += deltaDeg * 0.65;
    }
  };

  const handleDiscPointerUp = (e) => {
    const ds = dragStateRef.current;
    if (!ds || ds.pointerId !== e.pointerId) return;
    dragStateRef.current = null;

    if (!ds.captured) return;
    draggingRef.current = false;
    setIsDragging(false);

    if (ds.moved && trigger.current) {
      const momentumSlides = clamp((ds.velDegPerSec * 0.18) / Math.max(20, turn), -1.4, 1.4);
      const nextTrack = clamp(Math.round(targetPosRef.current + momentumSlides), 0, n - 1);
      go(nextTrack);
    }
  };

  const onKey = (e) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
    else return;
    e.preventDefault();
  };

  if (!n) return null;
  const slide = slides[active] || slides[0];

  return (
    <div
      ref={track}
      className={"rfs-track" + (className ? " " + className : "")}
      style={{
        height: "calc(" + height + " * " + (1 + (n - 1) * scrollPerSlide) + ")",
      }}
    >
      <style>{CSS}</style>
      <div
        ref={root}
        className="rfs-root"
        style={{ height, backgroundColor: slides[0].color }}
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKey}
      >
        <div className="rfs-bgs" aria-hidden="true">
          {slides.map((s, i) =>
            s.bgImage ? (
              <img
                key={"bg" + i}
                ref={(el) => {
                  bgs.current[i] = el;
                }}
                className="rfs-bg-img"
                src={s.bgImage}
                alt=""
                loading="eager"
                decoding="async"
                draggable={false}
                style={{
                  objectPosition: s.bgPosition || "50% 38%",
                  opacity: i ? 0 : 1,
                  visibility: i ? "hidden" : "visible",
                }}
              />
            ) : null
          )}
        </div>
        <div className="rfs-shade" />
        <div className="rfs-stage">
          {slides.map((s, i) => {
            const [l, r] = s.decor ?? [];
            const set = (k) => (el) => {
              (decors.current[i] ??= [])[k] = el;
            };
            return (
              <React.Fragment key={"d" + i}>
                {l && (
                  <img
                    ref={set(0)}
                    className="rfs-decor"
                    data-side="l"
                    src={l}
                    alt=""
                    width={240}
                    height={240}
                    draggable={false}
                    style={{ opacity: i ? 0 : 1, visibility: i ? "hidden" : "visible" }}
                  />
                )}
                {(r || l) && (
                  <img
                    ref={set(1)}
                    className="rfs-decor"
                    data-side="r"
                    data-flip={!r}
                    src={r || l}
                    alt=""
                    width={240}
                    height={240}
                    draggable={false}
                    style={{ opacity: i ? 0 : 1, visibility: i ? "hidden" : "visible" }}
                  />
                )}
              </React.Fragment>
            );
          })}

          <div className="rfs-copy">
            {slides.map((s, i) => (
              <div
                key={"t" + i}
                ref={(el) => {
                  texts.current[i] = el;
                }}
                className="rfs-txt"
                aria-hidden={i !== active}
                style={{ opacity: i ? 0 : 1 }}
              >
                <div className="rfs-eyebrow">
                  <span className="rfs-pill">
                    Track {s.trackNo || String(i + 1).padStart(2, "0")} /{" "}
                    {String(n).padStart(2, "0")}
                  </span>
                  {s.period && <span>{s.period}</span>}
                  {s.location && <span>· {s.location}</span>}
                </div>
                <h2 className="rfs-title">{s.title}</h2>
                {s.company && <p className="rfs-org">{s.company}</p>}
                {s.description && <p className="rfs-desc">{s.description}</p>}
                {Array.isArray(s.points) && s.points.length > 0 && (
                  <ul className="rfs-points">
                    {s.points.map((pt, pIdx) => (
                      <li key={pIdx} className="rfs-point">
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="rfs-wheel">
            <div
              ref={cake}
              className={"rfs-cake" + (isDragging ? " is-dragging" : "")}
              data-cursor={isDragging ? "Spinning" : "Spin / Drag"}
              role="slider"
              aria-label="Turn vinyl record to browse experience tracks"
              aria-valuemin={1}
              aria-valuemax={n}
              aria-valuenow={active + 1}
              aria-valuetext={`${slide.title} at ${slide.company || ""}`}
              title="Drag to spin vinyl"
              onPointerDown={handleDiscPointerDown}
              onPointerMove={handleDiscPointerMove}
              onPointerUp={handleDiscPointerUp}
              onPointerCancel={handleDiscPointerUp}
            >
              <VinylPlatterBase uid={id} />
              {slides.map((s, i) =>
                s.image ? (
                  <div
                    key={"c" + i}
                    ref={(el) => {
                      photos.current[i] = el;
                    }}
                    className="rfs-cake-layer"
                    style={{ opacity: i ? 0 : 1 }}
                  >
                    <img
                      src={s.image}
                      alt={i === active ? s.alt ?? s.title : ""}
                      width={440}
                      height={440}
                      draggable={false}
                    />
                  </div>
                ) : null
              )}
            </div>

            <svg
              className="rfs-ring"
              viewBox="-100 -100 200 200"
              role="group"
              aria-label={ringAriaLabel}
            >
              <defs>
                <path id={id + "p"} d={RING_PATH} />
              </defs>
              <circle
                r={R_LINE}
                fill="none"
                stroke="rgba(255,255,255,.32)"
                strokeWidth=".35"
              />
              <g
                ref={dot}
                className="rfs-dot"
                style={{ transform: "rotate(" + (angles[0] ?? 0) + "deg)" }}
              >
                <circle cy={-R_LINE} r="1.45" fill="#fff" />
              </g>
              {slides.map((s, i) => (
                <text
                  key={"n" + i}
                  ref={(el) => {
                    names.current[i] = el;
                  }}
                  textAnchor="middle"
                  role="button"
                  tabIndex={0}
                  aria-label={"Show " + s.name}
                  aria-pressed={i === active}
                  onClick={() => go(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      go(i);
                    }
                  }}
                >
                  <textPath
                    href={"#" + id + "p"}
                    startOffset={pathOffset(angles[i]) + "%"}
                  >
                    {s.name}
                  </textPath>
                </text>
              ))}
            </svg>
          </div>

          <button
            type="button"
            className="rfs-nav"
            data-dir="prev"
            aria-label="Previous experience track"
            onClick={() => go(active - 1)}
          >
            <Chevron />
          </button>
          <button
            type="button"
            className="rfs-nav"
            data-dir="next"
            aria-label="Next experience track"
            onClick={() => go(active + 1)}
          >
            <Chevron flip />
          </button>
          <span className="rfs-hint" aria-hidden="true">
            Drag disc or scroll
          </span>
          <span className="rfs-sr" aria-live="polite">
            {active + 1 + " of " + n + ": " + slide.title}
          </span>
        </div>
      </div>
    </div>
  );
}
