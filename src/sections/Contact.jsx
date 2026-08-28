import { useRef } from "react";
import { ArrowUpRight, Send, Radio, Terminal } from "lucide-react";
import SectionCounter from "../components/SectionCounter";
import { useGsapReveal } from "../hooks/useGsapReveal";
import { profile } from "../data/content";
import Interactive3DCanvas from "../components/Interactive3DCanvas";
import { useScrambleText } from "../hooks/useScrambleText";
import CliTerminal from "../components/CliTerminal";

const contactLinks = [
  {
    label: "Email",
    value: profile.email,
    href: `mailto:${profile.email}`,
    display: "roysaunok@gmail.com",
  },
  {
    label: "LinkedIn",
    value: profile.linkedin,
    href: profile.linkedin,
    display: "in/saunok-roy",
  },
  {
    label: "GitHub",
    value: profile.github,
    href: profile.github,
    display: "sp4m-08",
  },
  {
    label: "LeetCode",
    value: profile.leetcode,
    href: profile.leetcode,
    display: "u/saunok",
  },
];

export default function Contact() {
  const ref = useRef(null);
  const headlineRef = useScrambleText("Get in touch", { duration: 0.8 });

  useGsapReveal(
    {
      selector: ".contact-row",
      style: "slide",
      stagger: 0.1,
      start: "top 85%",
    },
    ref,
  );

  return (
    <section
      id="contact"
      ref={ref}
      className="relative overflow-hidden bg-ink px-5 py-28 text-bone sm:px-8 border-t border-bone/10"
    >
      <div className="mx-auto max-w-6xl">
        <SectionCounter number={7} label="Contact" />

        <div className="mt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-12">
          <div className="max-w-2xl">
            <h2
              ref={headlineRef}
              className="text-[clamp(2.4rem,5.5vw,4.8rem)] font-bold leading-[1.04] tracking-tight font-sans text-bone"
            >
              Get in touch
            </h2>
            <p className="mt-4 text-base sm:text-lg text-bone/70 font-sans">
              Have an idea that needs both C and JavaScript? Reach out for full-stack engineering, embedded IoT firmware, or collaborative research.
            </p>
          </div>

          {/* 3D Telemetry Radar Beacon */}
          <div className="hidden lg:flex items-center justify-center">
            <Interactive3DCanvas
              mode="beacon"
              size={160}
              accentColor="#c6f432"
              secondaryColor="#00ADD8"
            />
          </div>
        </div>

        {/* --- Interactive CLI Terminal Playground --- */}
        <CliTerminal />

        {/* Direct Contact Links */}
        <div className="mt-12">
          <div className="flex items-center justify-between pb-3 border-b border-bone/10 font-mono text-xs text-graphite uppercase tracking-widest">
            <span>DIRECT CHANNELS</span>
            <span className="text-lime">ONE-CLICK CONNECT</span>
          </div>

          {contactLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noreferrer" : undefined}
              className="contact-row group flex items-center justify-between gap-6 border-t border-graphite/40 py-7 transition-colors hover:border-lime/60"
            >
              <div className="flex items-center gap-6">
                <span className="w-16 font-mono text-[0.72rem] uppercase tracking-widest text-graphite sm:w-24">
                  {link.label}
                </span>
                <span className="text-xl text-bone transition-transform duration-300 group-hover:translate-x-2 sm:text-2xl font-sans">
                  {link.display}
                </span>
              </div>
              <ArrowUpRight
                size={22}
                strokeWidth={1.5}
                className="shrink-0 text-graphite transition-all duration-300 group-hover:rotate-45 group-hover:text-lime"
              />
            </a>
          ))}
        </div>

        <p className="contact-row mt-10 font-mono text-sm text-graphite flex items-center gap-2">
          <Radio size={14} className="text-lime animate-pulse" />
          <span>{profile.phoneDisplay} &middot; {profile.location} &middot; AVAILABLE WORLDWIDE</span>
        </p>
      </div>
    </section>
  );
}
