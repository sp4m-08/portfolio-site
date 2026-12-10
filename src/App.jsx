import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import SiteHeader from "./components/SiteHeader";
import GlyphFanMotionStory from "./components/GlyphFanMotionStory";

const CustomCursor = lazy(() => import("./components/ui/custom-cursor"));
const Projects = lazy(() => import("./sections/Projects"));
const Experience = lazy(() => import("./sections/Experience"));
const Patents = lazy(() => import("./sections/Patents"));
const TechStack = lazy(() => import("./sections/TechStack"));
const Footer = lazy(() => import("./components/Footer"));
const CliTerminal = lazy(() => import("./components/CliTerminal"));
const ProjectModal = lazy(() => import("./components/ProjectModal"));

function SectionPlaceholder({ className = "min-h-[100svh]" }) {
  return (
    <div
      className={`w-full bg-[var(--color-background)] ${className}`}
      aria-hidden="true"
    />
  );
}

function DeferredSection({ id, placeholderClass, children }) {
  const hostRef = useRef(null);
  const [mounted, setMounted] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.location.hash === `#${id}`;
  });

  useEffect(() => {
    if (mounted) return;
    const node = hostRef.current;

    const mount = () => setMounted(true);

    const onHashChange = () => {
      if (window.location.hash === `#${id}`) mount();
    };
    window.addEventListener("hashchange", onHashChange);

    if (!node || typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(mount, 250);
      return () => {
        window.removeEventListener("hashchange", onHashChange);
        clearTimeout(timer);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          mount();
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(node);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
      io.disconnect();
    };
  }, [id, mounted]);

  if (mounted) {
    return (
      <Suspense fallback={<SectionPlaceholder className={placeholderClass} />}>
        {children}
      </Suspense>
    );
  }

  return (
    <div
      ref={hostRef}
      id={id}
      className={`w-full bg-[var(--color-background)] ${placeholderClass}`}
      aria-hidden="true"
    />
  );
}

function PortfolioShell() {
  const [isCliOpen, setIsCliOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [cursorReady, setCursorReady] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;

    const onFirstPointer = (e) => {
      if (!e.pointerType || e.pointerType === "mouse") {
        setCursorReady(true);
      }
    };
    const onMqChange = () => {
      if (!mq.matches) setCursorReady(false);
    };

    window.addEventListener("pointermove", onFirstPointer, { once: true, passive: true });
    mq.addEventListener("change", onMqChange);
    return () => {
      window.removeEventListener("pointermove", onFirstPointer);
      mq.removeEventListener("change", onMqChange);
    };
  }, []);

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

  // Warm deferred section chunks only after first user scroll/touch/wheel interaction
  useEffect(() => {
    if (typeof window === "undefined") return;
    let warmed = false;
    let disposed = false;
    let idleId = 0;
    let timeoutId = 0;

    const preloadSections = () => {
      if (disposed) return;
      void Promise.allSettled([
        import("./sections/Projects"),
        import("./sections/Experience"),
        import("./sections/Patents"),
        import("./sections/TechStack"),
        import("./components/Footer"),
      ]);
    };

    const onFirstInteraction = () => {
      if (warmed || disposed) return;
      warmed = true;
      window.removeEventListener("scroll", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("wheel", onFirstInteraction);

      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(preloadSections, { timeout: 400 });
      } else {
        timeoutId = window.setTimeout(preloadSections, 80);
      }
    };

    window.addEventListener("scroll", onFirstInteraction, { once: true, passive: true });
    window.addEventListener("touchstart", onFirstInteraction, { once: true, passive: true });
    window.addEventListener("wheel", onFirstInteraction, { once: true, passive: true });

    return () => {
      disposed = true;
      window.removeEventListener("scroll", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("wheel", onFirstInteraction);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  // Keep nested ScrollTrigger runways synced on post-mount size changes without pulling GSAP into entry
  useEffect(() => {
    const el = mainRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let isFirst = true;
    let lastWidth = 0;
    let lastHeight = 0;
    let debounceTimer = 0;
    let rafId = 0;
    let disposed = false;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      const width = Math.round(entry?.contentRect?.width ?? el.clientWidth);
      const height = Math.round(entry?.contentRect?.height ?? el.clientHeight);
      if (isFirst) {
        isFirst = false;
        lastWidth = width;
        lastHeight = height;
        return;
      }
      if (width === lastWidth && Math.abs(height - lastHeight) < 8) return;
      lastWidth = width;
      lastHeight = height;

      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        debounceTimer = 0;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          void (async () => {
            const { ScrollTrigger } = await import("gsap/ScrollTrigger");
            if (!disposed && ScrollTrigger.getAll().length > 0) {
              ScrollTrigger.refresh();
            }
          })();
        });
      }, 200);
    });
    ro.observe(el);
    return () => {
      disposed = true;
      ro.disconnect();
      if (debounceTimer) window.clearTimeout(debounceTimer);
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
        <DeferredSection id="work" placeholderClass="min-h-[100svh]">
          <Projects onSelectProject={(proj) => setSelectedProject(proj)} />
        </DeferredSection>
        <DeferredSection id="experience" placeholderClass="min-h-[525svh]">
          <Experience />
        </DeferredSection>
        <DeferredSection id="patents" placeholderClass="min-h-[380svh]">
          <Patents />
        </DeferredSection>
        <DeferredSection id="stack" placeholderClass="min-h-[100svh]">
          <TechStack />
        </DeferredSection>
      </main>

      <DeferredSection id="contact" placeholderClass="min-h-[70svh]">
        <Footer onOpenCli={() => setIsCliOpen(true)} />
      </DeferredSection>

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

      {cursorReady && (
        <Suspense fallback={null}>
          <CustomCursor />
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
