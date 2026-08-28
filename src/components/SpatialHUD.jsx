import React, { useEffect, useState } from "react";
import { 
  Compass, 
  Orbit, 
  Briefcase, 
  FileText, 
  Cpu, 
  Users, 
  Send, 
  ChevronUp, 
  ChevronDown, 
  Clock,
  Terminal
} from "lucide-react";

const STATIONS = [
  { id: "home", label: "Core", title: "IDENTITY & EMBEDDED REALM", icon: Compass },
  { id: "work", label: "Projects", title: "3D PLANETARY GALAXY", icon: Orbit },
  { id: "experience", label: "Experience", title: "WORK & INTERNSHIPS", icon: Briefcase },
  { id: "patents", label: "Patents", title: "PATENTS & INVENTIONS", icon: FileText },
  { id: "tech", label: "Tech Stack", title: "STACK & PROTOCOLS", icon: Cpu },
  { id: "leadership", label: "Leadership", title: "LEADERSHIP & ABOUT", icon: Users },
  { id: "contact", label: "Contact", title: "GET IN TOUCH", icon: Send },
];

export default function SpatialHUD({ lenis, onOpenCli }) {
  const [activeStation, setActiveStation] = useState(0);
  const [localTime, setLocalTime] = useState("");

  // Live Chennai/IST Time Clock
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

  // Track active station on scroll using IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = STATIONS.findIndex((st) => st.id === entry.target.id);
            if (index !== -1) {
              setActiveStation(index);
            }
          }
        });
      },
      { threshold: 0.2, rootMargin: "-10% 0px -40% 0px" }
    );

    STATIONS.forEach((st) => {
      const el = document.getElementById(st.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Smooth scroll to target station
  const scrollToStation = (index) => {
    if (index < 0 || index >= STATIONS.length) return;
    const st = STATIONS[index];
    const target = document.getElementById(st.id);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { offset: -60, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const currentStation = STATIONS[activeStation] || STATIONS[0];
  const CurrentIcon = currentStation.icon;

  return (
    <>
      {/* --- Top Telemetry HUD (Fixed) --- */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-3 sm:px-8 border-b border-bone/[0.08] bg-ink/85 backdrop-blur-xl pointer-events-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={() => scrollToStation(0)}
            className="flex items-center gap-2.5 font-mono text-xs tracking-wider text-bone hover:text-lime transition-colors group"
          >
            <svg
              viewBox="0 0 64 64"
              className="h-4 w-4 fill-lime drop-shadow-[0_0_6px_rgba(198,244,50,0.8)] transition-transform duration-300 group-hover:scale-110"
            >
              <path d="M32 8C20 8 12 18 12 29C12 40 22 54 30.5 57.5C31.5 57.9 32.5 57.9 33.5 57.5C42 54 52 40 52 29C52 18 44 8 32 8Z" />
              <path d="M22 26C20 28 18.5 32 19 36C19.5 40 22.5 43 25.5 41C28.5 39 30 35 29.5 31C29 27 24 24 22 26Z" fill="#0A0A0B" />
              <path d="M42 26C44 28 45.5 32 45 36C44.5 40 41.5 43 38.5 41C35.5 39 34 35 34.5 31C35 27 40 24 42 26Z" fill="#0A0A0B" />
            </svg>
            <span className="font-bold">SAUNOK ROY</span>
            <span className="text-graphite hidden sm:inline">// DEV-01</span>
          </button>
        </div>

        {/* Center Station Badge */}
        <div className="flex items-center gap-2 px-3.5 py-1 rounded-full border border-lime/30 bg-lime/[0.06] backdrop-blur-md shadow-[0_0_20px_rgba(198,244,50,0.12)]">
          <CurrentIcon size={13} className="text-lime animate-pulse" />
          <span className="font-mono text-[0.72rem] font-semibold text-lime uppercase tracking-widest">
            {currentStation.label}
          </span>
        </div>

        {/* Right Telemetry: Local Time & Location */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 font-mono text-[0.72rem] text-graphite">
            <Clock size={12} className="text-lime/70" />
            <span>{localTime || "CHENNAI, IN"}</span>
          </div>

          <button
            onClick={onOpenCli}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-bone/15 bg-bone/[0.04] hover:border-lime/50 hover:text-lime font-mono text-xs transition-colors"
            title="Launch Terminal (Ctrl+K or `)"
          >
            <Terminal size={12} className="text-lime" />
            <span>CLI</span>
          </button>

          <button
            onClick={() => scrollToStation(STATIONS.length - 1)}
            className="px-3.5 py-1 rounded-full border border-bone/15 bg-bone/[0.04] hover:border-lime/50 hover:text-lime font-mono text-xs transition-colors"
          >
            Get in touch &rarr;
          </button>
        </div>
      </header>

      {/* --- Left Vertical Spatial Rail --- */}
      <aside className="fixed left-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-4 pointer-events-auto">
        <div className="flex flex-col items-center gap-3">
          {STATIONS.map((st, idx) => {
            const isActive = idx === activeStation;
            return (
              <button
                key={st.id}
                onClick={() => scrollToStation(idx)}
                className="group relative flex items-center justify-center p-1"
                aria-label={`Jump to station ${st.label}`}
              >
                <span
                  className={`block transition-all duration-300 rounded-full ${
                    isActive
                      ? "h-7 w-2 bg-lime shadow-[0_0_12px_rgba(198,244,50,0.9)]"
                      : "h-2 w-2 bg-bone/30 hover:bg-bone/70"
                  }`}
                />
                <span className="absolute left-6 font-mono text-[0.65rem] tracking-widest text-graphite opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-ink/90 px-2 py-0.5 rounded border border-bone/10">
                  {st.label}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* --- Bottom Spatial Deck HUD (Station Jumper) --- */}
      <footer className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-8 py-2.5 sm:py-3 border-t border-bone/[0.08] bg-ink/90 backdrop-blur-xl pointer-events-auto">
        {/* Previous / Next Station Arrows */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => scrollToStation(activeStation - 1)}
            disabled={activeStation === 0}
            className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-bone/15 text-bone/70 hover:text-lime hover:border-lime/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Previous Section"
            aria-label="Previous Section"
          >
            <ChevronUp size={15} />
          </button>
          <button
            onClick={() => scrollToStation(activeStation + 1)}
            disabled={activeStation === STATIONS.length - 1}
            className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-bone/15 text-bone/70 hover:text-lime hover:border-lime/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            title="Next Section"
            aria-label="Next Section"
          >
            <ChevronDown size={15} />
          </button>
        </div>

        {/* Center Spatial Deck Pills */}
        <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-[65vw] sm:max-w-none px-2 py-1 scrollbar-none">
          {STATIONS.map((st, idx) => {
            const isActive = idx === activeStation;
            return (
              <button
                key={st.id}
                onClick={() => scrollToStation(idx)}
                className={`flex items-center px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full font-mono text-[0.68rem] sm:text-[0.72rem] transition-all duration-200 shrink-0 ${
                  isActive
                    ? "border border-lime bg-lime/10 text-lime font-bold shadow-[0_0_15px_rgba(198,244,50,0.3)]"
                    : "border border-bone/10 bg-bone/[0.03] text-graphite hover:text-bone hover:border-bone/25"
                }`}
              >
                <span>{st.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Navigation Hint */}
        <div className="hidden md:flex items-center gap-2 font-mono text-[0.68rem] text-graphite">
          <Terminal size={11} className="text-lime" />
          <span>[↑/↓] or [Click]</span>
        </div>
      </footer>
    </>
  );
}
