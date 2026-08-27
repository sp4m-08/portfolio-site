import { useRef } from "react";
import SectionCounter from "../components/SectionCounter";
import RevealHeading from "../components/RevealHeading";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { skills } from "../data/content";

export default function Skills() {
  const ref = useRef(null);
  useGsapReveal(
    {
      selector: ".skill-group",
      style: "fade",
      stagger: 0.08,
      start: "top 85%",
      distance: 32,
    },
    ref,
  );

  return (
    <section id="skills" ref={ref} className="px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={4} label="Skills" />

        <div className="mt-6">
          <RevealHeading className="text-[clamp(2.2rem,5vw,4rem)] leading-[1.05] tracking-tight text-ink dark:text-bone">
            Toolbox
          </RevealHeading>
        </div>

        <div className="mt-16 space-y-10">
          {skills.map((group, gi) => (
            <div key={gi} className="skill-group" data-gsap-reveal>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-6">
                <h3 className="w-44 shrink-0 font-mono text-[0.78rem] uppercase tracking-widest text-graphite">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="skill-chip transition-transform duration-200 hover:-translate-y-1 hover:border-lime/40 hover:text-lime"
                    >
                      {item}
                    </span>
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
