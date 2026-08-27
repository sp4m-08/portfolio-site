import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useClipReveal } from "../hooks/useClipReveal";
import { useParallax } from "../hooks/useParallax";
import { profile } from "../data/content";
import Hero3DCanvas from "../components/Hero3DCanvas";
import InteractiveTitle from "../components/InteractiveTitle";
import TypewriterDescription from "../components/TypewriterDescription";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const heroRef = useClipReveal(profile.name, { staggerMs: 60, duration: 900 });
  const bgRef = useRef(null);
  const statRef = useParallax(0.12);

  // Scroll-linked fade-out + parallax on the whole hero.
  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    tl.to(section.querySelector(".hero-inner"), {
      opacity: 0,
      yPercent: -18,
      ease: "none",
    });

    return () => {
      tl.scrollTrigger && tl.scrollTrigger.kill();
      tl.kill();
    };
  }, [heroRef]);

  // Mouse-reactive background: subtle grid translation.
  useEffect(() => {
    const bg = bgRef.current;
    if (!bg) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(bg, {
        backgroundPosition: `${50 + nx * 3}% ${50 + ny * 3}%`,
        duration: 1.2,
        ease: "power2.out",
      });
      gsap.to(bg.querySelector(".hero-glow"), {
        x: nx * 40,
        y: ny * 40,
        duration: 1.4,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-screen overflow-hidden bg-ink px-5 pt-32 pb-20 text-bone sm:px-8 sm:pt-36 sm:pb-24"
    >
      {/* Animated background: grid + soft glow, mouse-reactive */}
      <div ref={bgRef} className="hero-bg absolute inset-0" aria-hidden="true">
        <div className="hero-grid absolute inset-0" />
        <div className="hero-glow absolute -top-40 left-1/2 h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-lime/[0.07] blur-[120px]" />
      </div>

      <div className="hero-inner relative mx-auto max-w-6xl">
        {/* Main Grid: Headline & Narrative on Left + 3D Micro-Core on Right */}
        <div className="grid items-center gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
          <div>
            {/* Eyebrow / availability with pulse dot */}
            <p
              data-reveal
              className="inline-flex items-center gap-2 font-mono text-[0.78rem] tracking-widest text-graphite"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime" />
              </span>
              Open to internships &amp; collaborations
            </p>

            {/* Hero name — Interactive 3D kinetic typography */}
            <h1 className="mt-8 max-w-5xl text-[clamp(2.5rem,7.5vw,7.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-bone">
              <InteractiveTitle text={profile.name} />
            </h1>

            {/* Identity + dynamic typewriter tagline */}
            <div className="mt-8 max-w-2xl" data-reveal>
              <p className="text-[clamp(1.2rem,2.2vw,1.8rem)] font-medium leading-snug text-bone">
                {profile.identity} —{" "}
                <span className="text-lime">
                  building the firmware and the frontend that talks to it.
                </span>
              </p>
              <div className="mt-5">
                <TypewriterDescription />
              </div>
            </div>

            {/* CTA row */}
            <div className="mt-10 flex flex-wrap items-center gap-4" data-reveal>
              <a href="#work" className="filled-btn">
                View Projects
              </a>
              <a href="#contact" className="ghost-btn">
                Get In Touch
              </a>
              <a href={profile.resume} download className="ghost-btn">
                Download Resume
              </a>
            </div>
          </div>

          {/* Right Column: 3D Holographic Microcontroller Core (Borderless / Containerless) */}
          <div
            className="flex justify-center lg:justify-end items-center"
            data-reveal
          >
            <div className="w-full max-w-[360px] sm:max-w-[440px] aspect-square">
              <Hero3DCanvas className="w-full h-full" />
            </div>
          </div>
        </div>

        {/* Hero stat strip with parallax */}
        <div
          ref={statRef}
          className="hero-parallax mt-16 sm:mt-24 grid grid-cols-2 gap-8 border-t border-graphite/50 pt-10 sm:grid-cols-4"
        >
          <div data-reveal data-reveal-delay={0}>
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-graphite">
              Patents
            </p>
            <p className="mt-2 text-4xl font-bold text-bone">02</p>
          </div>
          <div data-reveal data-reveal-delay={100}>
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-graphite">
              Client sites
            </p>
            <p className="mt-2 text-4xl font-bold text-bone">50+</p>
          </div>
          <div data-reveal data-reveal-delay={200}>
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-graphite">
              Internships
            </p>
            <p className="mt-2 text-4xl font-bold text-bone">04</p>
          </div>
          <div data-reveal data-reveal-delay={300}>
            <p className="font-mono text-[0.72rem] uppercase tracking-widest text-graphite">
              CGPA
            </p>
            <p className="mt-2 text-4xl font-bold text-bone">9.1</p>
          </div>
        </div>
      </div>
    </section>
  );
}
