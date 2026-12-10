import * as React from "react";
import { useTheme } from "../../context/useTheme";
import { INTERACTION_FOCUS, INTERACTION_PRESS, useInteractionReducedMotion } from "./ui-interaction-motion";

const EASE_LAMP = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Interactive pendant lamp theme toggle:
 * - Lit ("light" mode): warm amber tungsten filament glow + soft downward light cone.
 * - Unlit ("dark" mode): filament dims cleanly and cone retracts; clicking pulls the
 *   cord slightly and radiates a View Transition illumination circle from the lamp.
 */
export function LampToggle({
  compact = false,
  surface = "surface",
  labelClassName = "",
  className = "",
  ...props
}) {
  const { theme, toggleTheme } = useTheme();
  const reduced = useInteractionReducedMotion();
  const btnRef = React.useRef(null);
  const [pulling, setPulling] = React.useState(false);
  const pullTimerRef = React.useRef(0);
  const uid = React.useId().replace(/:/g, "");

  const isLit = theme !== "dark";

  React.useEffect(() => () => window.clearTimeout(pullTimerRef.current), []);

  const handleToggle = () => {
    if (!reduced) {
      window.clearTimeout(pullTimerRef.current);
      setPulling(true);
      pullTimerRef.current = window.setTimeout(() => setPulling(false), 340);
    }
    toggleTheme(btnRef.current);
  };

  const bgTone =
    surface === "background"
      ? "bg-[var(--color-background)]"
      : "bg-[var(--color-surface)]";

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleToggle}
      aria-label={isLit ? "Turn lamp off (switch to dark mode)" : "Turn lamp on (switch to light mode)"}
      aria-pressed={!isLit}
      data-lit={isLit ? "true" : "false"}
      className={`group relative inline-flex min-h-[44px] items-center gap-2 overflow-hidden rounded-lg border border-[var(--color-border)] ${bgTone} px-3 text-[13px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)] ${INTERACTION_PRESS} ${INTERACTION_FOCUS} ${className}`}
      style={{
        boxShadow: isLit
          ? "inset 0 1px 0 rgba(255,255,255,0.65), 0 0 18px -6px rgba(245, 158, 11, 0.28)"
          : "inset 0 1px 0 rgba(255,255,255,0.06)",
      }}
      {...props}
    >
      {/* Subtle ambient warmth wash across the pill background when lit */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 22px 48%, rgba(245, 158, 11, 0.2), rgba(251, 191, 36, 0.05) 55%, transparent 80%)",
          opacity: isLit ? 1 : 0,
          transition: reduced ? "none" : `opacity 420ms ${EASE_LAMP}`,
        }}
      />

      {/* Pendant lamp + filament bulb + light cone + animated pull cord */}
      <span className="relative z-10 flex size-6 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="size-6 overflow-visible"
        >
          <defs>
            <linearGradient id={`${uid}-cone`} x1="14" y1="14" x2="14" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.62" />
              <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient glow halo behind the bulb */}
          <circle
            cx="13"
            cy="15.5"
            r="8.5"
            fill={`url(#${uid}-halo)`}
            style={{
              transformOrigin: "13px 15.5px",
              transform: isLit ? "scale(1)" : "scale(0.35)",
              opacity: isLit ? 0.9 : 0,
              transition: reduced
                ? "none"
                : `opacity 380ms ${EASE_LAMP}, transform 420ms ${EASE_LAMP}`,
            }}
          />

          {/* Soft downward illumination cone */}
          <path
            d="M8.6 14.4H17.4L22.5 26H3.5L8.6 14.4Z"
            fill={`url(#${uid}-cone)`}
            style={{
              transformOrigin: "13px 14px",
              transform: isLit ? "scaleY(1) scaleX(1)" : "scaleY(0.4) scaleX(0.75)",
              opacity: isLit ? 1 : 0,
              transition: reduced
                ? "none"
                : `opacity 360ms ${EASE_LAMP}, transform 420ms ${EASE_LAMP}`,
            }}
          />

          {/* Ceiling drop stem */}
          <line
            x1="13"
            y1="1.5"
            x2="13"
            y2="6.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />

          {/* Glowing bulb */}
          <circle
            cx="13"
            cy="15.1"
            r="2.65"
            style={{
              fill: isLit ? "#FDE047" : "rgba(148, 163, 184, 0.25)",
              stroke: isLit ? "#F59E0B" : "currentColor",
              strokeOpacity: isLit ? 1 : 0.45,
              strokeWidth: "1.1",
              transition: reduced
                ? "none"
                : `fill 320ms ${EASE_LAMP}, stroke 320ms ${EASE_LAMP}, stroke-opacity 320ms ${EASE_LAMP}`,
            }}
          />

          {/* Architectural pendant shade */}
          <path
            d="M10.2 6.8C10.2 5.9 10.9 5.3 11.8 5.3H14.2C15.1 5.3 15.8 5.9 15.8 6.8L18.9 13.7C19.15 14.25 18.75 14.8 18.15 14.8H7.85C7.25 14.8 6.85 14.25 7.1 13.7L10.2 6.8Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
            style={{
              fill: isLit ? "var(--color-foreground)" : "var(--color-surface)",
              transition: reduced ? "none" : `fill 300ms ${EASE_LAMP}`,
            }}
          />

          {/* Warm rim catchlight on inside lip */}
          <line
            x1="8.6"
            y1="14.2"
            x2="17.4"
            y2="14.2"
            stroke="#FDE68A"
            strokeWidth="1.2"
            strokeLinecap="round"
            style={{
              opacity: isLit ? 0.9 : 0,
              transition: reduced ? "none" : `opacity 300ms ${EASE_LAMP}`,
            }}
          />

          {/* Pull cord + bead */}
          <g
            style={{
              transformOrigin: "17.4px 14.4px",
              transform: pulling ? "translateY(2.6px)" : "translateY(0px)",
              transition: reduced
                ? "none"
                : pulling
                  ? `transform 110ms ${EASE_LAMP}`
                  : "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <line
              x1="17.6"
              y1="14.6"
              x2="17.6"
              y2="21.2"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
            <circle
              cx="17.6"
              cy="22.1"
              r="1.35"
              fill={isLit ? "#F59E0B" : "currentColor"}
              style={{
                transition: reduced ? "none" : `fill 280ms ${EASE_LAMP}`,
              }}
            />
          </g>
        </svg>
      </span>

      {!compact && (
        <span className={`relative z-10 text-[12.5px] ${labelClassName}`}>
          {isLit ? "Lights on" : "Lights off"}
        </span>
      )}
    </button>
  );
}

export default LampToggle;
