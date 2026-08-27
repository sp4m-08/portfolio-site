import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionCounter from "../components/SectionCounter";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { experience } from "../data/content";
import { useScrambleText } from "../hooks/useScrambleText";
import { Activity } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const ref = useRef(null);
  const lineRef = useRef(null);
  const headlineRef = useScrambleText("Where I've Built Things", { duration: 1.0 });

  useGsapReveal(
    {
      selector: ".exp-card",
      style: "slide",
      stagger: 0.12,
      start: "top 82%",
    },
    ref,
  );

  // Animate the vertical connecting circuit trace as user scrolls
  useEffect(() => {
    const line = lineRef.current;
    const section = ref.current;
    if (!line || !section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      line.style.transform = "scaleY(1)";
      return;
    }

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top 70%",
      end: "bottom 80%",
      scrub: 1,
      onUpdate: (self) => {
        gsap.to(line, {
          scaleY: self.progress,
          ease: "none",
          duration: 0.1,
        });
      },
    });

    return () => st.kill();
  }, []);

  return (
    <section id="experience" ref={ref} className="relative px-5 py-28 sm:px-8 text-bone">
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={2} label="Experience" />

        <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              ref={headlineRef}
              className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-bone font-sans"
            >
              Where I&apos;ve Built Things
            </h2>
            <p className="mt-2 font-mono text-sm text-graphite">
              4 industrial engineering internships across embedded hardware and distributed systems
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-lime bg-lime/[0.06] border border-lime/20 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
            <Activity size={13} className="text-lime animate-pulse" />
            <span>4 INTERNSHIPS // 50+ SITES IN PRODUCTION</span>
          </div>
        </div>

        {/* Emergence Timeline with Connecting Circuit Trace */}
        <div className="relative mt-16 pl-6 sm:pl-10 space-y-8">
          {/* Vertical Trace Line */}
          <div className="absolute top-4 bottom-4 left-2 sm:left-3.5 w-[2px] bg-bone/10">
            <div
              ref={lineRef}
              className="w-full h-full bg-gradient-to-b from-lime via-cyan-400 to-lime origin-top scale-y-0 shadow-[0_0_12px_rgba(198,244,50,0.8)]"
            />
          </div>

          {experience.map((exp, i) => (
            <article
              key={i}
              className="exp-card card relative overflow-hidden border border-bone/10 bg-bone/[0.03] backdrop-blur-sm p-6 sm:p-8 hover:border-lime/40 transition-all duration-300 group"
              data-gsap-reveal
            >
              {/* Timeline node anchor */}
              <span className="absolute top-8 -left-[27px] sm:-left-[39px] flex h-4 w-4 items-center justify-center rounded-full bg-ink border-2 border-lime shadow-[0_0_8px_rgba(198,244,50,0.8)] z-10" />

              <div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-bone/10 pb-4">
                  <div>
                    <h3 className="text-xl font-medium text-bone group-hover:text-lime transition-colors">
                      {exp.role}
                    </h3>
                    <p className="mt-0.5 font-mono text-sm text-graphite">
                      {exp.company} &middot; {exp.location}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[0.72rem] uppercase tracking-widest text-lime bg-bone/[0.03] px-3 py-1 rounded-full border border-bone/10">
                    {exp.period}
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {exp.points.map((pt, j) => (
                    <li
                      key={j}
                      className="flex gap-3 text-bone/75 text-sm sm:text-base leading-relaxed"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
