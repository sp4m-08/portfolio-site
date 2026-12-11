import { useEffect, useRef, useState } from "react";
import { Menu, Terminal, X, ArrowRight, FileDown } from "lucide-react";
import { navLinks, profile } from "../data/content";
import { LampToggle } from "./ui/lamp-toggle";
import { SplitButton } from "./ui/split-button";

function triggerDownload(href, filename) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function SiteHeader({ onOpenCli, playIntro = true }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#gf-top");
  const progressRef = useRef(null);
  const sectionOffsetsRef = useRef([]);
  const docMetricsRef = useRef({ scrollHeight: 1, innerHeight: 1 });
  const [revealed, setRevealed] = useState(
    () =>
      !playIntro ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  );

  useEffect(() => {
    if (revealed) return;
    const timer = setTimeout(() => setRevealed(true), 250);
    return () => clearTimeout(timer);
  }, [revealed]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Update reading progress bar directly via transform and sync active nav link cleanly using cached doc offsets
  useEffect(() => {
    let rafId = 0;

    const measureOffsets = () => {
      const scrollY = window.scrollY;
      const offsets = [];
      for (const item of navLinks) {
        const el = document.querySelector(item.href);
        if (el) {
          offsets.push({
            href: item.href,
            top: el.getBoundingClientRect().top + scrollY,
          });
        }
      }
      sectionOffsetsRef.current = offsets;
      docMetricsRef.current = {
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
      };
    };

    const sync = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const { scrollHeight, innerHeight } = docMetricsRef.current;
      const maxScroll = Math.max(1, scrollHeight - innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (scrollY + innerHeight >= scrollHeight - 40) {
        setActiveHref((prev) => (prev === "#contact" ? prev : "#contact"));
        return;
      }

      const threshold = scrollY + 140;
      const offsets = sectionOffsetsRef.current;
      let current = navLinks[0]?.href ?? "#gf-top";
      for (let i = 0; i < offsets.length; i++) {
        if (offsets[i].top <= threshold) {
          current = offsets[i].href;
        }
      }
      setActiveHref((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(sync);
    };

    const onLayoutChange = () => {
      measureOffsets();
      onScroll();
    };

    measureOffsets();
    sync();

    const mainEl = document.querySelector("main") ?? document.body;
    const ro =
      typeof ResizeObserver !== "undefined" && mainEl
        ? new ResizeObserver(onLayoutChange)
        : null;
    if (ro && mainEl) ro.observe(mainEl);

    let active = true;
    document.fonts?.ready?.then(() => {
      if (active) onLayoutChange();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayoutChange, { passive: true });
    return () => {
      active = false;
      ro?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayoutChange);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-background)_94%,transparent)] sm:bg-[color-mix(in_srgb,var(--color-background)_84%,transparent)] sm:backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        {/* Brand monogram */}
        <a
          href="#gf-top"
          aria-label={`${profile.name}, home`}
          className={`inline-flex min-h-[44px] items-center gap-1.5 px-1 text-[20px] font-extrabold tracking-[-0.04em] text-[var(--color-foreground)] transition-[opacity,transform,color] duration-500 ${
            revealed ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"
          }`}
        >
          <span>SR</span>
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]"
            aria-hidden="true"
          />
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-4 lg:gap-6">
          {navLinks.map((item, idx) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                style={{ transitionDelay: revealed ? `${idx * 45}ms` : "0ms" }}
                className={`relative py-2 text-[13.5px] transition-[opacity,transform,color] duration-300 ${
                  isActive
                    ? "font-semibold text-[var(--color-foreground)]"
                    : "font-medium text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                } ${revealed ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"}`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--color-accent)] transition-[opacity,transform,color] duration-300 ${
                    isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Actions: Theme toggle, CLI trigger, Resume split action, Primary CTA, Mobile menu */}
        <div
          className={`flex items-center gap-2 transition-[opacity,transform,color] duration-500 ${
            revealed ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"
          }`}
        >
          <LampToggle labelClassName="hidden xl:inline" />

          <button
            type="button"
            onClick={onOpenCli}
            aria-label="Open interactive CLI terminal (Ctrl+K)"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-mono text-[12px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
          >
            <Terminal size={14} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">CLI</span>
            <span className="hidden xl:inline text-[11px] text-[var(--color-muted)]">Ctrl+K</span>
          </button>

          <div className="hidden lg:inline-flex">
            <SplitButton
              label="Resumes"
              icon={<FileDown size={14} strokeWidth={1.75} />}
              onClick={() => triggerDownload(profile.resume, "Saunok_Roy_Core_Resume.pdf")}
              menuLabel="Choose resume PDF to download"
              panelWidth={220}
              menuItems={[
                {
                  id: "core-resume",
                  label: "Core Resume",
                  hint: "ECE",
                  icon: <FileDown size={14} />,
                  onSelect: () =>
                    triggerDownload(profile.resume, "Saunok_Roy_Core_Resume.pdf"),
                },
                {
                  id: "cs-resume",
                  label: "CS Resume",
                  hint: "SWE",
                  icon: <FileDown size={14} />,
                  onSelect: () =>
                    triggerDownload(profile.resumeCs, "Saunok_Roy_CS_Resume.pdf"),
                },
              ]}
            />
          </div>

          <a
            href="#contact"
            className="hidden sm:inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 text-[13px] font-semibold text-[var(--color-background)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span>Say hello</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[13px] font-medium text-[var(--color-foreground)]"
          >
            {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Scroll progress hairline */}
      <div aria-hidden="true" className="h-[2px] w-full overflow-hidden bg-transparent">
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-[var(--color-accent)] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-4"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "location" : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-[15px] hover:bg-[var(--color-surface)] ${
                    isActive
                      ? "bg-[var(--color-surface)] font-semibold text-[var(--color-foreground)]"
                      : "font-medium text-[var(--color-foreground)]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight
                    size={14}
                    className={isActive ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"}
                    aria-hidden="true"
                  />
                </a>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a
                href={profile.resume}
                download="Saunok_Roy_Core_Resume.pdf"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--color-foreground)] px-3 text-[13px] font-semibold text-[var(--color-background)]"
              >
                Core Resume
              </a>
              <a
                href={profile.resumeCs}
                download="Saunok_Roy_CS_Resume.pdf"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[13px] font-semibold text-[var(--color-foreground)]"
              >
                CS Resume
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
