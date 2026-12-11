import { useEffect, useRef, useState } from "react";
import { TechIcon } from "../components/TechIcons";
import { CoverflowCarousel } from "../components/ui/coverflow-carousel";
import { HoverCard } from "../components/ui/hover-card";
import { InteractiveGrid } from "../components/ui/interactive-grid";
import { LiquidTabs } from "../components/ui/liquid-tabs";
import { attachSectionCurtain } from "../lib/section-curtain";
import { skills } from "../data/content";

const TOOL_PROOFS = {
  "C/C++": {
    context: "Xibotix · 4-DOF Vision Arm · C/C++ Certification",
    summary: "Real-time microcontroller firmware and certified systems programming.",
  },
  "Embedded C": {
    context: "Xibotix Pvt Ltd",
    summary: "Sensor interfacing and real-time data acquisition on therapeutic hardware.",
  },
  Go: {
    context: "Booklease Rental Platform",
    summary: "High-concurrency backend services paired with Gin and PostgreSQL.",
  },
  Python: {
    context: "SVNT Infotech · Smart Crop AI · 4-DOF Arm",
    summary: "Desktop AMC telemetry tools, FastAPI agents, and CNN computer vision.",
  },
  Java: {
    context: "Core CS & Systems",
    summary: "Object-oriented design, data structures, and algorithmic problem solving.",
  },
  JavaScript: {
    context: "SVNT · KalkiNi · TransitOps",
    summary: "Full-stack Node.js services and interactive React telemetry UIs.",
  },
  "HTML/CSS": {
    context: "Portfolio & Production Frontends",
    summary: "Semantic markup, Tailwind CSS v4 tokens, and responsive motion systems.",
  },
  "React.js": {
    context: "SVNT · KalkiNi · Smart Crop AI · ISTE-VIT",
    summary: "Multi-site fault visualization across 50+ client deployments.",
  },
  "Express.js": {
    context: "SVNT · KalkiNi · TransitOps · Smart Crop AI",
    summary: "REST API servers, 4-role RBAC guards, and payment/booking routes.",
  },
  "Node.js": {
    context: "SVNT Infotech · KalkiNi · Spectra",
    summary: "Production backend runtimes ingesting telemetry and payment webhooks.",
  },
  FastAPI: {
    context: "Smart Crop Advisory AI",
    summary: "Async Python API serving LangGraph multi-agent crop workflows.",
  },
  Gin: {
    context: "Booklease Rental Platform",
    summary: "Lightweight HTTP router driving atomic rental and return transactions.",
  },
  LangChain: {
    context: "Smart Crop Advisory AI",
    summary: "LangGraph stateful multi-agent reasoning over grower profile context.",
  },
  ESP32: {
    context: "4-DOF Vision Arm · Hazard Bot Patent · ISTE-VIT",
    summary: "PWM servo kinematics, dual-ESP coordination, and edge autonomy.",
  },
  ESP8266: {
    context: "Spectra Wearable · Fall Detection Patent",
    summary: "Low-power WiFi telemetry streaming MAX30100 and MPU6050 vitals.",
  },
  FreeRTOS: {
    context: "Spectra Wearable Smart Watch",
    summary: "Deterministic RTOS tasks for sensor sampling and fall-alert dispatch.",
  },
  "ESP-IDF": {
    context: "Embedded Systems Projects",
    summary: "Native Espressif SDK workflows for DMA, timers, and hardware buses.",
  },
  UART: {
    context: "Embedded Hardware Labs",
    summary: "Serial debug telemetry and host-to-MCU command framing.",
  },
  I2C: {
    context: "Spectra Wearable Smart Watch",
    summary: "Polled biometric & inertial buses (MAX30100 heart-rate, MPU6050 IMU).",
  },
  SPI: {
    context: "Embedded Display & Sensor Buses",
    summary: "High-speed synchronous peripheral interfacing on ESP platforms.",
  },
  MQTT: {
    context: "SVNT (50+ Sites) · Spectra · Patents",
    summary: "HiveMQ and AWS IoT Core pub/sub telemetry ingestion pipelines.",
  },
  "TCP/IP": {
    context: "Schneider Electric · Cloud Backends",
    summary: "Deterministic industrial networking and HTTP/socket services.",
  },
  USB: {
    context: "Field Firmware Flashing & Desktop Tools",
    summary: "Serial USB-TTL provisioning and desktop AMC device diagnostics.",
  },
  "Modbus TCP/IP": {
    context: "Schneider Electric, India",
    summary: "PowerLogic HeatTag condition monitoring cutting downtime by 30%.",
  },
  "AWS S3": {
    context: "Booklease Rental Platform",
    summary: "Presigned object storage uploads for catalog and book imagery.",
  },
  "AWS IoT Core": {
    context: "Spectra Wearable Smart Watch",
    summary: "Secure HTTPS/MQTT cloud ingestion for wearable fall alerts.",
  },
  Firebase: {
    context: "Booklease · ISTE-VIT Smart Room Webinar",
    summary: "Auth verification and real-time room monitoring state sync.",
  },
  MongoDB: {
    context: "KalkiNi · Smart Crop AI",
    summary: "Prisma/Mongoose persistence for bookings and chat session history.",
  },
  MySQL: {
    context: "Relational Data Modeling",
    summary: "Normalized schemas and indexed SQL queries.",
  },
  PostgreSQL: {
    context: "SVNT Infotech · Booklease · TransitOps",
    summary: "ACID transactional rental state and multi-site telemetry metrics.",
  },
  Supabase: {
    context: "Cloud Postgres & Rapid Prototyping",
    summary: "Managed PostgreSQL APIs and auth-backed application state.",
  },
  Git: {
    context: "All Production & Hardware Repos",
    summary: "Feature branching, clean history, and release tagging.",
  },
  GitHub: {
    context: "github.com/sp4m-08",
    summary: "Open repositories across firmware, Go, Python, and React.",
  },
  Postman: {
    context: "REST API Testing (SVNT, KalkiNi, TransitOps)",
    summary: "RBAC endpoint verification, payload collections, and error reproduction.",
  },
  MATLAB: {
    context: "VIT ECE Signal & Control Coursework",
    summary: "System modeling, control plots, and sensor data filtering.",
  },
};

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
  const sectionRef = useRef(null);
  const contentRef = useRef(null);
  const categories = ["All", ...skills.map((s) => s.category)];

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const detachEntry = attachSectionCurtain({
      triggerEl: sectionRef.current,
      targetEl: sectionRef.current,
      reducedMotion: reduced,
      entry: { start: "top bottom", end: "top 68%", insetPct: 1.2, radiusPx: 22, minScale: 0.985, topRoundOnly: true },
    });
    const detachExit = attachSectionCurtain({
      triggerEl: sectionRef.current,
      targetEl: contentRef.current,
      reducedMotion: reduced,
      exit: { start: "bottom bottom", end: "bottom top", shiftVh: 0, minScale: 0.98, minOpacity: 0.55, insetPct: 0 },
    });
    return () => {
      detachEntry();
      detachExit();
    };
  }, []);

  const visibleGroups =
    activeCategory === "All"
      ? skills
      : skills.filter((s) => s.category === activeCategory);

  return (
    <section
      ref={sectionRef}
      id="stack"
      className="relative isolate overflow-hidden bg-[var(--color-surface)] px-4 pt-20 pb-24 sm:px-8 sm:pt-28 sm:pb-28 text-[var(--color-foreground)] sm:shadow-[0_-20px_50px_-24px_rgba(0,0,0,0.16)]"
    >
      <InteractiveGrid
        cellSize={48}
        strokeOpacity={0.04}
        className="z-0 [mask-image:radial-gradient(780px_420px_at_50%_22%,white_14%,transparent_80%)]"
      />
      <div ref={contentRef} className="relative z-10 mx-auto max-w-7xl">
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

            <LiquidTabs
              label="Filter technical stack by domain"
              value={activeCategory}
              onValueChange={setActiveCategory}
              size="md"
              tabs={categories.map((cat) => ({
                value: cat,
                label: cat,
              }))}
            />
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
                  {group.items.map((item) => {
                    const proof = TOOL_PROOFS[item];
                    const chip = (
                      <span
                        tabIndex={0}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 font-mono text-xs font-medium transition-colors hover:border-[var(--color-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
                      >
                        <TechIcon name={item} size={15} />
                        <span>{item}</span>
                      </span>
                    );
                    if (!proof) return <div key={item}>{chip}</div>;
                    return (
                      <HoverCard
                        key={item}
                        side="top"
                        align="center"
                        openDelay={220}
                        closeDelay={180}
                        width={260}
                        content={
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <TechIcon name={item} size={16} />
                              <span className="font-semibold text-[var(--color-foreground)]">
                                {item}
                              </span>
                            </div>
                            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--color-accent)]">
                              {proof.context}
                            </p>
                            <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                              {proof.summary}
                            </p>
                          </div>
                        }
                      >
                        {chip}
                      </HoverCard>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
