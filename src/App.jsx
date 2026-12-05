import { Suspense, lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ThemeProvider } from "./context/ThemeContext";
import SiteHeader from "./components/SiteHeader";
import GlyphFanMotionStory from "./components/GlyphFanMotionStory";

gsap.registerPlugin(ScrollTrigger);

const Projects = lazy(() => import("./sections/Projects"));
const Experience = lazy(() => import("./sections/Experience"));
const Patents = lazy(() => import("./sections/Patents"));
const TechStack = lazy(() => import("./sections/TechStack"));
const Contact = lazy(() => import("./sections/Contact"));
const Footer = lazy(() => import("./components/Footer"));
const CliTerminal = lazy(() => import("./components/CliTerminal"));
const ProjectModal = lazy(() => import("./components/ProjectModal"));

function SectionPlaceholder({ tall = false }) {
  return (
    <div
      className={`w-full bg-[var(--color-background)] ${
        tall ? "min-h-[100svh]" : "min-h-[65svh]"
      }`}
      aria-hidden="true"
    />
  );
}

function PortfolioShell() {
  const [isCliOpen, setIsCliOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const mainRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCliOpen((prev) => !prev);
      } else if (
        e.key === "`" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        setIsCliOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Warm-prefetch lazy sections and 3D assets once initial hero paint settles
  useEffect(() => {
    const prefetch = () => {
      void import("./sections/Projects");
      void import("./sections/Experience");
      void import("./sections/Patents");
      void import("./sections/TechStack");
      void import("./sections/Contact");
      void import("./components/Footer");
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(prefetch, { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(prefetch, 600);
    return () => clearTimeout(timer);
  }, []);

  // Keep nested ScrollTrigger runways synced as lazy sections resolve or resize
  useEffect(() => {
    const el = mainRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        rafId = 0;
      });
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)] font-sans antialiased">
      <SiteHeader onOpenCli={() => setIsCliOpen(true)} />

      <main ref={mainRef} className="relative w-full">
        <GlyphFanMotionStory
          onSelectProject={(proj) => setSelectedProject(proj)}
          onOpenCli={() => setIsCliOpen(true)}
        />
        <Suspense fallback={<SectionPlaceholder tall />}>
          <Projects onSelectProject={(proj) => setSelectedProject(proj)} />
        </Suspense>
        <Suspense fallback={<SectionPlaceholder tall />}>
          <Experience />
        </Suspense>
        <Suspense fallback={<SectionPlaceholder tall />}>
          <Patents />
        </Suspense>
        <Suspense fallback={<SectionPlaceholder />}>
          <TechStack />
        </Suspense>
        <Suspense fallback={<SectionPlaceholder />}>
          <Contact />
        </Suspense>
      </main>

      <Suspense fallback={<SectionPlaceholder />}>
        <Footer onOpenCli={() => setIsCliOpen(true)} />
      </Suspense>

      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        </Suspense>
      )}

      {isCliOpen && (
        <Suspense fallback={null}>
          <CliTerminal
            isOpen={isCliOpen}
            onClose={() => setIsCliOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioShell />
    </ThemeProvider>
  );
}
