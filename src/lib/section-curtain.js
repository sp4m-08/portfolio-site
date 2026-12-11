import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function portalEntryStyle(
  p,
  {
    insetPct = 4.5,
    radiusPx = 28,
    minScale = 0.955,
    topRoundOnly = false,
    coarse = false,
  } = {}
) {
  const t = clamp01(p);
  if (t >= 0.999) {
    return { transform: "none", clipPath: "none", opacity: "1" };
  }
  const rem = 1 - t;
  const s = (minScale + (1 - minScale) * t).toFixed(4);
  if (coarse) {
    return {
      transform: `scale(${s})`,
      clipPath: "none",
      opacity: (0.85 + 0.15 * t).toFixed(3),
    };
  }
  const x = (insetPct * rem).toFixed(2);
  const r = (radiusPx * rem).toFixed(1);
  const round = topRoundOnly ? `${r}px ${r}px 0px 0px` : `${r}px`;
  return {
    transform: `scale(${s})`,
    clipPath: `inset(0% ${x}% 0% ${x}% round ${round})`,
    opacity: "1",
  };
}

export function curtainExitStyle(
  p,
  {
    shiftVh = 14,
    minScale = 0.95,
    minOpacity = 0.42,
    insetPct = 3.8,
    radiusPx = 26,
    coarse = false,
  } = {}
) {
  const t = clamp01(p);
  if (t <= 0.001) {
    return { transform: "none", clipPath: "none", opacity: "1" };
  }
  const s = (1 - (1 - minScale) * t).toFixed(4);
  const o = (1 - (1 - minOpacity) * t).toFixed(3);
  if (coarse) {
    return {
      transform: `scale(${s})`,
      clipPath: "none",
      opacity: o,
    };
  }
  const y = (shiftVh * t).toFixed(2);
  const x = (insetPct * t).toFixed(2);
  const r = (radiusPx * t).toFixed(1);
  return {
    transform: shiftVh ? `translate3d(0,${y}svh,0) scale(${s})` : `scale(${s})`,
    clipPath: insetPct > 0 ? `inset(0% ${x}% 0% ${x}% round ${r}px)` : "none",
    opacity: o,
  };
}

function applyStyles(el, next, last) {
  if (next.transform !== last.transform) {
    el.style.transform = next.transform;
    last.transform = next.transform;
  }
  if (next.clipPath !== last.clipPath) {
    el.style.clipPath = next.clipPath;
    el.style.webkitClipPath = next.clipPath;
    last.clipPath = next.clipPath;
  }
  if (next.opacity !== last.opacity) {
    el.style.opacity = next.opacity;
    last.opacity = next.opacity;
  }
}

/**
 * Attaches compositor-only portal entry and sticky-sheet exit transitions
 * scoped to a ScrollTrigger track without changing layout geometry.
 */
export function attachSectionCurtain({
  triggerEl,
  targetEl,
  reducedMotion = false,
  entry = null,
  exit = null,
}) {
  if (!triggerEl || !targetEl || reducedMotion) {
    if (targetEl) {
      applyStyles(
        targetEl,
        { transform: "none", clipPath: "none", opacity: "1" },
        {}
      );
    }
    return () => {};
  }

  let entryTrig = null;
  let exitTrig = null;
  const coarse =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
  const last = { transform: "", clipPath: "", opacity: "" };

  const sync = () => {
    const exitP = exitTrig ? exitTrig.progress : 0;
    const entryP = entryTrig ? entryTrig.progress : 1;

    if (exit && exitP > 0.001) {
      applyStyles(targetEl, curtainExitStyle(exitP, { ...exit, coarse }), last);
    } else if (entry && entryP < 0.999) {
      applyStyles(targetEl, portalEntryStyle(entryP, { ...entry, coarse }), last);
    } else {
      applyStyles(
        targetEl,
        { transform: "none", clipPath: "none", opacity: "1" },
        last
      );
    }
  };

  if (entry) {
    entryTrig = ScrollTrigger.create({
      trigger: triggerEl,
      start: entry.start || "top bottom",
      end: entry.end || "top top",
      onUpdate: sync,
      onRefresh: sync,
    });
  }

  if (exit) {
    exitTrig = ScrollTrigger.create({
      trigger: triggerEl,
      start: exit.start || "bottom bottom",
      end: exit.end || "bottom top",
      onUpdate: sync,
      onRefresh: sync,
    });
  }

  sync();

  return () => {
    entryTrig?.kill();
    exitTrig?.kill();
    applyStyles(
      targetEl,
      { transform: "none", clipPath: "none", opacity: "1" },
      last
    );
  };
}
