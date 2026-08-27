import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Users, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import SectionCounter from "../components/SectionCounter";
import { leadership } from "../data/content";
import { useScrambleText } from "../hooks/useScrambleText";

gsap.registerPlugin(ScrollTrigger);

const LEADERSHIP_STATS = [
  { label: "Members Led", value: "50+" },
  { label: "IoT Projects", value: "12+" },
  { label: "Workshop Scale", value: "200+" },
];

export default function Leadership() {
  const sectionRef = useRef(null);
  const headlineRef = useScrambleText("Leadership & Community", { duration: 0.9 });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // 1. Dual-Track Parallax Split (Left column vs Right column)
      gsap.to(".lead-column", {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      });

      gsap.to(".cert-column", {
        y: 30,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      });

      // 2. Scanline Sweep and Staggered Certification Row Reveal
      const certRows = section.querySelectorAll(".cert-row");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".cert-column",
          start: "top 85%",
          once: true,
        },
      });

      tl.fromTo(
        certRows,
        {
          opacity: 0,
          x: 25,
          scale: 0.96,
        },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          stagger: 0.1,
          duration: 0.65,
          ease: "power3.out",
        }
      );

      // Animate Verified Pills
      tl.fromTo(
        ".verified-badge",
        {
          scale: 0.6,
          opacity: 0,
        },
        {
          scale: 1,
          opacity: 1,
          stagger: 0.08,
          duration: 0.4,
          ease: "back.out(2.2)",
        },
        "-=0.3"
      );

      // 3. Leadership Card Stagger
      gsap.fromTo(
        ".lead-card",
        {
          opacity: 0,
          y: 40,
          scale: 0.96,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".lead-card",
            start: "top 85%",
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="leadership"
      ref={sectionRef}
      className="px-5 py-28 sm:px-8 text-bone relative overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={5} label="Leadership &amp; Certifications" />

        <div className="mt-6">
          <h2
            ref={headlineRef}
            className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-bone font-sans"
          >
            Leadership &amp; Community
          </h2>
          <p className="mt-2 font-mono text-sm text-graphite">
            Executive IoT Head at ISTE-VIT Chapter &amp; Technical Mentorship
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-[1.25fr_1fr] items-start">
          {/* Left Column: Leadership Card with Parallax */}
          <div className="lead-column will-change-transform">
            <article className="lead-card card p-6 sm:p-8 transition-all duration-300 hover:border-lime/40 border border-bone/10 bg-bone/[0.03] backdrop-blur-sm relative overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.4)]">
              <div className="flex items-start justify-between gap-4 border-b border-bone/10 pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-bone/15 bg-bone/[0.04] text-lime shadow-sm">
                    <Users size={18} strokeWidth={1.5} />
                  </span>
                  <div>
                    <span className="font-mono text-[0.68rem] uppercase tracking-widest text-graphite block">
                      CHAPTER EXECUTIVE
                    </span>
                    <h3 className="text-xl font-bold text-bone mt-0.5">
                      {leadership.role}
                    </h3>
                  </div>
                </div>

                <span className="font-mono text-[0.72rem] uppercase tracking-widest text-lime bg-lime/10 px-3 py-1 rounded-full border border-lime/20 font-bold">
                  {leadership.period}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between font-mono text-xs text-lime">
                <span>{leadership.org}</span>
                <span className="text-graphite">// {leadership.location}</span>
              </div>

              {/* Leadership Metric Chips */}
              <div className="mt-6 grid grid-cols-3 gap-2.5 pt-2">
                {LEADERSHIP_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="p-3 rounded-xl border border-bone/10 bg-bone/[0.02] text-center"
                  >
                    <span className="text-lg sm:text-xl font-bold text-lime font-mono block">
                      {stat.value}
                    </span>
                    <span className="font-mono text-[0.65rem] text-graphite uppercase tracking-wider block mt-0.5">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Responsibilities */}
              <ul className="mt-6 space-y-3.5 pt-4 border-t border-bone/10">
                {leadership.points.map((pt, j) => (
                  <li
                    key={j}
                    className="flex gap-3 text-bone/75 text-sm sm:text-base leading-relaxed"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          {/* Right Column: Certifications with Offset Parallax & Scanline */}
          <div className="cert-column will-change-transform flex flex-col gap-3.5">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-mono text-xs uppercase tracking-widest text-graphite">
                Certifications &amp; Training
              </h4>
              <span className="font-mono text-[0.68rem] text-lime/80">
                4 CREDENTIALS
              </span>
            </div>

            {leadership.certifications &&
              leadership.certifications.map((cert, i) => (
                <div
                  key={i}
                  className="cert-row card group relative flex items-center justify-between p-4 sm:p-5 transition-all duration-300 hover:border-lime/40 border border-bone/10 bg-bone/[0.03] backdrop-blur-sm overflow-hidden"
                >
                  {/* Subtle Scanline light bar on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-lime/[0.04] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />

                  <div className="flex items-center gap-3.5 relative z-10">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-bone/10 bg-bone/[0.04] text-lime shrink-0 group-hover:border-lime/40 transition-colors">
                      <Award size={16} />
                    </span>
                    <p className="text-sm sm:text-base font-medium text-bone group-hover:text-lime transition-colors">
                      {cert}
                    </p>
                  </div>

                  <span className="verified-badge font-mono text-[0.68rem] text-lime bg-lime/10 px-2.5 py-1 rounded-full border border-lime/20 font-bold shrink-0 flex items-center gap-1">
                    <CheckCircle2 size={10} className="text-lime" />
                    <span>Verified</span>
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
