import React, { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { 
  Compass, 
  Orbit, 
  FileText, 
  Cpu, 
  Briefcase, 
  Send, 
  ChevronUp, 
  ChevronDown, 
  Terminal,
  Clock,
  Volume2,
  VolumeX,
  Sparkles
} from "lucide-react";

import Hero from "../sections/Hero";
import Projects from "../sections/Projects";
import Patents from "../sections/Patents";
import TechStack from "../sections/TechStack";
import Marquee from "./Marquee";
import Experience from "../sections/Experience";
import Leadership from "../sections/Leadership";
import About from "../sections/About";
import Contact from "../sections/Contact";
import Footer from "./Footer";

const STATIONS = [
  { id: "core", num: "01", label: "Core", title: "IDENTITY & EMBEDDED REALM", icon: Compass },
  { id: "projects", num: "02", label: "Galaxy", title: "3D PLANETARY GALAXY", icon: Orbit },
  { id: "patents", num: "03", label: "Patents", title: "PATENTS & AWARDS", icon: FileText },
  { id: "tech", num: "04", label: "Tech Stack", title: "STACK & PROTOCOLS", icon: Cpu },
  { id: "experience", num: "05", label: "Career", title: "EXPERIENCE & LEADERSHIP", icon: Briefcase },
  { id: "contact", num: "06", label: "Transmission", title: "DIRECT TRANSMISSION", icon: Send },
];

export default function SpatialStage() {
  const [activeStation, setActiveStation] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [localTime, setLocalTime] = useState("");
  
  const stageTrackRef = useRef(null);
  const isScrollingRef = useRef(false);
  const touchStartY = useRef(0);
  const activeStationRef = useRef(0);

  // Keep ref in sync for event listeners
  activeStationRef.current = activeStation;

  // Live Chennai/IST Time Clock for telemetry HUD
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setLocalTime(new Intl.DateTimeFormat("en-GB", options).format(now) + " IST");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Smooth spatial transition between stations
  const goToStation = useCallback((targetIndex) => {
    if (targetIndex < 0 || targetIndex >= STATIONS.length) return;
    if (targetIndex === activeStationRef.current && isScrollingRef.current) return;

    isScrollingRef.current = true;
    setIsTransitioning(true);
    setActiveStation(targetIndex);

    const track = stageTrackRef.current;
    if (track) {
      gsap.to(track, {
        yPercent: -targetIndex * (100 / STATIONS.length),
        duration: 0.85,
        ease: "power3.inOut",
        onComplete: () => {
          setTimeout(() => {
            isScrollingRef.current = false;
            setIsTransitioning(false);
          }, 150);
        },
      });
    } else {
      isScrollingRef.current = false;
      setIsTransitioning(false);
    }
  }, []);

  // Handle Wheel Events with spatial inertia damping
  useEffect(() => {
    let wheelDelta = 0;
    let wheelTimer = null;

    const handleWheel = (e) => {
      // If user is inside an open modal (e.g. project details), let them scroll inside
      const isModal = e.target.closest("[data-modal], .code-window, .modal-scroll");
      if (isModal) return;

      e.preventDefault();

      if (isScrollingRef.current) return;

      wheelDelta += e.deltaY;

      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelDelta = 0;
      }, 200);

      // Trigger transition once scroll threshold is crossed
      if (Math.abs(wheelDelta) > 40) {
        const current = activeStationRef.current;
        if (wheelDelta > 0) {
          // Scroll Down -> Next Chapter
          if (current < STATIONS.length - 1) {
            wheelDelta = 0;
            goToStation(current + 1);
          }
        } else {
          // Scroll Up -> Previous Chapter
          if (current > 0) {
            wheelDelta = 0;
            goToStation(current - 1);
          }
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [goToStation]);

  // Touch Swipe for mobile devices
  useEffect(() => {
    const onTouchStart = (e) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      const isModal = e.target.closest("[data-modal], .code-window");
      if (isModal) return;
    };

    const onTouchEnd = (e) => {
      const isModal = e.target.closest("[data-modal], .code-window");
      if (isModal) return;

      const touchEndY = e.changedTouches[0].clientY;
      const diff = touchStartY.current - touchEndY;

      if (isScrollingRef.current) return;

      if (Math.abs(diff) > 45) {
        const current = activeStationRef.current;
        if (diff > 0 && current < STATIONS.length - 1) {
          goToStation(current + 1);
        } else if (diff < 0 && current > 0) {
          goToStation(current - 1);
        }
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [goToStation]);

  // Keyboard navigation: Arrows, Space, PageUp/Down, Numbers 1-6
  useEffect(() => {
    const handleKeyDown = (e) => {
      const current = activeStationRef.current;

      if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) {
        if (current < STATIONS.length - 1) {
          e.preventDefault();
          goToStation(current + 1);
        }
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
        if (current > 0) {
          e.preventDefault();
          goToStation(current - 1);
        }
      } else if (["1", "2", "3", "4", "5", "6"].includes(e.key)) {
        const target = parseInt(e.key, 10) - 1;
        if (target >= 0 && target < STATIONS.length) {
          e.preventDefault();
          goToStation(target);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToStation]);

  // Global anchor click listener to jump directly between spatial stations
  useEffect(() => {
    const onAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const targetId = anchor.getAttribute("href").replace("#", "");

      if (targetId === "home") {
        e.preventDefault();
        goToStation(0);
      } else if (targetId === "work" || targetId === "projects") {
        e.preventDefault();
        goToStation(1);
      } else if (targetId === "patents") {
        e.preventDefault();
        goToStation(2);
      } else if (targetId === "tech" || targetId === "skills") {
        e.preventDefault();
        goToStation(3);
      } else if (targetId === "experience" || targetId === "about" || targetId === "leadership") {
        e.preventDefault();
        goToStation(4);
      } else if (targetId === "contact") {
        e.preventDefault();
        goToStation(5);
      }
    };

    document.addEventListener("click", onAnchorClick);
    return () => document.removeEventListener("click", onAnchorClick);
  }, [goToStation]);

  const currentStation = STATIONS[activeStation];

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-ink text-bone select-none">
      {/* Background Ambient Glow Matrix */}
      <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="absolute top-1/4 -left-32 w-[50vw] h-[50vh] rounded-full bg-lime/[0.04] blur-[140px]" />
        <div className="absolute bottom-1/4 -right-32 w-[50vw] h-[50vh] rounded-full bg-cyan-accent/[0.04] blur-[140px]" />
      </div>

      {/* --- Cicada Top Telemetry HUD --- */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 sm:px-8 border-b border-bone/[0.07] bg-ink/75 backdrop-blur-xl pointer-events-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={() => goToStation(0)}
            className="flex items-center gap-2 font-mono text-xs tracking-wider text-bone hover:text-lime transition-colors"
          >
            <span className="h-2.5 w-2.5 rounded-sm bg-lime shadow-[0_0_8px_rgba(198,244,50,0.8)]" />
            <span className="font-bold">SAUNOK ROY</span>
            <span className="text-graphite hidden sm:inline">// DEV-01</span>
          </button>
        </div>

        {/* Center Station Badge */}
        <div className="flex items-center gap-2 px-3.5 py-1 rounded-full border border-lime/30 bg-lime/[0.06] backdrop-blur-md shadow-[0_0_20px_rgba(198,244,50,0.12)]">
          <currentStation.icon size={13} className="text-lime animate-pulse" />
          <span className="font-mono text-[0.72rem] font-semibold text-lime uppercase tracking-widest">
            CH. {currentStation.num} &bull; {currentStation.label}
          </span>
        </div>

        {/* Right Telemetry: Local Time & Location */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 font-mono text-[0.72rem] text-graphite">
            <Clock size={12} className="text-lime/70" />
            <span>{localTime || "CHENNAI, IN"}</span>
          </div>

          <button
            onClick={() => goToStation(5)}
            className="px-3.5 py-1 rounded-full border border-bone/15 bg-bone/[0.04] hover:border-lime/50 hover:text-lime font-mono text-xs transition-colors"
          >
            Initiate Link &rarr;
          </button>
        </div>
      </header>

      {/* --- Left Vertical Spatial Progress Rail (Cicada Style) --- */}
      <aside className="fixed left-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-4 pointer-events-auto">
        <div className="flex flex-col items-center gap-3">
          {STATIONS.map((st, idx) => {
            const isActive = idx === activeStation;
            return (
              <button
                key={st.id}
                onClick={() => goToStation(idx)}
                className="group relative flex items-center justify-center p-1"
                aria-label={`Jump to station ${st.num} ${st.label}`}
              >
                <span
                  className={`block transition-all duration-300 rounded-full ${
                    isActive
                      ? "h-7 w-2 bg-lime shadow-[0_0_12px_rgba(198,244,50,0.9)]"
                      : "h-2 w-2 bg-bone/30 hover:bg-bone/70"
                  }`}
                />
                <span className="absolute left-6 font-mono text-[0.65rem] tracking-widest text-graphite opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-ink/90 px-2 py-0.5 rounded border border-bone/10">
                  {st.num} {st.label}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* --- Master Spatial Viewport Stage Track (Smooth Multi-Station Glider) --- */}
      <div
        ref={stageTrackRef}
        className="w-full h-[600vh] flex flex-col"
        style={{ willChange: "transform" }}
      >
        {/* Station 01: Core & Identity */}
        <section className="w-full h-screen overflow-y-auto px-5 pt-20 pb-24 sm:px-12 sm:pt-24 flex items-center justify-center">
          <div className="w-full max-w-6xl mx-auto my-auto">
            <Hero />
          </div>
        </section>

        {/* Station 02: 3D Project Galaxy */}
        <section className="w-full h-screen overflow-y-auto px-5 pt-20 pb-24 sm:px-12 sm:pt-24 flex items-center justify-center">
          <div className="w-full max-w-6xl mx-auto my-auto">
            <Projects />
          </div>
        </section>

        {/* Station 03: Patents & Intellectual Property */}
        <section className="w-full h-screen overflow-y-auto px-5 pt-20 pb-24 sm:px-12 sm:pt-24 flex items-center justify-center">
          <div className="w-full max-w-6xl mx-auto my-auto">
            <Patents />
          </div>
        </section>

        {/* Station 04: Tech Stack & Protocols */}
        <section className="w-full h-screen overflow-y-auto px-5 pt-20 pb-24 sm:px-12 sm:pt-24 flex flex-col justify-center">
          <div className="w-full max-w-6xl mx-auto my-auto space-y-10">
            <TechStack />
            <div className="border-t border-bone/10 pt-6">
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
                  { name: "PostgreSQL", category: "Database", tone: "#336791" },
                  { name: "Redis", category: "Caching", tone: "#DC382D" },
                ]}
                direction="left"
                speed={28}
              />
            </div>
          </div>
        </section>

        {/* Station 05: Experience & Leadership */}
        <section className="w-full h-screen overflow-y-auto px-5 pt-20 pb-24 sm:px-12 sm:pt-24 flex items-center justify-center">
          <div className="w-full max-w-6xl mx-auto my-auto space-y-16 py-6">
            <Experience />
            <Leadership />
            <About />
          </div>
        </section>

        {/* Station 06: Transmission & Channels */}
        <section className="w-full h-screen overflow-y-auto px-5 pt-20 pb-24 sm:px-12 sm:pt-24 flex flex-col justify-between">
          <div className="w-full max-w-6xl mx-auto my-auto space-y-10">
            <Contact />
            <Footer />
          </div>
        </section>
      </div>

      {/* --- Cicada Bottom Spatial Deck HUD (Station Jumper) --- */}
      <footer className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-3.5 sm:px-8 border-t border-bone/[0.08] bg-ink/80 backdrop-blur-xl pointer-events-auto">
        {/* Previous / Next Station Arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => goToStation(activeStation - 1)}
            disabled={activeStation === 0 || isTransitioning}
            className="flex items-center justify-center w-8 h-8 rounded-full border border-bone/15 text-bone/70 hover:text-lime hover:border-lime/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Previous Chapter (Arrow Up / Left)"
            aria-label="Previous Chapter"
          >
            <ChevronUp size={16} />
          </button>
          <button
            onClick={() => goToStation(activeStation + 1)}
            disabled={activeStation === STATIONS.length - 1 || isTransitioning}
            className="flex items-center justify-center w-8 h-8 rounded-full border border-bone/15 text-bone/70 hover:text-lime hover:border-lime/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Next Chapter (Arrow Down / Right / Space)"
            aria-label="Next Chapter"
          >
            <ChevronDown size={16} />
          </button>
        </div>

        {/* Center Spatial Deck Pills */}
        <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-[70vw] sm:max-w-none px-2 py-1">
          {STATIONS.map((st, idx) => {
            const isActive = idx === activeStation;
            return (
              <button
                key={st.id}
                onClick={() => goToStation(idx)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[0.72rem] transition-all duration-200 shrink-0 ${
                  isActive
                    ? "border border-lime bg-lime/10 text-lime font-bold shadow-[0_0_15px_rgba(198,244,50,0.3)]"
                    : "border border-bone/10 bg-bone/[0.03] text-graphite hover:text-bone hover:border-bone/25"
                }`}
              >
                <span>{st.num}</span>
                <span className="hidden sm:inline">{st.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Keyboard Navigation Hint */}
        <div className="hidden md:flex items-center gap-2 font-mono text-[0.68rem] text-graphite">
          <Terminal size={11} className="text-lime" />
          <span>[↑/↓] or [1-6] to jump</span>
        </div>
      </footer>
    </div>
  );
}
