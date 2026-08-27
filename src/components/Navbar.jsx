import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { useTheme } from "../hooks/useTheme";
import { navLinks } from "../data/content";

export default function Navbar() {
  const ids = navLinks.map((l) => l.href.slice(1));
  const activeId = useScrollSpy(ids);
  const indicatorRef = useRef(null);
  const wrapRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  // Liquid indicator: slide the lime pill behind the active link.
  useEffect(() => {
    if (window.innerWidth < 768) return;
    const indicator = indicatorRef.current;
    if (!indicator) return;
    const activeEl = document.querySelector(`.nav-pill[data-id="${activeId}"]`);
    if (!activeEl) return;
    const rect = activeEl.getBoundingClientRect();
    const navRect = indicator.parentElement.getBoundingClientRect();
    const left = rect.left - navRect.left;
    const width = rect.width;
    animate(indicator, {
      left,
      width,
      duration: 400,
      ease: "outQuint",
    });
  }, [activeId]);

  // Hide navbar on scroll down, reveal on scroll up.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        if (y < 120) {
          wrap.classList.remove("is-hidden");
          wrap.classList.add("is-visible");
        } else if (delta > 4) {
          wrap.classList.add("is-hidden");
          wrap.classList.remove("is-visible");
        } else if (delta < -4) {
          wrap.classList.remove("is-hidden");
          wrap.classList.add("is-visible");
        }
        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={wrapRef} className="nav-wrap is-visible">
      <nav className="mx-auto max-w-6xl" aria-label="Primary">
        <div className="nav-inner">
          <span className="mr-2 hidden font-mono text-[0.72rem] tracking-[0.14em] text-graphite sm:inline dark:text-[#8b9696]">
            SR
          </span>

          {/* Desktop pills + liquid indicator */}
          <div className="relative hidden items-center md:flex">
            <span
              ref={indicatorRef}
              className="nav-indicator"
              aria-hidden="true"
            />
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-id={link.href.slice(1)}
                className={`nav-pill ${activeId === link.href.slice(1) ? "active" : ""}`}
              >
                {link.label}
              </a>
            ))}
          </div>

          <span className="ml-auto" />

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="nav-theme-btn"
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* Mobile menu button */}
          <button
            type="button"
            className="nav-menu-btn md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={14} /> : <Menu size={14} />}
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        {/* Mobile stacked menu */}
        {menuOpen && (
          <div className="border-t border-graphite/40 px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`nav-pill ${activeId === link.href.slice(1) ? "active" : ""}`}
                  style={{
                    background:
                      activeId === link.href.slice(1)
                        ? "var(--color-lime)"
                        : "transparent",
                    color:
                      activeId === link.href.slice(1)
                        ? "var(--color-ink)"
                        : "#a9b1b1",
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
