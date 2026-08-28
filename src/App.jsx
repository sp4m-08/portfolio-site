import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import CompanionAvatar from "./components/CompanionAvatar";
import SpatialHUD from "./components/SpatialHUD";
import CliTerminal from "./components/CliTerminal";
import CircularIrisPortal from "./components/CircularIrisPortal";
import Marquee from "./components/Marquee";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import Experience from "./sections/Experience";
import Patents from "./sections/Patents";
import TechStack from "./sections/TechStack";
import Leadership from "./sections/Leadership";
import About from "./sections/About";
import Contact from "./sections/Contact";
import Footer from "./components/Footer";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [loading, setLoading] = useState(true);
  const [lenisInstance, setLenisInstance] = useState(null);
  const [isCliOpen, setIsCliOpen] = useState(false);

  // Global Keyboard Shortcuts (Ctrl+K, Cmd+K, or Backtick ` to toggle CLI anywhere)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCliOpen((prev) => !prev);
      } else if (e.key === "`" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        setIsCliOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Smooth inertial momentum scrolling via Lenis, synced with GSAP
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    setLenisInstance(lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const gsapTick = gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(gsapTick);
      lenis.destroy();
    };
  }, []);

  // Refresh layout after preloader
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(t);
  }, [loading]);

  return (
    <div className="min-h-screen bg-ink text-bone font-sans antialiased selection:bg-lime selection:text-ink relative">
      {loading && <Preloader onComplete={() => setLoading(false)} />}
      <CustomCursor />
      <CompanionAvatar />
      <SpatialHUD lenis={lenisInstance} onOpenCli={() => setIsCliOpen(true)} />

      {/* Global Interactive CLI Terminal Modal (Accessible Anytime Anywhere) */}
      <CliTerminal isOpen={isCliOpen} onClose={() => setIsCliOpen(false)} />

      {/* Main Full-Height Cybernetic Experience */}
      <main className="relative z-10 w-full">
        {/* 00: Core */}
        <div id="home">
          <Hero />
        </div>

        <div className="border-y border-bone/10 py-4 my-8">
          <Marquee
            items={[
              { name: "C", category: "Firmware", tone: "#555F73" },
              { name: "C++", category: "Embedded", tone: "#00599C" },
              { name: "ESP32", category: "Microcontroller", tone: "#E7352C" },
              { name: "FreeRTOS", category: "Kernel", tone: "#1F8A70" },
              { name: "MQTT", category: "Telemetry", tone: "#9333EA" },
              { name: "Go", category: "Backend", tone: "#00ADD8" },
              { name: "Python", category: "AI & Data", tone: "#3776AB" },
              { name: "React", category: "Frontend", tone: "#61DAFB" },
              { name: "FastAPI", category: "API", tone: "#009688" },
              { name: "Gin", category: "Microservices", tone: "#00ADD8" },
              { name: "PostgreSQL", category: "Database", tone: "#336791" },
              { name: "Redis", category: "Caching", tone: "#DC382D" },
              { name: "AWS IoT", category: "Cloud IoT", tone: "#FF9900" },
            ]}
            direction="left"
            speed={28}
          />
        </div>

        {/* 01: Selected Work (3D Solar System & Classic Cards) */}
        <div id="work">
          <Projects />
        </div>

        {/* 02: Periodic Emergence (Experience) with Circular Iris Peeler Portal */}
        <div id="experience">
          <CircularIrisPortal targetSector="02 // EXPERIENCE">
            <Experience />
          </CircularIrisPortal>
        </div>

        {/* 03: Patents & Inventions */}
        <div id="patents">
          <Patents />
        </div>

        {/* 04: Bio-Silicon Stack & 3D Double Helix */}
        <div id="tech">
          <TechStack />
        </div>

        {/* 05: Leadership & Academics */}
        <div id="leadership">
          <Leadership />
        </div>

        <div id="about">
          <About />
        </div>

        {/* 06: Direct Transmission */}
        <div id="contact">
          <Contact />
        </div>
      </main>

      <Footer onOpenCli={() => setIsCliOpen(true)} />
    </div>
  );
}

export default App;
