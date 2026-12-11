import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Code2, Link as LinkIcon, Zap } from "lucide-react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

/**
 * Immersive edge-less Radial Orbital Timeline rendered directly in section space.
 * Adapts to Light/Dark theme tokens, scales orbit radius smoothly across mobile and
 * wide desktop viewports, drives 60fps transforms via rAF without state churn, and
 * pauses automatically off-screen, on tab hide, or on node hover/focus.
 */
export default function RadialOrbitalTimeline({
  timelineData = [],
  centerImage = "/orbit-center.jpg",
  centerAlt = "Kisuke Urahara centerpiece",
  onSelectProject,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [radius, setRadius] = useState(230);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);

  const containerRef = useRef(null);
  const orbitRef = useRef(null);
  const nodeRefs = useRef({});
  const angleRef = useRef(0);
  const targetAngleRef = useRef(null);
  const expandedIdRef = useRef(null);
  const radiusRef = useRef(230);
  const inViewRef = useRef(true);
  const hoverPausedRef = useRef(false);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    expandedIdRef.current = expandedId;
  }, [expandedId]);

  useEffect(() => {
    radiusRef.current = radius;
  }, [radius]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseMq = window.matchMedia("(pointer: coarse)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      setReducedMotion(mq.matches);
      setCoarsePointer(coarseMq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    coarseMq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      coarseMq.removeEventListener("change", sync);
    };
  }, []);

  const paintNodes = useCallback(
    (angleDeg, activeId) => {
      const total = timelineData.length || 1;
      const r = radiusRef.current;

      for (let i = 0; i < timelineData.length; i++) {
        const item = timelineData[i];
        const el = nodeRefs.current[item.id];
        if (!el) continue;

        const deg = ((i / total) * 360 + angleDeg) % 360;
        const rad = (deg * Math.PI) / 180;
        const x = (r * Math.cos(rad)).toFixed(1);
        const y = (r * Math.sin(rad)).toFixed(1);
        const isExpanded = activeId === item.id;
        const z = String(isExpanded ? 200 : Math.round(100 + 50 * Math.cos(rad)));
        const op = (
          isExpanded
            ? 1
            : Math.max(0.48, Math.min(1, 0.48 + 0.52 * ((1 + Math.sin(rad)) / 2)))
        ).toFixed(2);
        const tf = `translate3d(${x}px, ${y}px, 0)`;

        const cache = el.__orbit || (el.__orbit = {});
        if (cache.tf !== tf) {
          cache.tf = tf;
          el.style.transform = tf;
        }
        if (cache.z !== z) {
          cache.z = z;
          el.style.zIndex = z;
        }
        if (cache.op !== op) {
          cache.op = op;
          el.style.opacity = op;
        }
      }
    },
    [timelineData]
  );

  // Scale orbit cleanly to phones, tablets, and wide desktop screens
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 560;
      const horizMargin = w < 640 ? 104 : w < 1024 ? 160 : 220;
      const vertMargin = w < 640 ? 128 : 150;
      const cap = w < 640 ? 142 : w < 1024 ? 225 : 275;
      const maxFit = Math.floor(Math.min(w - horizMargin, h - vertMargin) / 2);
      const nextRadius = Math.min(cap, Math.max(106, maxFit));

      radiusRef.current = nextRadius;
      setRadius((prev) => (prev === nextRadius ? prev : nextRadius));
      paintNodes(angleRef.current, expandedIdRef.current);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    return () => ro.disconnect();
  }, [paintNodes]);

  // Smooth rAF orbit + centering glide
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let raf = 0;
    let last = performance.now();

    const step = (now) => {
      raf = 0;
      if (!inViewRef.current || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      let keepRunning = false;
      const target = targetAngleRef.current;

      if (target !== null) {
        if (reducedMotionRef.current) {
          angleRef.current = target;
          targetAngleRef.current = null;
        } else {
          const diff = ((target - angleRef.current + 540) % 360) - 180;
          if (Math.abs(diff) < 0.25) {
            angleRef.current = target;
            targetAngleRef.current = null;
          } else {
            angleRef.current += diff * Math.min(1, dt * 8.5);
            keepRunning = true;
          }
        }
      } else if (
        expandedIdRef.current === null &&
        !hoverPausedRef.current &&
        !reducedMotionRef.current
      ) {
        angleRef.current = (angleRef.current + dt * 7.2) % 360;
        keepRunning = true;
      }

      paintNodes(angleRef.current, expandedIdRef.current);

      if (keepRunning) {
        raf = requestAnimationFrame(step);
      }
    };

    const wake = () => {
      if (raf || !inViewRef.current || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inViewRef.current = entry.isIntersecting;
              if (inViewRef.current) wake();
              else if (raf) {
                cancelAnimationFrame(raf);
                raf = 0;
              }
            },
            { rootMargin: "140px" }
          )
        : null;

    if (io) io.observe(container);

    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!document.hidden) {
        wake();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    paintNodes(angleRef.current, expandedIdRef.current);
    wake();

    container.__wakeOrbit = wake;

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      delete container.__wakeOrbit;
    };
  }, [paintNodes]);

  useEffect(() => {
    if (expandedId === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setExpandedId(null);
        targetAngleRef.current = null;
        containerRef.current?.__wakeOrbit?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expandedId]);

  const toggleItem = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      targetAngleRef.current = null;
      expandedIdRef.current = null;
      containerRef.current?.__wakeOrbit?.();
      return;
    }

    const total = timelineData.length || 1;
    const nodeIndex = timelineData.findIndex((item) => item.id === id);
    const targetAngle = 270 - (nodeIndex / total) * 360;
    targetAngleRef.current = targetAngle;
    expandedIdRef.current = id;
    setExpandedId(id);
    containerRef.current?.__wakeOrbit?.();
  };

  const handleBackgroundClick = (e) => {
    if (
      e.target === containerRef.current ||
      e.target === orbitRef.current
    ) {
      if (expandedId !== null) {
        setExpandedId(null);
        targetAngleRef.current = null;
        expandedIdRef.current = null;
        containerRef.current?.__wakeOrbit?.();
      }
    }
  };

  const activeItem = timelineData.find((item) => item.id === expandedId) || null;
  const relatedSet = new Set(activeItem?.relatedIds ?? []);

  const ringSize = radius * 2;
  const innerRingSize = Math.round(ringSize * 0.64);
  const outerHaloSize = Math.round(ringSize * 1.24);

  return (
    <div
      ref={containerRef}
      onClick={handleBackgroundClick}
      className="relative flex h-[590px] sm:h-[650px] lg:h-[710px] w-full flex-col items-center justify-center select-none"
    >
      {/* Seamless radial Cobalt glow bleeding softly into section space (no box border) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(min(680px, 85vw) circle at 50% 48%, color-mix(in srgb, var(--color-accent) 13%, transparent), transparent 72%)",
        }}
      />

      <div
        ref={orbitRef}
        className="relative flex h-full w-full items-center justify-center"
      >
        {/* Hairline schematic axes extending gently beyond the orbital ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-[min(92vw,760px)] bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-px h-[min(90%,600px)] bg-gradient-to-b from-transparent via-[var(--color-border)] to-transparent"
        />

        {/* Ambient outer orbit halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full border border-[var(--color-border)]/45 transition-[width,height] duration-300"
          style={{ width: outerHaloSize, height: outerHaloSize }}
        />

        {/* Primary orbital track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full border border-[var(--color-foreground)]/20 transition-[width,height] duration-300"
          style={{ width: ringSize, height: ringSize }}
        />

        {/* Inner dashed calibration ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full border border-dashed border-[var(--color-foreground)]/12 transition-[width,height] duration-300"
          style={{ width: innerRingSize, height: innerRingSize }}
        />

        {/* Central orbital hub */}
        {centerImage ? (
          <div className="pointer-events-none relative z-10 flex h-24 w-24 sm:h-32 sm:w-32 items-center justify-center">
            {!reducedMotion && !coarsePointer && (
              <>
                <span className="absolute h-26 w-26 sm:h-36 sm:w-36 animate-ping rounded-full border border-[var(--color-accent)]/30 opacity-45" />
                <span
                  className="absolute h-32 w-32 sm:h-44 sm:w-44 animate-ping rounded-full border border-[var(--color-accent)]/15 opacity-30"
                  style={{ animationDelay: "0.6s" }}
                />
              </>
            )}

            {/* Lightweight pure-CSS ambient glow around centerpiece */}
            <span
              aria-hidden="true"
              className="absolute -inset-4 rounded-full opacity-75"
              style={{
                background:
                  "radial-gradient(circle, color-mix(in srgb, var(--color-accent) 18%, transparent) 0%, transparent 70%)",
              }}
            />

            {/* Crisp centerpiece with feathered circular edge blur */}
            <img
              src={centerImage}
              alt={centerAlt}
              loading="lazy"
              decoding="async"
              className="relative h-full w-full rounded-full object-cover object-top grayscale contrast-110"
              style={{
                maskImage:
                  "radial-gradient(circle, black 56%, rgba(0,0,0,0.72) 76%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(circle, black 56%, rgba(0,0,0,0.72) 76%, transparent 100%)",
              }}
            />
          </div>
        ) : (
          <div className="pointer-events-none relative z-10 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] shadow-[0_0_40px_color-mix(in_srgb,var(--color-accent)_40%,transparent)]">
            {!reducedMotion && !coarsePointer && (
              <>
                <span className="absolute h-22 w-22 sm:h-28 sm:w-28 animate-ping rounded-full border border-[var(--color-accent)]/35 opacity-55" />
                <span
                  className="absolute h-28 w-28 sm:h-36 sm:w-36 animate-ping rounded-full border border-[var(--color-accent)]/20 opacity-35"
                  style={{ animationDelay: "0.6s" }}
                />
              </>
            )}
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[var(--color-background)] font-mono text-[11px] font-bold tracking-tight text-[var(--color-foreground)] shadow-sm">
              SR
            </div>
          </div>
        )}

        {/* Orbiting project nodes */}
        {timelineData.map((item) => {
          const isExpanded = expandedId === item.id;
          const isRelated = !isExpanded && relatedSet.has(item.id);
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              ref={(el) => {
                nodeRefs.current[item.id] = el;
              }}
              className="absolute will-change-transform"
            >
              <div className="relative flex flex-col items-center">
                {/* Node aura */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                    isRelated && !reducedMotion ? "animate-pulse" : ""
                  }`}
                  style={{
                    width: `${Math.round(item.energy * 0.36 + 48)}px`,
                    height: `${Math.round(item.energy * 0.36 + 48)}px`,
                    background: isExpanded
                      ? "radial-gradient(circle, color-mix(in srgb, var(--color-accent) 42%, transparent) 0%, transparent 72%)"
                      : "radial-gradient(circle, color-mix(in srgb, var(--color-accent) 18%, transparent) 0%, transparent 72%)",
                  }}
                />

                <button
                  type="button"
                  data-cursor="Inspect"
                  data-orbital-node={item.id}
                  aria-expanded={isExpanded}
                  aria-label={`Inspect ${item.title} (${item.category})`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") hoverPausedRef.current = true;
                  }}
                  onPointerLeave={() => {
                    hoverPausedRef.current = false;
                    containerRef.current?.__wakeOrbit?.();
                  }}
                  onFocus={() => {
                    hoverPausedRef.current = true;
                  }}
                  onBlur={() => {
                    hoverPausedRef.current = false;
                    containerRef.current?.__wakeOrbit?.();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleItem(item.id);
                  }}
                  className={`relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border-2 shadow-sm transition-[transform,background-color,border-color,color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] ${
                    isExpanded
                      ? "scale-115 border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-contrast)] shadow-[0_0_26px_color-mix(in_srgb,var(--color-accent)_50%,transparent)]"
                      : isRelated
                        ? "border-[var(--color-accent)] bg-[var(--color-surface)] text-[var(--color-accent)]"
                        : "border-[var(--color-foreground)]/25 bg-[var(--color-background)] text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                </button>

                <span
                  className={`pointer-events-none absolute top-12 sm:top-14 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[10.5px] sm:text-xs tracking-wide transition-colors duration-300 ${
                    isExpanded
                      ? "bg-[var(--color-foreground)] text-[var(--color-background)] font-semibold shadow-sm"
                      : "bg-[var(--color-background)]/85 text-[var(--color-foreground)]"
                  }`}
                >
                  {item.title}
                </span>

                {/* Active inspection card */}
                {isExpanded && (
                  <Card
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-[60px] sm:top-[76px] left-1/2 z-[210] w-[min(19.5rem,calc(100vw-2rem))] sm:w-[21.5rem] -translate-x-1/2 overflow-visible border-[var(--color-border)] bg-[var(--color-background)]/95 text-[var(--color-foreground)] shadow-2xl"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-3 left-1/2 h-3 w-px -translate-x-1/2 bg-[var(--color-accent)]/60"
                    />
                    <CardHeader className="p-4 sm:p-5 pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge className="px-2 py-0.5 font-mono text-[10px] tracking-wider bg-[var(--color-accent)] text-[var(--color-accent-contrast)]">
                          {item.category}
                        </Badge>
                        <span className="font-mono text-[11px] text-[var(--color-muted)]">
                          {item.date}
                        </span>
                      </div>
                      <CardTitle className="mt-2 text-sm sm:text-base text-[var(--color-foreground)]">
                        {item.fullTitle || item.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-4 sm:p-5 pt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                      <p>{item.content}</p>

                      <div className="mt-3 border-t border-[var(--color-border)] pt-2.5">
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1 font-mono text-[var(--color-muted)]">
                            <Zap
                              size={11}
                              className="text-[var(--color-accent)]"
                              aria-hidden="true"
                            />
                            Systems Depth
                          </span>
                          <span className="font-mono font-semibold text-[var(--color-foreground)]">
                            {item.energy}%
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
                          <div
                            className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#0EA5E9]"
                            style={{ width: `${item.energy}%` }}
                          />
                        </div>
                      </div>

                      {item.relatedIds?.length > 0 && (
                        <div className="mt-3 border-t border-[var(--color-border)] pt-2.5">
                          <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                            <LinkIcon size={10} aria-hidden="true" />
                            <span>Connected Systems</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {item.relatedIds.map((relatedId) => {
                              const rel = timelineData.find((i) => i.id === relatedId);
                              if (!rel) return null;
                              return (
                                <Button
                                  key={relatedId}
                                  variant="outline"
                                  size="sm"
                                  className="h-7 rounded-md px-2 font-mono text-[11px]"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleItem(relatedId);
                                  }}
                                >
                                  <span>{rel.title}</span>
                                  <ArrowRight
                                    size={10}
                                    className="ml-1 opacity-75"
                                    aria-hidden="true"
                                  />
                                </Button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {item.project && onSelectProject && (
                        <div className="mt-3 border-t border-[var(--color-border)] pt-3">
                          <Button
                            size="sm"
                            className="min-h-[38px] w-full rounded-lg text-xs font-semibold"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectProject(item.project);
                            }}
                          >
                            <Code2 size={13} className="mr-1.5" aria-hidden="true" />
                            Inspect Code
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle centered micro-cue integrated into section baseline */}
      <div
        className={`pointer-events-none mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 text-center font-mono text-[10.5px] uppercase tracking-wider text-[var(--color-muted)] transition-opacity duration-200 ${
          activeItem ? "opacity-0" : "opacity-100"
        }`}
      >
        <span>Click any orbiting node to lock &amp; inspect</span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span>{timelineData.length} interconnected systems</span>
      </div>
    </div>
  );
}
