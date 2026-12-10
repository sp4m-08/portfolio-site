// Hairline UI · copy-button · MIT License
// Copyright (c) 2026 Hairline UI · https://hairlineui.com/license#components

import * as React from "react";
import { Copy } from "lucide-react";
import { TextMorph } from "./text-morph";
import {
  EASE_OUT,
  INTERACTION_FOCUS,
  INTERACTION_PRESS,
  interactionIcon,
  useInteractionReducedMotion,
} from "./ui-interaction-motion";

const SIZES = {
  xs: { square: "size-6", pill: "h-7 pl-2.5 pr-3 text-[11px]", icon: 12, gap: 5 },
  sm: { square: "size-7", pill: "h-8 pl-2.5 pr-3 text-[12px]", icon: 13, gap: 6 },
  md: { square: "size-9", pill: "h-9 pl-3.5 pr-4 text-[13px]", icon: 15, gap: 7 },
};

const TONES = {
  secondary:
    "bg-[var(--color-surface)] text-[var(--color-foreground)] shadow-[inset_0_0_0_1px_var(--color-border)] hover:border-[var(--color-accent)]",
  outline:
    "bg-transparent text-[var(--color-foreground)] shadow-[inset_0_0_0_1px_var(--color-border)] hover:bg-[var(--color-surface)]",
  ghost:
    "bg-transparent text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-foreground)]",
  dark:
    "bg-white/5 text-[#E5E7EB] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:shadow-[inset_0_0_0_1px_#60A5FA]",
};

const ERROR_TONE =
  "bg-red-500/10 text-red-600 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-red-500)_30%,transparent)] dark:text-red-400";

function writeClipboard(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return new Promise((resolve, reject) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    if (ok) resolve();
    else reject(new Error("Copy was refused"));
  });
}

function DrawnCheck({ drawn, reduced }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-full">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        style={{
          strokeDashoffset: drawn ? 0 : 1,
          transition: reduced
            ? "none"
            : drawn
              ? `stroke-dashoffset 360ms ${EASE_OUT} 70ms`
              : "stroke-dashoffset 0ms linear 300ms",
        }}
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-full">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.75v3.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="8" cy="11" r="1" fill="currentColor" />
    </svg>
  );
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  errorLabel = "Failed",
  showLabel = false,
  timeoutMs = 2000,
  variant = "ghost",
  size = "sm",
  onCopySuccess,
  onCopyError,
  className = "",
  disabled,
  onClick,
  ...props
}) {
  const reduced = useInteractionReducedMotion();
  const ref = React.useRef(null);
  const [state, setState] = React.useState("idle");
  const [stamp, setStamp] = React.useState(0);

  React.useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), timeoutMs);
    return () => window.clearTimeout(timer);
  }, [state, stamp, timeoutMs]);

  React.useEffect(() => {
    if (state !== "error" || reduced) return;
    ref.current?.animate?.(
      [
        { transform: "none" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(-2px)" },
        { transform: "none" },
      ],
      { duration: 380, easing: "ease-out" }
    );
  }, [state, stamp, reduced]);

  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || disabled || !text) return;
    setState("copied");
    setStamp((n) => n + 1);
    writeClipboard(text).then(
      () => onCopySuccess?.(text),
      (error) => {
        setState("error");
        setStamp((n) => n + 1);
        onCopyError?.(error);
      }
    );
  };

  const s = SIZES[size];
  const current = state === "copied" ? copiedLabel : state === "error" ? errorLabel : label;

  return (
    <>
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        onClick={handleClick}
        aria-label={showLabel ? undefined : label}
        data-state={state}
        className={`relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-lg font-mono font-medium cursor-pointer disabled:cursor-default disabled:opacity-45 ${INTERACTION_PRESS} ${INTERACTION_FOCUS} ${
          state === "error" ? ERROR_TONE : TONES[variant]
        } ${showLabel ? s.pill : s.square} ${className}`}
        {...props}
      >
        <span
          aria-hidden="true"
          className="relative shrink-0"
          style={{ width: s.icon, height: s.icon }}
        >
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={interactionIcon(state === "idle", reduced)}
          >
            <Copy size={s.icon} strokeWidth={1.75} />
          </span>
          <span
            className="absolute inset-0 text-emerald-500 dark:text-emerald-400"
            style={interactionIcon(state === "copied", reduced)}
          >
            <DrawnCheck drawn={state === "copied"} reduced={reduced} />
          </span>
          <span
            className="absolute inset-0"
            style={interactionIcon(state === "error", reduced)}
          >
            <AlertIcon />
          </span>
        </span>
        {showLabel && <TextMorph style={{ marginLeft: s.gap }}>{current}</TextMorph>}
      </button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : current}
      </span>
    </>
  );
}

export default CopyButton;
