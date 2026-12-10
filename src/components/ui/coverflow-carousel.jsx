import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function CoverflowCarousel({
  slides,
  rotate = 42,
  depth = 0.58,
  perspective = 3.2,
  falloff = 0.56,
  fade = 0.1,
  cardWidth = "clamp(168px, 22vw, 240px)",
  gap = 0.08,
  loop = true,
  autoScroll = true,
  autoScrollSpeed = 0.75,
  showCaption = true,
  showPagination = true,
  showNavigation = true,
  renderSlide,
  label = "Technology stack carousel",
  className,
  cardClassName,
}) {
  const count = slides.length;

  const frameRef = React.useRef(null);
  const cardRefs = React.useRef([]);
  const posRef = React.useRef(0);
  const targetRef = React.useRef(0);
  const widthRef = React.useRef(0);
  const rafRef = React.useRef(null);
  const driftRafRef = React.useRef(null);
  const dragRef = React.useRef(null);
  const visibleRef = React.useRef(true);
  const startLoopRef = React.useRef(null);

  const [selected, setSelected] = React.useState(0);
  const selectedRef = React.useRef(0);

  const updateSelected = React.useCallback((idx) => {
    if (selectedRef.current !== idx) {
      selectedRef.current = idx;
      setSelected(idx);
    }
  }, []);

  const indexAt = React.useCallback(
    (pos) => ((Math.round(pos) % count) + count) % count,
    [count]
  );

  const paint = React.useCallback(() => {
    const width = widthRef.current;
    if (!width) return;
    const pitch = width * (1 + gap);
    const pos = posRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      let offset = index - pos;
      if (loop) {
        offset = ((offset % count) + count) % count;
        if (offset > count / 2) offset -= count;
      }

      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, falloff);
      const tilt = Math.min(rotate * ramp, 82) * Math.sign(offset);

      const edge = loop ? Math.min(1, Math.max(0, count / 2 - distance)) : 1;
      const opacity = Math.max(0, 1 - fade * distance) * edge;
      const opacityStr = opacity.toFixed(3);
      const zIndexStr = String(100 - Math.round(distance));
      const visStr = opacity <= 0.01 ? "hidden" : "visible";

      const cache = card.__cf || (card.__cf = {});
      if (!(visStr === "hidden" && cache.visibility === "hidden")) {
        const tx = -width / 2 + offset * pitch;
        const transformStr = `translate3d(${tx.toFixed(1)}px,0,${(-depth * width * ramp).toFixed(1)}px) rotateY(${(-tilt).toFixed(2)}deg)`;
        if (cache.transform !== transformStr) {
          cache.transform = transformStr;
          card.style.transform = transformStr;
        }
      }
      if (cache.opacity !== opacityStr) {
        cache.opacity = opacityStr;
        card.style.opacity = opacityStr;
      }
      if (cache.zIndex !== zIndexStr) {
        cache.zIndex = zIndexStr;
        card.style.zIndex = zIndexStr;
      }
      if (cache.visibility !== visStr) {
        cache.visibility = visStr;
        card.style.visibility = visStr;
      }
    });
  }, [count, depth, fade, falloff, gap, loop, rotate]);

  const settle = React.useCallback(
    (target) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (driftRafRef.current !== null) {
        cancelAnimationFrame(driftRafRef.current);
        driftRafRef.current = null;
      }
      targetRef.current = target;
      updateSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          startLoopRef.current?.();
          return;
        }
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [indexAt, paint, updateSelected]
  );

  const clamp = React.useCallback(
    (pos) => (loop ? pos : Math.max(0, Math.min(count - 1, pos))),
    [count, loop]
  );

  const goTo = React.useCallback(
    (index) => {
      const base = targetRef.current;
      const target = loop
        ? index + Math.round((base - index) / count) * count
        : index;
      settle(clamp(target));
    },
    [clamp, count, loop, settle]
  );

  const nudge = React.useCallback(
    (by) => {
      const base = rafRef.current !== null ? targetRef.current : posRef.current;
      settle(clamp(Math.round(base) + by));
    },
    [clamp, settle]
  );

  // Continuous infinite 60fps drift paused automatically when off-screen, hidden, or dragging
  React.useEffect(() => {
    if (!autoScroll || count <= 1) {
      startLoopRef.current = null;
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      startLoopRef.current = null;
      return;
    }

    let last = performance.now();
    const tick = (now) => {
      driftRafRef.current = null;
      if (
        !visibleRef.current ||
        document.hidden ||
        dragRef.current !== null ||
        rafRef.current !== null
      ) {
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      posRef.current = clamp(posRef.current + dt * autoScrollSpeed);
      targetRef.current = posRef.current;
      updateSelected(indexAt(posRef.current));
      paint();

      if (
        visibleRef.current &&
        !document.hidden &&
        dragRef.current === null &&
        rafRef.current === null
      ) {
        driftRafRef.current = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (
        driftRafRef.current !== null ||
        !visibleRef.current ||
        document.hidden ||
        dragRef.current !== null ||
        rafRef.current !== null
      ) {
        return;
      }
      last = performance.now();
      driftRafRef.current = requestAnimationFrame(tick);
    };

    startLoopRef.current = startLoop;

    const node = frameRef.current;
    const io =
      node && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const isVisible = entries.some((e) => e.isIntersecting);
              visibleRef.current = isVisible;
              if (isVisible) {
                startLoop();
              } else if (driftRafRef.current !== null) {
                cancelAnimationFrame(driftRafRef.current);
                driftRafRef.current = null;
              }
            },
            { rootMargin: "200px" }
          )
        : null;
    if (io && node) io.observe(node);

    const onVisibility = () => {
      if (document.hidden) {
        if (driftRafRef.current !== null) {
          cancelAnimationFrame(driftRafRef.current);
          driftRafRef.current = null;
        }
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();
    return () => {
      startLoopRef.current = null;
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (driftRafRef.current !== null) {
        cancelAnimationFrame(driftRafRef.current);
        driftRafRef.current = null;
      }
    };
  }, [autoScroll, autoScrollSpeed, clamp, count, indexAt, paint, updateSelected]);

  const onPointerDown = (event) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (driftRafRef.current !== null) {
      cancelAnimationFrame(driftRafRef.current);
      driftRafRef.current = null;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    targetRef.current = posRef.current;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      pos: posRef.current,
      v: 0,
      t: performance.now(),
      moved: false,
    };
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;

    const pitch = widthRef.current * (1 + gap);
    if (!pitch) return;

    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 4) drag.moved = true;

    const now = performance.now();
    const previous = posRef.current;
    posRef.current = clamp(drag.pos - dx / pitch);
    drag.v = ((posRef.current - previous) / Math.max(now - drag.t, 1)) * 1000;
    drag.t = now;

    updateSelected(indexAt(posRef.current));
    paint();
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const wasMoved = drag.moved;
    dragRef.current = null;
    if (!wasMoved) {
      startLoopRef.current?.();
      return;
    }
    const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
    settle(clamp(Math.round(posRef.current + carried)));
  };

  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      widthRef.current = card.offsetWidth;
      paint();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [paint]);

  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const active = slides[selected];

  return (
    <div
      className={cn("w-full", className)}
      style={{ "--cf-card": cardWidth }}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative">
        <div
          ref={frameRef}
          tabIndex={0}
          data-cursor="Drag"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudge(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              nudge(1);
            }
          }}
          className="cursor-grab overflow-hidden py-10 active:cursor-grabbing"
          style={{
            perspective: `calc(var(--cf-card) * ${perspective})`,
            touchAction: "pan-y",
          }}
        >
          <div
            className="relative select-none"
            style={{
              height: "var(--cf-card)",
              transformStyle: "preserve-3d",
            }}
          >
            {slides.map((slide, index) => (
              <div
                key={slide.id ?? index}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                onClick={() => {
                  if (index !== selected) goTo(index);
                }}
                className={cn(
                  "absolute left-1/2 top-0 aspect-square overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] shadow-md sm:shadow-xl will-change-transform cursor-pointer",
                  index === selected && "border-[var(--color-accent)]",
                  cardClassName
                )}
                style={{ width: "var(--cf-card)" }}
              >
                {renderSlide ? (
                  renderSlide(slide, index === selected)
                ) : (
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    draggable={false}
                    className="h-full w-full select-none object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {showNavigation && (
          <>
            <button
              type="button"
              aria-label="Previous technology"
              onClick={() => nudge(-1)}
              className="absolute left-2 sm:left-4 top-1/2 z-[150] -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/95 text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next technology"
              onClick={() => nudge(1)}
              className="absolute right-2 sm:right-4 top-1/2 z-[150] -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/95 text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {showCaption && active?.title && (
        <div className="mt-4 flex flex-col items-center px-4 text-center">
          <div className="w-full max-w-[340px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)]/95 px-5 py-4 shadow-sm">
            <p className="text-base font-semibold tracking-tight text-[var(--color-foreground)]">
              {active.title}
            </p>
            {active.subtitle && (
              <p className="mt-1 font-mono text-xs text-[var(--color-muted)]">
                {active.subtitle}
              </p>
            )}
            {active.meta && active.meta.length > 0 && (
              <dl className="mt-3.5 divide-y divide-[var(--color-border)] border-t border-[var(--color-border)] text-xs">
                {active.meta.map((row) => (
                  <div key={row.label} className="flex justify-between gap-4 py-2">
                    <dt className="font-mono text-[var(--color-muted)]">{row.label}</dt>
                    <dd className="text-right font-medium text-[var(--color-foreground)]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      )}

      {showPagination && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1">
          {slides.map((slide, index) => (
            <button
              key={slide.id ?? index}
              type="button"
              aria-label={`Inspect ${slide.title ?? `slide ${index + 1}`}`}
              aria-current={index === selected ? "true" : undefined}
              onClick={() => goTo(index)}
              className="inline-flex h-11 min-w-[28px] sm:w-8 items-center justify-center rounded-full"
            >
              <span
                className={cn(
                  "block h-2 w-2 rounded-full transition-[width,opacity,background-color]",
                  index === selected
                    ? "w-4 bg-[var(--color-accent)]"
                    : "bg-[var(--color-foreground)] opacity-25 hover:opacity-60"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
