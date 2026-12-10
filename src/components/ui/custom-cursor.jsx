import * as React from "react";
import gsap from "gsap";
import { ArrowUpRight, Move, RotateCw, ScanSearch } from "lucide-react";

const NATIVE_EXCLUSION =
  "input, textarea, select, [contenteditable='true'], [data-cursor='native'], canvas, .code-line, .cs-root.cs-lifting .cs-card.cs-on";

const INTERACTIVE_SELECTOR =
  "[data-cursor], a[href], button:not(:disabled), [role='button']:not([aria-disabled='true']), [role='tab']:not([aria-disabled='true']), summary";

function PillIcon({ label }) {
  if (!label) return null;
  const lower = label.toLowerCase();
  if (lower.includes("spin")) return <RotateCw size={12} strokeWidth={2.2} aria-hidden="true" />;
  if (lower.includes("drag") || lower.includes("swap")) {
    return <Move size={12} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (lower.includes("inspect")) {
    return <ScanSearch size={12} strokeWidth={2.2} aria-hidden="true" />;
  }
  return <ArrowUpRight size={12} strokeWidth={2.2} aria-hidden="true" />;
}

/**
 * Hybrid precision CAD reticle (0ms transform tracking) + trailing Cobalt Context Pill
 * driven by gsap.quickTo. Strictly enabled on fine-pointer desktops when reduced motion
 * is off, and yields automatically inside inputs, code blocks, and 3D WebGL canvases.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = React.useState(false);
  const [pillLabel, setPillLabel] = React.useState("");
  const [isInteractive, setIsInteractive] = React.useState(false);
  const [isPressed, setIsPressed] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  const reticleRef = React.useRef(null);
  const pillRef = React.useRef(null);
  const pointerRef = React.useRef({ x: -100, y: -100, active: false });
  const lastTargetRef = React.useRef(null);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => setEnabled(fineMq.matches && !reduceMq.matches);
    update();
    fineMq.addEventListener("change", update);
    reduceMq.addEventListener("change", update);
    return () => {
      fineMq.removeEventListener("change", update);
      reduceMq.removeEventListener("change", update);
    };
  }, []);

  React.useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }

    document.documentElement.classList.add("has-custom-cursor");

    const reticle = reticleRef.current;
    const pill = pillRef.current;
    if (!reticle || !pill) {
      return () => document.documentElement.classList.remove("has-custom-cursor");
    }

    const qx = gsap.quickTo(pill, "x", { duration: 0.22, ease: "power3.out" });
    const qy = gsap.quickTo(pill, "y", { duration: 0.22, ease: "power3.out" });

    let lastPill = "";
    let lastInteractive = false;
    let lastVisible = false;
    let lastAllowed = true;
    let scrollRaf = 0;
    let scrollTimer = 0;

    const inspectTarget = (target) => {
      if (!(target instanceof Element)) {
        if (lastPill) {
          lastPill = "";
          setPillLabel("");
        }
        if (lastInteractive) {
          lastInteractive = false;
          setIsInteractive(false);
        }
        lastAllowed = true;
        return true;
      }

      if (target.closest(NATIVE_EXCLUSION)) {
        if (lastPill) {
          lastPill = "";
          setPillLabel("");
        }
        if (lastInteractive) {
          lastInteractive = false;
          setIsInteractive(false);
        }
        lastAllowed = false;
        return false;
      }

      const matched = target.closest(INTERACTIVE_SELECTOR);
      const customLabel = matched?.getAttribute("data-cursor") || "";
      const interactiveHit = Boolean(matched);

      if (customLabel && customLabel !== "native") {
        if (lastPill !== customLabel) {
          lastPill = customLabel;
          setPillLabel(customLabel);
        }
      } else if (lastPill) {
        lastPill = "";
        setPillLabel("");
      }

      if (lastInteractive !== interactiveHit) {
        lastInteractive = interactiveHit;
        setIsInteractive(interactiveHit);
      }

      lastAllowed = true;
      return true;
    };

    const setShown = (next) => {
      if (lastVisible !== next) {
        lastVisible = next;
        setVisible(next);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") {
        lastTargetRef.current = null;
        setShown(false);
        return;
      }

      const wasActive = pointerRef.current.active;
      const x = e.clientX;
      const y = e.clientY;
      pointerRef.current = { x, y, active: true };

      // Literal 0ms hardware-accelerated reticle alignment
      reticle.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!wasActive) {
        gsap.set(pill, { x, y });
      } else {
        qx(x);
        qy(y);
      }

      if (e.target === lastTargetRef.current) {
        setShown(lastAllowed);
        return;
      }

      lastTargetRef.current = e.target;
      const allow = inspectTarget(e.target);
      setShown(allow);
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      lastTargetRef.current = null;
      setIsPressed(true);
    };

    const onPointerUp = () => {
      lastTargetRef.current = null;
      setIsPressed(false);
    };

    const onWindowBlur = () => {
      pointerRef.current.active = false;
      lastTargetRef.current = null;
      setIsPressed(false);
      setShown(false);
    };

    const onMouseOut = (e) => {
      if (!e.relatedTarget && !e.toElement) {
        pointerRef.current.active = false;
        lastTargetRef.current = null;
        setShown(false);
      }
    };

    const refreshUnderPointer = () => {
      if (!pointerRef.current.active) return;
      const { x, y } = pointerRef.current;
      const under = document.elementFromPoint(x, y);
      if (under === lastTargetRef.current) return;
      lastTargetRef.current = under;
      const allow = inspectTarget(under);
      setShown(allow);
    };

    const onScroll = () => {
      if (!pointerRef.current.active) return;
      if (lastPill) {
        if (scrollTimer) {
          clearTimeout(scrollTimer);
          scrollTimer = 0;
        }
        if (!scrollRaf) {
          scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0;
            refreshUnderPointer();
          });
        }
        return;
      }
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        scrollTimer = 0;
        refreshUnderPointer();
      }, 80);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      if (scrollTimer) clearTimeout(scrollTimer);
      lastTargetRef.current = null;
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasPill = Boolean(pillLabel);

  return (
    <div aria-hidden="true" className="cc-layer">
      <style>{CSS}</style>

      {/* Layer A: 0ms precision CAD corner-bracket reticle + Cobalt center point */}
      <div
        ref={reticleRef}
        className={`cc-reticle ${visible && !hasPill ? "is-visible" : ""} ${
          isInteractive ? "is-locked" : ""
        } ${isPressed ? "is-pressed" : ""}`}
      >
        <svg viewBox="0 0 24 24" className="cc-brackets" fill="none">
          <path d="M7 2.5H3.5A1 1 0 0 0 2.5 3.5V7" />
          <path d="M17 2.5H20.5A1 1 0 0 1 21.5 3.5V7" />
          <path d="M7 21.5H3.5A1 1 0 0 1 2.5 20.5V17" />
          <path d="M17 21.5H20.5A1 1 0 0 0 21.5 20.5V17" />
        </svg>
        <span className="cc-dot" />
      </div>

      {/* Layer B: Trailing Cobalt Context Pill (gsap.quickTo) */}
      <div
        ref={pillRef}
        className={`cc-pill ${visible && hasPill ? "is-visible" : ""} ${
          isPressed ? "is-pressed" : ""
        }`}
      >
        <span className="cc-pill-badge">
          <PillIcon label={pillLabel} />
          <span>{pillLabel || "Inspect"}</span>
        </span>
      </div>
    </div>
  );
}

const CSS = `
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  html.has-custom-cursor,
  html.has-custom-cursor body,
  html.has-custom-cursor a[href],
  html.has-custom-cursor button,
  html.has-custom-cursor summary,
  html.has-custom-cursor [role="button"],
  html.has-custom-cursor [role="tab"],
  html.has-custom-cursor [role="switch"],
  html.has-custom-cursor [data-cursor] {
    cursor: none !important;
  }

  html.has-custom-cursor input,
  html.has-custom-cursor textarea,
  html.has-custom-cursor [contenteditable="true"],
  html.has-custom-cursor .code-line {
    cursor: text !important;
  }

  html.has-custom-cursor select,
  html.has-custom-cursor :disabled,
  html.has-custom-cursor [aria-disabled="true"] {
    cursor: not-allowed !important;
  }

  html.has-custom-cursor [data-cursor="native"],
  html.has-custom-cursor [data-cursor="native"] *,
  html.has-custom-cursor canvas {
    cursor: grab !important;
  }

  html.has-custom-cursor [data-cursor="native"]:active,
  html.has-custom-cursor canvas:active {
    cursor: grabbing !important;
  }

  html.has-custom-cursor .cs-root.cs-lifting .cs-card.cs-on {
    cursor: none !important;
  }
}

.cc-layer {
  position: fixed;
  inset: 0;
  z-index: 120;
  pointer-events: none;
  overflow: hidden;
}

.cc-reticle {
  position: fixed;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  opacity: 0;
  will-change: transform, opacity;
  transition: opacity 150ms ease;
}

.cc-reticle.is-visible {
  opacity: 1;
}

.cc-brackets {
  position: absolute;
  left: -11px;
  top: -11px;
  width: 22px;
  height: 22px;
  stroke: color-mix(in srgb, var(--color-foreground) 55%, transparent);
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  transform: scale(0.9);
  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1), stroke 220ms ease;
}

.cc-reticle.is-locked .cc-brackets {
  stroke: var(--color-accent);
  stroke-width: 1.7;
  transform: scale(1.28);
}

.cc-reticle.is-pressed .cc-brackets {
  transform: scale(0.74);
}

.cc-dot {
  position: absolute;
  left: -2.5px;
  top: -2.5px;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: var(--color-accent);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-background) 70%, transparent);
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
}

.cc-reticle.is-locked .cc-dot {
  transform: scale(1.18);
}

.cc-reticle.is-pressed .cc-dot {
  transform: scale(0.75);
}

.cc-pill {
  position: fixed;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  opacity: 0;
  will-change: transform, opacity;
  transition: opacity 160ms ease;
}

.cc-pill.is-visible {
  opacity: 1;
}

.cc-pill-badge {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%) scale(0.45);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 11px;
  border-radius: 9999px;
  background: var(--color-accent);
  color: var(--color-accent-contrast);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  box-shadow: 0 10px 26px -8px color-mix(in srgb, var(--color-accent) 55%, transparent),
    0 0 0 1px color-mix(in srgb, var(--color-accent-contrast) 18%, transparent);
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

.cc-pill.is-visible .cc-pill-badge {
  transform: translate(-50%, -50%) scale(1);
}

.cc-pill.is-visible.is-pressed .cc-pill-badge {
  transform: translate(-50%, -50%) scale(0.9);
}
`;

export default CustomCursor;
