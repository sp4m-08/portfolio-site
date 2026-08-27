import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionCounter from "../components/SectionCounter";
import { TechIcon } from "../components/TechIcons";
import { useScrambleText } from "../hooks/useScrambleText";
import OscilloscopeSignal from "../components/OscilloscopeSignal";

gsap.registerPlugin(ScrollTrigger);

const stack = [
  {
    group: "Languages",
    items: [
      { name: "C", tone: "#555F73" },
      { name: "C++", tone: "#00599C" },
      { name: "Go", tone: "#00ADD8" },
      { name: "Python", tone: "#3776AB" },
      { name: "Java", tone: "#E76F00" },
      { name: "JavaScript", tone: "#F7DF1E" },
    ],
  },
  {
    group: "Frontend",
    items: [
      { name: "React", tone: "#61DAFB" },
      { name: "Tailwind", tone: "#06B6D4" },
      { name: "HTML", tone: "#E34F26" },
      { name: "CSS", tone: "#1572B6" },
    ],
  },
  {
    group: "Backend & Microservices",
    items: [
      { name: "Node.js", tone: "#339933" },
      { name: "Express", tone: "#9A9A9A" },
      { name: "FastAPI", tone: "#009688" },
      { name: "Gin", tone: "#00ADD8" },
      { name: "LangChain", tone: "#7C3AED" },
    ],
  },
  {
    group: "Embedded & Hardware",
    items: [
      { name: "ESP32", tone: "#E7352C" },
      { name: "ESP8266", tone: "#4C6A92" },
      { name: "FreeRTOS", tone: "#1F8A70" },
      { name: "Arduino", tone: "#00979D" },
    ],
  },
  {
    group: "Protocols & Bus",
    items: [
      { name: "UART", tone: "#8A8A8A" },
      { name: "I2C", tone: "#6C9BD1" },
      { name: "SPI", tone: "#7F8C8D" },
      { name: "MQTT", tone: "#9333EA" },
      { name: "Modbus", tone: "#C0392B" },
    ],
  },
  {
    group: "Cloud & Databases",
    items: [
      { name: "AWS S3", tone: "#FF9900" },
      { name: "AWS IoT", tone: "#FF9900" },
      { name: "Firebase", tone: "#FFCA28" },
      { name: "MongoDB", tone: "#47A248" },
      { name: "PostgreSQL", tone: "#336791" },
      { name: "Redis", tone: "#DC382D" },
    ],
  },
];

export default function TechStack() {
  const sectionRef = useRef(null);
  const headlineRef = useScrambleText("The Stack I Ship With", { duration: 1.0 });

  const totalToolsCount = stack.reduce((acc, g) => acc + g.items.length, 0);

  // GSAP ScrollTrigger Batch Animation for Cards & Tool Tiles
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Batch reveal for Tech Groups with staggered Tile Pop
      ScrollTrigger.batch(".tech-group", {
        start: "top 85%",
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            {
              opacity: 0,
              y: 40,
              scale: 0.94,
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              stagger: 0.1,
              duration: 0.7,
              ease: "power3.out",
            }
          );

          // Animate inner tiles
          batch.forEach((groupEl) => {
            const tiles = groupEl.querySelectorAll(".tech-tile");
            gsap.fromTo(
              tiles,
              {
                opacity: 0,
                scale: 0.85,
                y: 10,
              },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                stagger: 0.03,
                duration: 0.5,
                ease: "back.out(2.2)",
                delay: 0.15,
              }
            );
          });
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="tech" ref={sectionRef} className="px-5 py-28 sm:px-8 text-bone relative overflow-hidden">
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={4} label="Tech Stack" />

        <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              ref={headlineRef}
              className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-bone font-sans"
            >
              The Stack I Ship With
            </h2>
            <p className="mt-2 font-mono text-sm text-graphite">
              Production-tested languages, embedded firmware protocols, and cloud backends
            </p>
          </div>
        </div>

        {/* Live Signal Waveform */}
        <OscilloscopeSignal />

        {/* Categorized Tech Grid with GSAP Batch Pop */}
        <div className="mt-10 grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {stack.map((group, gi) => (
            <div
              key={gi}
              className="tech-group p-6 rounded-2xl border border-bone/10 bg-bone/[0.03] backdrop-blur-sm flex flex-col justify-between hover:border-lime/40 transition-colors shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-bone/10 pb-3 mb-4">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-graphite">
                    {group.group}
                  </h3>
                  <span className="font-mono text-[0.68rem] text-lime/80 bg-lime/10 px-2 py-0.5 rounded-full border border-lime/20 font-bold">
                    {group.items.length} tools
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {group.items.map((item) => (
                    <div
                      key={item.name}
                      className="tech-tile group/tile flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-bone/10 bg-bone/[0.04] hover:border-lime/50 transition-all duration-200"
                      style={{ "--tone": item.tone }}
                      title={item.name}
                    >
                      <TechIcon
                        name={item.name}
                        size={18}
                        className="shrink-0 transition-transform duration-300 group-hover/tile:scale-110"
                      />
                      <span className="font-mono text-xs font-medium text-bone/90 group-hover/tile:text-lime">
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
