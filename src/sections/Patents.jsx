import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FileText, Trophy, ShieldCheck, CheckCircle2 } from "lucide-react";
import SectionCounter from "../components/SectionCounter";
import PublicationTag from "../components/TagDot";
import Interactive3DCanvas from "../components/Interactive3DCanvas";
import { patents, awards } from "../data/content";
import { useScrambleText } from "../hooks/useScrambleText";

gsap.registerPlugin(ScrollTrigger);

export default function Patents() {
  const sectionRef = useRef(null);
  const headlineRef = useScrambleText("Patents & Inventions", { duration: 0.9 });

  // GSAP ScrollTrigger: 3D Unfold & Stamp Impact Timeline
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const patentCards = section.querySelectorAll(".patent-card");
      const awardCards = section.querySelectorAll(".award-card");

      // 1. Patents 3D Unfold + Stamp Slam
      patentCards.forEach((card) => {
        const stamp = card.querySelector(".patent-stamp");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            once: true,
          },
        });

        tl.fromTo(
          card,
          {
            opacity: 0,
            y: 45,
            rotateX: 20,
            scale: 0.95,
            transformPerspective: 1000,
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.75,
            ease: "power3.out",
          }
        );

        if (stamp) {
          tl.fromTo(
            stamp,
            {
              opacity: 0,
              scale: 2.2,
              rotation: 0,
            },
            {
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.45,
              ease: "back.out(2.4)",
            },
            "-=0.2"
          );
        }
      });

      // 2. Awards 3D Unfold + Stamp Slam
      awardCards.forEach((card) => {
        const stamp = card.querySelector(".award-stamp");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });

        tl.fromTo(
          card,
          {
            opacity: 0,
            y: 40,
            rotateX: 18,
            scale: 0.95,
            transformPerspective: 1000,
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.7,
            ease: "power3.out",
          }
        );

        if (stamp) {
          tl.fromTo(
            stamp,
            {
              opacity: 0,
              scale: 2.2,
              rotation: 0,
            },
            {
              opacity: 1,
              scale: 1,
              rotation: 0,
              duration: 0.45,
              ease: "back.out(2.2)",
            },
            "-=0.2"
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="patents" ref={sectionRef} className="px-5 py-28 sm:px-8 text-bone relative overflow-hidden">
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={3} label="Patents &amp; Inventions" />

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              ref={headlineRef}
              className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-bone font-sans"
            >
              Patents &amp; Inventions
            </h2>
            <p className="mt-2 font-mono text-sm text-graphite">
              Hardware-accelerated edge ML &amp; decentralized IoT architectures
            </p>
          </div>

          {/* Interactive 3D Gyroscope with Scroll Parallax & Velocity Physics */}
          <div className="hidden sm:flex items-center">
            <Interactive3DCanvas
              mode="gyroscope"
              size={130}
              accentColor="#c6f432"
              secondaryColor="#00ADD8"
            />
          </div>
        </div>

        {/* Patents (Clean Original Card Style + Unfold & Stamp Impact) */}
        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {patents.map((p, i) => (
            <article
              key={i}
              className="patent-card card group p-6 sm:p-8 transition-all duration-300 hover:border-lime/40 border border-bone/10 bg-bone/[0.03] backdrop-blur-sm relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-md border border-graphite/50 text-graphite transition-colors group-hover:border-lime group-hover:text-lime">
                  <FileText size={16} strokeWidth={1.5} />
                </span>

                <div className="flex items-center gap-3">
                  {/* Patent Stamp */}
                  <div className="patent-stamp pointer-events-none origin-center shrink-0 rounded border border-lime/70 bg-lime/10 px-2 py-0.5 text-center font-mono text-[0.62rem] font-bold uppercase tracking-wider text-lime shadow-[0_0_10px_rgba(198,244,50,0.25)] flex items-center gap-1">
                    <CheckCircle2 size={10} className="text-lime" />
                    <span>IP INDIA FILED</span>
                  </div>

                  <span className="font-mono text-[0.72rem] uppercase tracking-widest text-lime">
                    {p.date}
                  </span>
                </div>
              </div>

              <h3 className="mt-6 text-xl font-medium leading-snug text-bone transition-colors group-hover:text-lime">
                {p.title}
              </h3>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <PublicationTag>{p.role}</PublicationTag>
                <PublicationTag>{p.status}</PublicationTag>
              </div>

              <p className="mt-5 leading-relaxed text-bone/70 text-sm sm:text-base">
                {p.description}
              </p>
            </article>
          ))}
        </div>

        {/* Awards (Clean Original Card Style + Unfold & Stamp Impact) */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {awards.map((a, i) => (
            <article
              key={i}
              className="award-card card group p-6 sm:p-8 transition-all duration-300 hover:border-lime/40 border border-bone/10 bg-bone/[0.03] backdrop-blur-sm relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-md border border-graphite/50 text-graphite transition-colors group-hover:border-lime group-hover:text-lime">
                  <Trophy size={16} strokeWidth={1.5} />
                </span>

                <div className="flex items-center gap-3">
                  {/* Award Stamp */}
                  <div className="award-stamp pointer-events-none origin-center shrink-0 rounded border border-amber-400/70 bg-amber-400/10 px-2 py-0.5 text-center font-mono text-[0.62rem] font-bold uppercase tracking-wider text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                    <span>1ST PRIZE</span>
                  </div>

                  <span className="font-mono text-[0.72rem] uppercase tracking-widest text-lime">
                    {a.date}
                  </span>
                </div>
              </div>

              <h3 className="mt-6 text-xl font-medium leading-snug text-bone">
                {a.title}
              </h3>
              <p className="mt-3 leading-relaxed text-bone/70 text-sm sm:text-base">
                {a.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
