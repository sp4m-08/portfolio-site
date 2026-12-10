import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ArrowUpRight, LayoutGrid, Orbit, Code2 } from "lucide-react";
import CodeSnippetBox from "../components/CodeSnippetBox";
import { InteractiveGrid } from "../components/ui/interactive-grid";
import { LiquidTabs } from "../components/ui/liquid-tabs";
import { projects } from "../data/content";

const LazyProjectSolarSystem3D = lazy(
  () => import("../components/ProjectSolarSystem3D")
);

function SolarFallback() {
  return (
    <div className="flex h-[540px] w-full items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] font-mono text-xs uppercase tracking-wider text-[var(--color-muted)]">
      Initializing 3D orbit canvas...
    </div>
  );
}

export default function Projects({ onSelectProject }) {
  const [viewMode, setViewMode] = useState("solar");
  const [canvasReady, setCanvasReady] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (canvasReady || viewMode !== "solar") return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setCanvasReady(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setCanvasReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [canvasReady, viewMode]);

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative overflow-hidden border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-20 sm:px-8 sm:py-28 text-[var(--color-foreground)]"
    >
      <InteractiveGrid
        cellSize={52}
        strokeOpacity={0.04}
        className="z-0 [mask-image:radial-gradient(760px_circle_at_50%_18%,white_18%,transparent_82%)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-semibold tracking-[-0.03em] leading-[1.06]">
              Selected Work
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--color-muted)]">
              Five hardware and distributed systems projects spanning ESP32 FreeRTOS firmware, computer vision, and Go or Node backends.
            </p>
          </div>

          {/* View Mode Switcher */}
          <LiquidTabs
            label="Project display mode"
            value={viewMode}
            onValueChange={setViewMode}
            size="md"
            tabs={[
              {
                value: "solar",
                label: "3D Orbit",
                icon: <Orbit aria-hidden="true" />,
              },
              {
                value: "index",
                label: "Index",
                icon: <LayoutGrid aria-hidden="true" />,
              },
            ]}
          />
        </div>

        <div className="mt-10">
          {viewMode === "solar" ? (
            canvasReady ? (
              <Suspense fallback={<SolarFallback />}>
                <LazyProjectSolarSystem3D />
              </Suspense>
            ) : (
              <SolarFallback />
            )
          ) : (
            <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="grid gap-8 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12"
                >
                  <div className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-4 font-mono text-xs text-[var(--color-muted)]">
                        <span className="font-semibold text-[var(--color-accent)]">
                          {p.index}
                        </span>
                        <span>{p.category}</span>
                        <span>{p.date}</span>
                      </div>

                      <h3 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
                        {p.title}
                      </h3>

                      <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-muted)]">
                        {p.description}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {p.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        data-cursor="Inspect"
                        onClick={() => onSelectProject?.(p)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 text-sm font-semibold text-[var(--color-background)] transition-transform hover:-translate-y-0.5"
                      >
                        <Code2 size={15} aria-hidden="true" />
                        <span>Inspect details</span>
                      </button>

                      <a
                        href={p.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <CodeSnippetBox lines={p.code} file={p.file} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
