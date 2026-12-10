// Hairline UI · hover-card · MIT License
// Copyright (c) 2026 Hairline UI · https://hairlineui.com/license#components

import * as React from "react";
import { createPortal } from "react-dom";
import { enterStyle, themeVars, useFloating, usePresence } from "./floating";
import { useInteractionReducedMotion } from "./ui-interaction-motion";

export function HoverCard({
  children,
  content,
  side = "top",
  align = "center",
  openDelay = 280,
  closeDelay = 240,
  width = 280,
  className = "",
}) {
  const reduced = useInteractionReducedMotion();
  const anchor = React.useRef(null);
  const surface = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef(0);
  const id = React.useId();
  const { mounted, shown } = usePresence(open, 160);
  const place = useFloating({
    open: mounted,
    anchor,
    floating: surface,
    side,
    align,
    offset: 8,
  });
  const [vars, setVars] = React.useState({});

  const later = (next, ms) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), ms);
  };

  const enter = (e) => {
    if (e.pointerType === "mouse") later(true, open ? 0 : openDelay);
  };
  const leave = (e) => {
    if (e.pointerType === "mouse") later(false, closeDelay);
  };

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  React.useLayoutEffect(() => {
    if (mounted) setVars(themeVars(anchor.current));
  }, [mounted]);

  return (
    <>
      <span
        ref={anchor}
        className="inline-flex"
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) {
            window.clearTimeout(timer.current);
            setOpen(true);
          }
        }}
        onBlur={(e) => {
          if (!surface.current?.contains(e.relatedTarget)) later(false, 0);
        }}
      >
        {React.cloneElement(children, {
          "aria-describedby": open ? id : children.props["aria-describedby"],
        })}
      </span>
      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={surface}
            id={id}
            role="tooltip"
            onPointerEnter={enter}
            onPointerLeave={leave}
            className={`fixed left-0 top-0 z-[75] max-w-[calc(100vw-16px)] rounded-2xl bg-[var(--color-background)] p-3.5 text-[13px] text-[var(--color-foreground)] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.28),0_0_0_1px_var(--color-border)] ${className}`}
            style={{
              ...vars,
              width,
              left: place.x,
              top: place.y,
              transformOrigin: place.origin,
              ...enterStyle(shown, place.side, reduced),
            }}
          >
            {content}
          </div>,
          document.body
        )}
    </>
  );
}

export default HoverCard;
