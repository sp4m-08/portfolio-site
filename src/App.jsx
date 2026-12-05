import { Suspense, lazy, useEffect, useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import SiteHeader from "./components/SiteHeader";
import GlyphFanMotionStory from "./components/GlyphFanMotionStory";
import FlowArt, { FlowSection } from "./components/ui/story-scroll";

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

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)] font-sans antialiased">
      <SiteHeader onOpenCli={() => setIsCliOpen(true)} />

      <main className="relative w-full">
        <GlyphFanMotionStory
          onSelectProject={(proj) => setSelectedProject(proj)}
          onOpenCli={() => setIsCliOpen(true)}
        />

        <FlowArt aria-label="Portfolio sections transition">
          <FlowSection bare>
            <Suspense fallback={<SectionPlaceholder tall />}>
              <Projects onSelectProject={(proj) => setSelectedProject(proj)} />
            </Suspense>
          </FlowSection>
          <FlowSection
            bare
            innerClassName="shadow-[0_-24px_60px_-15px_rgba(0,0,0,0.2)]"
          >
            <Suspense fallback={<SectionPlaceholder tall />}>
              <Experience />
            </Suspense>
          </FlowSection>
          <FlowSection
            bare
            innerClassName="shadow-[0_-24px_60px_-15px_rgba(0,0,0,0.2)]"
          >
            <Suspense fallback={<SectionPlaceholder tall />}>
              <Patents />
            </Suspense>
          </FlowSection>
          <FlowSection
            bare
            innerClassName="shadow-[0_-24px_60px_-15px_rgba(0,0,0,0.2)]"
          >
            <Suspense fallback={<SectionPlaceholder />}>
              <TechStack />
            </Suspense>
          </FlowSection>
          <FlowSection
            bare
            innerClassName="shadow-[0_-24px_60px_-15px_rgba(0,0,0,0.2)]"
          >
            <Suspense fallback={<SectionPlaceholder />}>
              <Contact />
            </Suspense>
          </FlowSection>
          <FlowSection
            bare
            innerClassName="shadow-[0_-24px_60px_-15px_rgba(0,0,0,0.2)]"
          >
            <Suspense fallback={<SectionPlaceholder />}>
              <Footer onOpenCli={() => setIsCliOpen(true)} />
            </Suspense>
          </FlowSection>
        </FlowArt>
      </main>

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
