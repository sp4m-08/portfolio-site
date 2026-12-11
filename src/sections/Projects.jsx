import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Database,
  LayoutGrid,
  Orbit,
  Route,
  Sprout,
  Watch,
} from "lucide-react";
import CodeSnippetBox from "../components/CodeSnippetBox";
import { InteractiveGrid } from "../components/ui/interactive-grid";
import { LiquidTabs } from "../components/ui/liquid-tabs";
import RadialOrbitalTimeline from "../components/ui/radial-orbital-timeline";
import { attachSectionCurtain } from "../lib/section-curtain";
import { projects } from "../data/content";

const PROJECT_NODE_META = {
  booklease: {
    icon: Database,
    relatedIds: [2, 3],
    energy: 95,
    status: "completed",
    summary:
      "Go & Gin backend with GORM transactional PostgreSQL state, Firebase/JWT auth, and presigned AWS S3 storage.",
  },
  "smart-crop": {
    icon: Sprout,
    relatedIds: [1, 5],
    energy: 92,
    status: "completed",
    summary:
      "Multi-agent LangGraph + FastAPI crop advisor backed by React, Express, MongoDB sessions, and JWT/bcrypt auth.",
  },
  transitops: {
    icon: Route,
    relatedIds: [1, 4],
    energy: 94,
    status: "completed",
    summary:
      "Fleet dispatch state machine with 4-role RBAC, Prisma/PostgreSQL persistence, and read-through Redis TTL caching.",
  },
  spectra: {
    icon: Watch,
    relatedIds: [3, 5],
    energy: 98,
    status: "completed",
    summary:
      "ESP8266 + FreeRTOS wearable polling I2C heart-rate and IMU sensors over HTTPS to AWS IoT Core and Node.js.",
  },
  "robotic-arm": {
    icon: Cpu,
    relatedIds: [2, 4],
    energy: 96,
    status: "completed",
    summary:
      "ESP32 PWM servo arm with ultrasonic sensing and an OpenCV/CNN vision classifier separating aluminum from foil.",
  },
};

export default function Projects({ onSelectProject }) {
  const [viewMode, setViewMode] = useState("orbital");
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const detachEntry = attachSectionCurtain({
      triggerEl: sectionRef.current,
      targetEl: sectionRef.current,
      reducedMotion: reduced,
      entry: { start: "top bottom", end: "top top", insetPct: 4.5, radiusPx: 28, minScale: 0.95 },
    });
    const detachExit = attachSectionCurtain({
      triggerEl: sectionRef.current,
      targetEl: contentRef.current,
      reducedMotion: reduced,
      exit: { start: "bottom bottom", end: "bottom top", shiftVh: 0, minScale: 0.97, minOpacity: 0.45, insetPct: 0 },
    });
    return () => {
      detachEntry();
      detachExit();
    };
  }, []);

  const orbitalData = useMemo(
    () =>
      projects.map((p, idx) => {
        const meta = PROJECT_NODE_META[p.id] || {};
        return {
          id: idx + 1,
          title: p.shortTitle || p.title,
          fullTitle: p.title,
          date: p.date,
          content: meta.summary || p.description,
          category: p.category,
          icon: meta.icon || Cpu,
          relatedIds: meta.relatedIds || [],
          status: meta.status || "completed",
          energy: meta.energy ?? 90,
          project: p,
        };
      }),
    []
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative isolate min-h-[100svh] overflow-hidden bg-[var(--color-background)] pt-20 pb-20 sm:pt-28 sm:pb-24 text-[var(--color-foreground)] sm:shadow-[0_-24px_60px_-14px_rgba(0,0,0,0.45)]"
    >
      <InteractiveGrid
        cellSize={52}
        strokeOpacity={0.04}
        className="z-0 [mask-image:radial-gradient(880px_circle_at_50%_42%,white_22%,transparent_86%)]"
      />

      <div ref={contentRef} className="relative z-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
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
                value: "orbital",
                label: "Orbital",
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
      </div>

      {viewMode === "orbital" ? (
        <div className="relative z-10 mt-4 sm:mt-8 w-full">
          <RadialOrbitalTimeline
            timelineData={orbitalData}
            centerImage="/orbit-center.jpg"
            onSelectProject={onSelectProject}
          />
        </div>
      ) : (
        <div className="relative z-10 mx-auto mt-10 max-w-7xl px-4 sm:px-8">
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
        </div>
      )}
      </div>
    </section>
  );
}
