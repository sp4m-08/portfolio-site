import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionCounter from "../components/SectionCounter";
import { experience } from "../data/content";
import { useScrambleText } from "../hooks/useScrambleText";
import { Activity, Briefcase, MapPin, Calendar, CheckCircle2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const sectionRef = useRef(null);
  const headlineRef = useScrambleText("Where I've Built Things", { duration: 1.0 });

  // GSAP ScrollTrigger: Sticky Stacked Depth Physics
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = section.querySelectorAll(".stacked-card");
      const totalCards = cards.length;

      cards.forEach((card, index) => {
        // Every card except the last one scales down and dims as the next card stacks over it
        if (index < totalCards - 1) {
          const nextCard = cards[index + 1];

          ScrollTrigger.create({
            trigger: nextCard,
            start: "top 80%",
            end: "top 25%",
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              const targetScale = 1 - p * 0.07;
              const targetOpacity = 1 - p * 0.5;
              const targetBrightness = 1 - p * 0.45;
              const targetBlur = p * 2.5;

              gsap.set(card, {
                scale: targetScale,
                opacity: targetOpacity,
                filter: `brightness(${targetBrightness}) blur(${targetBlur}px)`,
                transformOrigin: "top center",
              });
            },
          });
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative px-5 py-28 sm:px-8 text-bone"
    >
      <div className="mx-auto max-w-5xl">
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

          <div className="flex items-center gap-2 font-mono text-xs text-lime bg-lime/[0.06] border border-lime/20 px-3.5 py-1.5 rounded-full self-start sm:self-auto shrink-0">
            <Activity size={13} className="text-lime animate-pulse" />
            <span>4 INTERNSHIPS // 50+ SITES</span>
          </div>
        </div>

        {/* --- Sticky Stacked Cards Deck --- */}
        <div className="mt-16 pb-20 space-y-12 sm:space-y-16">
          {experience.map((exp, i) => {
            // Offset top sticky position so card tabs stack neatly
            const topOffset = 100 + i * 22;

            return (
              <div
                key={i}
                className="sticky will-change-transform"
                style={{
                  top: `${topOffset}px`,
                  zIndex: i + 10,
                }}
              >
                <article
                  className="stacked-card group relative overflow-hidden rounded-3xl border border-bone/15 bg-ink/95 p-6 sm:p-9 backdrop-blur-2xl transition-colors duration-300 hover:border-lime/60 shadow-[0_-15px_40px_rgba(0,0,0,0.85)]"
                >
                  {/* Top Deck Tab & Coordinates Header */}
                  <div className="flex items-center justify-between border-b border-bone/10 pb-4 font-mono text-xs text-graphite">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-2 w-2 rounded-full bg-lime shadow-[0_0_8px_rgba(198,244,50,0.8)]" />
                      <span className="text-lime font-bold uppercase tracking-widest">
                        PHASE // 0{i + 1}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-lime bg-bone/[0.04] px-3 py-1 rounded-full border border-bone/10">
                      <Calendar size={12} className="text-lime/80" />
                      <span className="font-mono text-[0.72rem] uppercase tracking-widest font-semibold">
                        {exp.period}
                      </span>
                    </div>
                  </div>

                  {/* Main Role & Company Info */}
                  <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-bone group-hover:text-lime transition-colors">
                        {exp.role}
                      </h3>
                      <div className="mt-1 flex items-center gap-2 font-mono text-sm text-graphite">
                        <span className="text-bone font-medium">{exp.company}</span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-1 text-lime/80">
                          <MapPin size={13} />
                          {exp.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bullet Points */}
                  <ul className="mt-6 sm:mt-8 space-y-3.5 pt-4 border-t border-bone/10">
                    {exp.points.map((pt, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 text-bone/80 text-sm sm:text-base leading-relaxed"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime shadow-[0_0_6px_rgba(198,244,50,0.8)]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
