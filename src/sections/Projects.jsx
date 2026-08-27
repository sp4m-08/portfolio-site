import { useRef, useState } from "react";
import SectionCounter from "../components/SectionCounter";
import ArrowButton from "../components/ArrowButton";
import RevealHeading from "../components/RevealHeading";
import ProjectSolarSystem3D from "../components/ProjectSolarSystem3D";
import { projects } from "../data/content";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { useTilt } from "../hooks/useTilt";
import { useTypewriterReveal } from "../hooks/useScrambleText";
import { Orbit, LayoutGrid, Sparkles } from "lucide-react";

function CodeWindow({ lines }) {
  if (!lines || lines.length === 0) return null;
  return (
    <div className="code-window">
      <div className="flex items-center gap-1.5 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#3a3f45]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3a3f45]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3a3f45]" />
      </div>
      <div className="px-5 pb-5">
        {lines.map(([text, kind], i) => (
          <div
            key={i}
            className={`code-line ${
              kind === "comment"
                ? "code-line--comment"
                : kind === "dim"
                  ? "code-line--dim"
                  : kind === "accent"
                    ? "code-line--accent"
                    : ""
            }`}
          >
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectCard({ p }) {
  const tiltRef = useTilt({ max: 6, scale: 1.015 });

  return (
    <article
      ref={tiltRef}
      className="project-card card relative overflow-hidden"
      data-gsap-reveal
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Tilt glare */}
      <div data-glare className="tilt-glare" aria-hidden="true" />

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:p-12">
        {/* Text side */}
        <div
          className="flex flex-col"
          style={{ transform: "translateZ(24px)" }}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-sm text-graphite">{p.index}</span>
            <span className="font-mono text-[0.72rem] uppercase tracking-widest text-graphite">
              {p.date}
            </span>
          </div>

          <h3 className="mt-6 text-2xl font-medium leading-snug text-ink sm:text-3xl dark:text-bone">
            {p.title}
          </h3>

          <p className="mt-4 max-w-xl leading-relaxed text-ink/70 dark:text-bone/70">
            {p.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {p.tags.map((t) => (
              <span key={t} className="skill-chip">
                {t}
              </span>
            ))}
          </div>

          <div className="mt-8 flex items-center gap-4">
            <ArrowButton
              href={p.github}
              label="View code"
              ariaLabel={`View ${p.title} on GitHub`}
            />
            {p.live && (
              <ArrowButton
                href={p.live}
                label="Live demo"
                ariaLabel={`View ${p.title} live demo`}
              />
            )}
          </div>
        </div>

        {/* Code window side */}
        <div
          className="flex items-center"
          style={{ transform: "translateZ(12px)" }}
        >
          <CodeWindow lines={p.code} />
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const sectionRef = useRef(null);
  const [viewMode, setViewMode] = useState("solar"); // "solar" | "cards"
  const headlineRef = useTypewriterReveal("Selected Work", { duration: 0.8 });

  useGsapReveal(
    {
      selector: ".project-card",
      style: "blur",
      stagger: 0.15,
      start: "top 80%",
    },
    sectionRef,
  );

  return (
    <section id="work" ref={sectionRef} className="px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={1} label="Projects" />

        <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h2
              ref={headlineRef}
              className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-bone font-sans"
            >
              Selected Work
            </h2>
            <p className="mt-2 font-mono text-sm text-graphite">
              Explore 5 full-stack &amp; firmware systems orbiting in 3D
            </p>
          </div>

          {/* View Mode Switcher: 3D Solar System vs Classic Cards */}
          <div className="flex items-center gap-2">
            <div className="flex items-center p-1 rounded-2xl border border-bone/15 bg-bone/[0.04] backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setViewMode("solar")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs transition-all duration-200 ${
                  viewMode === "solar"
                    ? "bg-lime text-ink font-semibold shadow-[0_0_15px_rgba(198,244,50,0.3)]"
                    : "text-graphite hover:text-bone"
                }`}
              >
                <Orbit size={14} />
                <span>3D Solar System</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs transition-all duration-200 ${
                  viewMode === "cards"
                    ? "bg-lime text-ink font-semibold shadow-[0_0_15px_rgba(198,244,50,0.3)]"
                    : "text-graphite hover:text-bone"
                }`}
              >
                <LayoutGrid size={14} />
                <span>Classic Cards</span>
              </button>
            </div>

            <a
              href="https://github.com/sp4m-08"
              target="_blank"
              rel="noreferrer"
              className="hidden font-mono text-sm text-graphite underline-offset-4 hover:underline sm:inline ml-4"
            >
              all projects &rarr;
            </a>
          </div>
        </div>

        {/* --- Content Render --- */}
        <div className="mt-14">
          {viewMode === "solar" ? (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <ProjectSolarSystem3D />
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in duration-300">
              {projects.map((p) => (
                <ProjectCard key={p.index} p={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
