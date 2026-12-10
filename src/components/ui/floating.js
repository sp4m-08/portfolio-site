// Hairline UI · floating · MIT License
// Copyright (c) 2026 Hairline UI · https://hairlineui.com/license#components

import * as React from "react";

const TOKENS = [
  "--color-background",
  "--color-surface",
  "--color-foreground",
  "--color-muted",
  "--color-border",
  "--color-accent",
  "--color-accent-contrast",
];

export function themeVars(anchor) {
  if (!anchor) return {};
  const style = getComputedStyle(anchor);
  const vars = {};
  for (const t of TOKENS) {
    const v = style.getPropertyValue(t);
    if (v) vars[t] = v;
  }
  return vars;
}

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" };

export function useFloating({
  open,
  anchor,
  point,
  floating,
  side = "bottom",
  align = "center",
  offset = 8,
  padding = 8,
}) {
  const [place, setPlace] = React.useState({
    x: -9999,
    y: -9999,
    side,
    origin: "center",
    ready: false,
  });

  React.useLayoutEffect(() => {
    if (!open) return;
    let frame = 0;
    const measure = () => {
      const el = floating.current;
      if (!el) return;
      const a = point
        ? { left: point.x, right: point.x, top: point.y, bottom: point.y, width: 0, height: 0 }
        : anchor?.current?.getBoundingClientRect();
      if (!a) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const room = {
        top: a.top - padding,
        bottom: vh - a.bottom - padding,
        left: a.left - padding,
        right: vw - a.right - padding,
      };
      const need = side === "top" || side === "bottom" ? h + offset : w + offset;
      const s =
        room[side] < need && room[OPPOSITE[side]] > room[side] ? OPPOSITE[side] : side;
      let x;
      let y;
      if (s === "top" || s === "bottom") {
        y = s === "bottom" ? a.bottom + offset : a.top - offset - h;
        x =
          align === "start"
            ? a.left
            : align === "end"
              ? a.right - w
              : a.left + a.width / 2 - w / 2;
        if (point) x = a.left;
      } else {
        x = s === "right" ? a.right + offset : a.left - offset - w;
        y =
          align === "start"
            ? a.top
            : align === "end"
              ? a.bottom - h
              : a.top + a.height / 2 - h / 2;
      }
      x = Math.max(padding, Math.min(vw - padding - w, x));
      y = Math.max(padding, Math.min(vh - padding - h, y));
      const ox =
        s === "left"
          ? "100%"
          : s === "right"
            ? "0%"
            : `${Math.max(0, Math.min(w, a.left + a.width / 2 - x))}px`;
      const oy =
        s === "top"
          ? "100%"
          : s === "bottom"
            ? "0%"
            : `${Math.max(0, Math.min(h, a.top + a.height / 2 - y))}px`;
      const next = {
        x: Math.round(x),
        y: Math.round(y),
        side: s,
        origin: `${ox} ${oy}`,
        ready: true,
      };
      setPlace((p) =>
        p.x === next.x &&
        p.y === next.y &&
        p.side === next.side &&
        p.origin === next.origin &&
        p.ready
          ? p
          : next
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    const ro = new ResizeObserver(schedule);
    if (floating.current) ro.observe(floating.current);
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, [open, anchor, point, floating, side, align, offset, padding]);

  return open ? place : { ...place, ready: false };
}

export function usePresence(open, exit = 160) {
  const [mounted, setMounted] = React.useState(open);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        setMounted(true);
        inner = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    const hideTimer = requestAnimationFrame(() => setShown(false));
    const timer = window.setTimeout(() => {
      setMounted(false);
      setShown(false);
    }, exit);
    return () => {
      cancelAnimationFrame(hideTimer);
      window.clearTimeout(timer);
    };
  }, [open, exit]);

  return { mounted: mounted || open, shown: open && shown };
}

export function enterStyle(
  shown,
  side,
  reduced,
  ease = "cubic-bezier(0.16,1,0.3,1)"
) {
  const d = 6;
  const shift =
    side === "top"
      ? `0 ${d}px`
      : side === "bottom"
        ? `0 -${d}px`
        : side === "left"
          ? `${d}px 0`
          : `-${d}px 0`;
  return {
    opacity: shown ? 1 : 0,
    translate: shown || reduced ? "0 0" : shift,
    scale: shown || reduced ? "1" : "0.96",
    filter: shown || reduced ? "blur(0px)" : "blur(4px)",
    transition: reduced
      ? "opacity 120ms ease-out"
      : shown
        ? `opacity 220ms ${ease}, translate 320ms ${ease}, scale 320ms ${ease}, filter 220ms ${ease}`
        : `opacity 140ms ${ease}, translate 180ms ${ease}, scale 180ms ${ease}, filter 140ms ${ease}`,
  };
}
