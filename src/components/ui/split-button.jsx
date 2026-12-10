// Hairline UI · split-button · MIT License
// Copyright (c) 2026 Hairline UI · https://hairlineui.com/license#components

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { TextMorph } from "./text-morph";
import {
  INTERACTION_FOCUS,
  interactionIcon,
  useInteractionReducedMotion,
} from "./ui-interaction-motion";

const EASE = "cubic-bezier(0.16,1,0.3,1)";
const UI = "cubic-bezier(0.23,1,0.32,1)";
const OPEN = 280;
const CLOSE = 200;
const ROW_H = 36;

const variantStyles = {
  primary: {
    container: "bg-[var(--color-foreground)] text-[var(--color-background)]",
    action: "hover:opacity-90 text-[var(--color-background)]",
    trigger: "hover:opacity-90 text-[var(--color-background)]",
    divider: "bg-[var(--color-background)]/25",
  },
  secondary: {
    container:
      "bg-[var(--color-surface)] text-[var(--color-foreground)] shadow-[inset_0_0_0_1px_var(--color-border)] hover:shadow-[inset_0_0_0_1px_var(--color-accent)]",
    action: "hover:bg-[var(--color-foreground)]/5 text-[var(--color-foreground)]",
    trigger: "hover:bg-[var(--color-foreground)]/5 text-[var(--color-foreground)]",
    divider: "bg-[var(--color-border)]",
  },
};

const sizeStyles = {
  sm: {
    height: "h-8 text-[12px] rounded-lg",
    actionPad: "pl-3 pr-2 gap-1.5",
    triggerPad: "px-2",
    iconSize: 13,
  },
  md: {
    height: "min-h-[44px] text-[13px] rounded-lg",
    actionPad: "pl-3 pr-2.5 gap-1.5",
    triggerPad: "px-2.5",
    iconSize: 14,
  },
};

export function SplitButton({
  label,
  icon,
  onClick,
  menuItems = [],
  variant = "secondary",
  size = "md",
  disabled = false,
  loading = false,
  menuLabel = "More options",
  panelWidth = 224,
  className = "",
}) {
  const reduced = useInteractionReducedMotion();
  const [phase, setPhase] = React.useState("closed");
  const [box, setBox] = React.useState({ left: 0, top: 0, width: 0, height: 44 });
  const [wrapW, setWrapW] = React.useState(220);
  const [panelH, setPanelH] = React.useState(0);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const wrapRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const timer = React.useRef(0);

  const v = variantStyles[variant] || variantStyles.secondary;
  const s = sizeStyles[size] || sizeStyles.md;
  const inert = disabled || loading;
  const mounted = phase !== "closed";
  const expanded = phase === "open";

  const openMenu = () => {
    const wrap = wrapRef.current;
    const trigger = triggerRef.current;
    if (!wrap || !trigger) return;
    window.clearTimeout(timer.current);
    const a = trigger.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    setBox({
      left: a.left - w.left,
      top: a.top - w.top,
      width: a.width,
      height: a.height,
    });
    setWrapW(w.width);
    setActiveIndex(0);
    setPhase(reduced ? "open" : "opening");
  };

  const closeMenu = React.useCallback(
    (refocus = true) => {
      window.clearTimeout(timer.current);
      if (refocus) triggerRef.current?.focus({ preventScroll: true });
      if (reduced) {
        setPhase("closed");
        return;
      }
      setPhase("closing");
      timer.current = window.setTimeout(() => {
        setPhase("closed");
      }, CLOSE);
    },
    [reduced]
  );

  React.useEffect(() => {
    if (phase !== "opening") return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPhase("open"));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [phase]);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  React.useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const measure = () => setPanelH(panel.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [menuItems, mounted]);

  React.useEffect(() => {
    if (!mounted || phase === "closing") return;
    const onPointerDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) closeMenu(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [mounted, phase, closeMenu]);

  const handleKeyDown = (e) => {
    if (!mounted || phase === "closing") {
      if (e.key === "ArrowDown" && document.activeElement === triggerRef.current) {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < menuItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : menuItems.length - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(menuItems.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const current = menuItems[activeIndex];
      if (current && !current.disabled) {
        closeMenu(true);
        current.onSelect();
      }
    }
  };

  const menuWidth = Math.max(panelWidth, wrapW);
  const targetLeft = Math.min(0, box.left + box.width - menuWidth);
  const targetTop = box.top + box.height + 6;

  return (
    <div
      ref={wrapRef}
      onKeyDown={handleKeyDown}
      className={`relative isolate inline-flex select-none items-stretch transition-[scale,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] has-[button:active:not(:disabled)]:scale-[0.98] motion-reduce:transition-none ${s.height} ${v.container} ${
        disabled ? "opacity-45" : ""
      } ${className}`}
    >
      <button
        type="button"
        disabled={inert}
        onClick={() => {
          if (!inert) onClick?.();
        }}
        aria-busy={loading || undefined}
        className={`relative inline-flex items-center justify-center whitespace-nowrap rounded-l-lg font-medium transition-colors duration-200 cursor-pointer disabled:cursor-default ${s.actionPad} ${v.action} ${INTERACTION_FOCUS}`}
      >
        <span
          aria-hidden="true"
          className="relative flex shrink-0 items-center justify-center"
          style={{
            width: icon || loading ? s.iconSize : 0,
            height: s.iconSize,
            transition: reduced ? "none" : `width 380ms ${EASE}`,
          }}
        >
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={interactionIcon(!loading, reduced)}
          >
            {icon}
          </span>
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={interactionIcon(loading, reduced)}
          >
            <span
              className={`size-3 rounded-full border-[1.5px] border-current border-t-transparent ${
                loading ? "animate-spin" : ""
              }`}
            />
          </span>
        </span>
        <TextMorph>{label}</TextMorph>
      </button>

      <span aria-hidden="true" className={`w-px my-2 self-stretch ${v.divider}`} />

      <button
        ref={triggerRef}
        type="button"
        disabled={inert}
        onClick={(e) => {
          e.stopPropagation();
          if (inert) return;
          if (mounted && phase !== "closing") closeMenu(false);
          else openMenu();
        }}
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={mounted && phase !== "closing"}
        className={`relative inline-flex items-center justify-center rounded-r-lg transition-colors duration-200 cursor-pointer disabled:cursor-default ${s.triggerPad} ${v.trigger} ${INTERACTION_FOCUS}`}
      >
        <ChevronDown
          size={s.iconSize}
          strokeWidth={1.75}
          style={{
            transform: mounted && phase !== "closing" ? "rotate(180deg)" : "none",
            transition: reduced ? "none" : `transform 300ms ${EASE}`,
          }}
        />
      </button>

      {mounted && (
        <div
          role="menu"
          aria-label={menuLabel}
          className="absolute z-50 overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]"
          style={{
            top: targetTop,
            left: expanded ? targetLeft : box.left,
            width: expanded ? menuWidth : box.width,
            height: expanded ? panelH : box.height,
            borderRadius: expanded ? 12 : 8,
            opacity: expanded ? 1 : 0,
            boxShadow:
              "0 14px 32px -12px rgba(0,0,0,0.28), 0 0 0 1px var(--color-border)",
            transition: reduced
              ? "none"
              : phase === "closing"
                ? `width ${CLOSE}ms ${UI}, height ${CLOSE}ms ${UI}, left ${CLOSE}ms ${UI}, border-radius ${CLOSE}ms ${UI}, opacity ${CLOSE}ms ${UI}`
                : `width ${OPEN}ms ${UI}, height ${OPEN}ms ${UI}, left ${OPEN}ms ${UI}, border-radius ${OPEN}ms ${UI}, opacity 160ms ${UI}`,
          }}
        >
          <div
            ref={panelRef}
            inert={!expanded ? true : undefined}
            className="relative p-1"
            style={{
              width: menuWidth,
              opacity: expanded ? 1 : 0,
              transition: reduced
                ? "none"
                : expanded
                  ? `opacity 180ms ${EASE} 60ms`
                  : "opacity 90ms ease-out",
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 top-1 h-9 rounded-[8px] bg-[var(--color-surface)]"
              style={{
                transform: `translateY(${activeIndex * ROW_H}px)`,
                opacity: activeIndex >= 0 && menuItems.length > 0 ? 1 : 0,
                transition: reduced ? "none" : `transform 160ms ${UI}`,
              }}
            />

            {menuItems.map((item, index) => {
              const isSelected = activeIndex === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onPointerEnter={() => !item.disabled && setActiveIndex(index)}
                  onClick={() => {
                    closeMenu(false);
                    item.onSelect();
                  }}
                  className={`relative z-10 flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 select-none text-left ${
                    isSelected
                      ? "text-[var(--color-foreground)] font-semibold"
                      : "text-[var(--color-muted)]"
                  } ${INTERACTION_FOCUS}`}
                >
                  {item.icon && (
                    <span className="inline-flex size-3.5 shrink-0 items-center justify-center text-[var(--color-accent)]">
                      {item.icon}
                    </span>
                  )}
                  <span className="truncate flex-1">{item.label}</span>
                  {item.hint && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                      {item.hint}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default SplitButton;
