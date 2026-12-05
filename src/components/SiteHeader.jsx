import { useEffect, useState } from "react";
import { Menu, Moon, Sun, Terminal, X, ArrowRight } from "lucide-react";
import { useTheme } from "../context/useTheme";
import { navLinks, profile } from "../data/content";

export default function SiteHeader({ onOpenCli, playIntro = true }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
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

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-background)_86%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        {/* Brand monogram */}
        <a
          href="#gf-top"
          aria-label={`${profile.name}, home`}
          className={`inline-flex min-h-[44px] items-center gap-1.5 px-1 text-[20px] font-extrabold tracking-[-0.04em] text-[var(--color-foreground)] transition-all duration-500 ${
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
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {navLinks.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              style={{ transitionDelay: revealed ? `${idx * 45}ms` : "0ms" }}
              className={`py-2 text-[13.5px] font-medium text-[var(--color-muted)] transition-all duration-300 hover:text-[var(--color-foreground)] ${
                revealed ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions: Theme toggle, CLI trigger, Primary CTA, Mobile menu */}
        <div
          className={`flex items-center gap-2 transition-all duration-500 ${
            revealed ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"
          }`}
        >
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={theme === "dark"}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-[13px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
          >
            {theme === "dark" ? (
              <Sun size={15} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCli}
            aria-label="Open interactive CLI terminal (Ctrl+K)"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-mono text-[12px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
          >
            <Terminal size={14} strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">CLI</span>
            <span className="hidden lg:inline text-[11px] text-[var(--color-muted)]">Ctrl+K</span>
          </button>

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

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-4"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-[15px] font-medium text-[var(--color-foreground)] hover:bg-[var(--color-surface)]"
              >
                <span>{item.label}</span>
                <ArrowRight size={14} className="text-[var(--color-muted)]" aria-hidden="true" />
              </a>
            ))}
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
