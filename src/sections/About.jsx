import { useRef } from "react";
import { GraduationCap, Dna, Cpu } from "lucide-react";
import SectionCounter from "../components/SectionCounter";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { education } from "../data/content";
import { useScrambleText } from "../hooks/useScrambleText";

export default function About() {
  const ref = useRef(null);
  const headlineRef = useScrambleText("The Hardware-Software Middle", { duration: 1.0 });

  useGsapReveal(
    {
      selector: ".about-reveal",
      style: "blur",
      stagger: 0.1,
      start: "top 80%",
      distance: 36,
    },
    ref,
  );

  return (
    <section id="about" ref={ref} className="px-5 py-28 sm:px-8 text-bone">
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={6} label="About &amp; Academics" />

        <div className="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          {/* Narrative */}
          <div>
            <h2
              ref={headlineRef}
              className="text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight tracking-tight text-bone font-sans"
            >
              The Hardware-Software Middle
            </h2>
            <p className="about-reveal mt-8 max-w-2xl text-lg leading-relaxed text-bone/75 font-sans">
              I&apos;m an ECE undergrad at VIT who got hooked on the space where
              hardware meets software — writing firmware that talks over MQTT to
              a dashboard that actually makes the data useful. I&apos;ve shipped
              production backend routes serving 50+ client sites, debugged
              signal faults with an oscilloscope on a factory floor, and
              co-invented two patent-pending IoT systems.
            </p>
            <p className="about-reveal mt-5 max-w-2xl text-lg leading-relaxed text-bone/75 font-sans">
              I like projects that force me to think in both C and JavaScript in
              the same week.
            </p>

            <div className="about-reveal mt-8 flex items-center gap-3 font-mono text-xs text-lime bg-lime/[0.06] border border-lime/20 px-4 py-2 rounded-xl max-w-fit">
              <GraduationCap size={14} className="text-lime" />
              <span>VELLORE INSTITUTE OF TECHNOLOGY // ECE 9.1 CGPA</span>
            </div>
          </div>

          {/* Education */}
          <div className="space-y-6">
            {education.map((ed, i) => (
              <article
                key={i}
                className="about-reveal card p-6 transition-all duration-300 hover:border-lime/40 border border-bone/10 bg-bone/[0.03] backdrop-blur-sm"
                data-gsap-reveal
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-graphite/50 text-graphite">
                    <GraduationCap size={15} strokeWidth={1.5} />
                  </span>
                  <span className="font-mono text-[0.72rem] uppercase tracking-widest text-lime">
                    {ed.period}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-medium text-bone">
                  {ed.degree}
                </h3>
                <p className="mt-1 font-mono text-sm text-graphite">
                  {ed.institution} &middot; {ed.location}
                </p>
                <p className="mt-3 font-mono text-sm font-semibold text-lime">
                  CGPA: {ed.score}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
