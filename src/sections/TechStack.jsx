import { useState } from "react";
import { TechIcon } from "../components/TechIcons";
import { CoverflowCarousel } from "../components/ui/coverflow-carousel";
import { InteractiveGrid } from "../components/ui/interactive-grid";
import { skills } from "../data/content";

const STACK_SLIDES = [
  {
    id: "c-cpp",
    icon: "C++",
    title: "C / C++ & Embedded C",
    subtitle: "Firmware & Real-Time Hardware",
    badge: "Languages",
    meta: [
      { label: "Domain", value: "Bare-metal & RTOS" },
      { label: "Used in", value: "Xibotix, Spectra, 4-DOF Arm" },
    ],
  },
  {
    id: "esp32",
    icon: "ESP32",
    title: "ESP32 & ESP8266",
    subtitle: "Microcontrollers, PWM & I2C Sensors",
    badge: "Embedded",
    meta: [
      { label: "Domain", value: "Edge compute & telemetry" },
      { label: "Used in", value: "Spectra Watch, Vision Arm" },
    ],
  },
  {
    id: "freertos",
    icon: "FreeRTOS",
    title: "FreeRTOS",
    subtitle: "Deterministic Multi-Task Scheduling",
    badge: "Kernel",
    meta: [
      { label: "Domain", value: "Real-time firmware tasks" },
      { label: "Used in", value: "Spectra health wearable" },
    ],
  },
  {
    id: "mqtt",
    icon: "MQTT",
    title: "MQTT (HiveMQ / AWS IoT)",
    subtitle: "Pub/Sub Telemetry Ingestion",
    badge: "Protocols",
    meta: [
      { label: "Domain", value: "Field-to-cloud messaging" },
      { label: "Used in", value: "SVNT 50+ sites, Spectra" },
    ],
  },
  {
    id: "modbus",
    icon: "Modbus",
    title: "Modbus TCP/IP & PLC",
    subtitle: "Industrial Condition Monitoring",
    badge: "Protocols",
    meta: [
      { label: "Domain", value: "Substation & fault diagnostics" },
      { label: "Used in", value: "Schneider Electric India" },
    ],
  },
  {
    id: "go",
    icon: "Go",
    title: "Go & Gin",
    subtitle: "Transactional Backend Services",
    badge: "Backend",
    meta: [
      { label: "Domain", value: "APIs & concurrency" },
      { label: "Used in", value: "Booklease platform" },
    ],
  },
  {
    id: "node",
    icon: "Node.js",
    title: "Node.js & Express",
    subtitle: "REST APIs, RBAC & Payment Routes",
    badge: "Backend",
    meta: [
      { label: "Domain", value: "Production API servers" },
      { label: "Used in", value: "SVNT, KalkiNi, TransitOps" },
    ],
  },
  {
    id: "python",
    icon: "Python",
    title: "Python, FastAPI & LangChain",
    subtitle: "Agentic AI Workflows & Desktop Tools",
    badge: "AI & Tooling",
    meta: [
      { label: "Domain", value: "LangGraph & computer vision" },
      { label: "Used in", value: "Smart Crop AI, 4-DOF Arm" },
    ],
  },
  {
    id: "react",
    icon: "React",
    title: "React & Tailwind CSS",
    subtitle: "Interactive Telemetry & Web UIs",
    badge: "Frontend",
    meta: [
      { label: "Domain", value: "Real-time dashboards" },
      { label: "Used in", value: "SVNT, KalkiNi, Portfolio" },
    ],
  },
  {
    id: "postgres",
    icon: "PostgreSQL",
    title: "PostgreSQL & Prisma / GORM",
    subtitle: "ACID Relational Data & Telemetry",
    badge: "Databases",
    meta: [
      { label: "Domain", value: "Transactional persistence" },
      { label: "Used in", value: "Booklease, TransitOps, SVNT" },
    ],
  },
  {
    id: "redis",
    icon: "Redis",
    title: "Redis",
    subtitle: "Read-Through Cache & TTL Invalidation",
    badge: "Caching",
    meta: [
      { label: "Domain", value: "Low-latency analytics" },
      { label: "Used in", value: "TransitOps dispatch" },
    ],
  },
  {
    id: "aws",
    icon: "AWS IoT",
    title: "AWS IoT Core & S3",
    subtitle: "Cloud Device Ingestion & Object Storage",
    badge: "Cloud",
    meta: [
      { label: "Domain", value: "Secure IoT & media storage" },
      { label: "Used in", value: "Spectra, Booklease" },
    ],
  },
];

export default function TechStack() {
  const [activeCategory, setActiveCategory] = useState("All");
  const categories = ["All", ...skills.map((s) => s.category)];

  const visibleGroups =
    activeCategory === "All"
      ? skills
      : skills.filter((s) => s.category === activeCategory);

  return (
    <section
      id="stack"
      className="relative overflow-hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-20 sm:px-8 sm:py-28 text-[var(--color-foreground)]"
    >
      <InteractiveGrid
        cellSize={48}
        strokeOpacity={0.04}
        className="z-0 [mask-image:radial-gradient(820px_circle_at_50%_26%,white_15%,transparent_84%)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div>
          <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-semibold tracking-[-0.03em] leading-[1.06]">
            Technical Stack
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--color-muted)]">
            Continuously rotating across firmware, hardware buses, distributed backends, and web interfaces.
          </p>
        </div>

        {/* 3D Coverflow Stack Carousel */}
        <div className="mt-8">
          <CoverflowCarousel
            slides={STACK_SLIDES}
            autoScroll
            autoScrollSpeed={0.75}
            showCaption
            showPagination
            showNavigation
            renderSlide={(slide, isCenter) => (
              <div className="flex h-full w-full flex-col justify-between p-5 text-[var(--color-foreground)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-muted)]">
                    {slide.badge}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isCenter ? "bg-[var(--color-accent)]" : "bg-[var(--color-border)]"
                    }`}
                    aria-hidden="true"
                  />
                </div>

                <div className="flex flex-1 items-center justify-center py-2">
                  <TechIcon name={slide.icon} size={64} className="h-16 w-16" />
                </div>

                <div className="border-t border-[var(--color-border)] pt-2.5">
                  <p className="truncate text-sm font-semibold tracking-tight">
                    {slide.title}
                  </p>
                </div>
              </div>
            )}
          />
        </div>

        {/* Complete Filterable Matrix */}
        <div className="mt-16 border-t border-[var(--color-border)] pt-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Full Tooling Index
            </h3>

            <div
              role="group"
              aria-label="Filter technical stack by domain"
              className="flex flex-wrap gap-2"
            >
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                        : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-foreground)]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {visibleGroups.map((group) => (
              <div
                key={group.category}
                className="grid gap-4 py-5 md:grid-cols-[0.35fr_1fr] md:items-center md:gap-8"
              >
                <div className="flex items-center justify-between md:block">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    {group.category}
                  </h4>
                  <span className="font-mono text-xs text-[var(--color-accent)] md:mt-1 md:block">
                    {group.items.length} tools
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <div
                      key={item}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 font-mono text-xs font-medium"
                    >
                      <TechIcon name={item} size={15} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
