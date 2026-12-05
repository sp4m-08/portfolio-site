import { useEffect, useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import SiteHeader from "./components/SiteHeader";
import GlyphFanMotionStory from "./components/GlyphFanMotionStory";
import Projects from "./sections/Projects";
import Experience from "./sections/Experience";
import Patents from "./sections/Patents";
import TechStack from "./sections/TechStack";
import Contact from "./sections/Contact";
import Footer from "./components/Footer";
import CliTerminal from "./components/CliTerminal";
import ProjectModal from "./components/ProjectModal";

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

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)] font-sans antialiased">
      <SiteHeader onOpenCli={() => setIsCliOpen(true)} />

      <main className="relative w-full">
        <GlyphFanMotionStory
          onSelectProject={(proj) => setSelectedProject(proj)}
          onOpenCli={() => setIsCliOpen(true)}
        />
        <Projects onSelectProject={(proj) => setSelectedProject(proj)} />
        <Experience />
        <Patents />
        <TechStack />
        <Contact />
      </main>

      <Footer onOpenCli={() => setIsCliOpen(true)} />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CliTerminal
        isOpen={isCliOpen}
        onClose={() => setIsCliOpen(false)}
      />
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
