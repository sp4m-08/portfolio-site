import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ThemeContext } from "./useTheme";

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem("sr-theme");
    if (saved === "dark" || saved === "light") return saved;
    if (document.documentElement.classList.contains("dark")) return "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

function applyThemeDom(nextTheme) {
  const root = document.documentElement;
  const isDark = nextTheme === "dark";
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", isDark ? "#0E0F12" : "#FAFAFA");
  }

  try {
    localStorage.setItem("sr-theme", nextTheme);
  } catch {
    // ignore storage errors
  }
}

function runThemeReveal(fromEl, apply) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    apply();
    return;
  }

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const startVT = document.startViewTransition?.bind(document);

  if (reduced || !fromEl || !startVT) {
    apply();
    return;
  }

  const rect = fromEl.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const style = document.createElement("style");
  style.textContent =
    "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}";
  document.head.appendChild(style);

  try {
    const transition = startVT(() => {
      flushSync(apply);
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
    transition.finished.finally(() => style.remove());
  } catch {
    style.remove();
    apply();
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const lastAppliedRef = useRef(null);

  useEffect(() => {
    if (lastAppliedRef.current === theme) return;
    lastAppliedRef.current = theme;
    applyThemeDom(theme);
  }, [theme]);

  const setTheme = useCallback((next, fromEl = null) => {
    const apply = () => {
      const resolved = next === "dark" ? "dark" : "light";
      lastAppliedRef.current = resolved;
      applyThemeDom(resolved);
      setThemeState(resolved);
    };
    runThemeReveal(fromEl, apply);
  }, []);

  const toggleTheme = useCallback(
    (fromEl = null) => {
      const next = theme === "dark" ? "light" : "dark";
      setTheme(next, fromEl);
    },
    [theme, setTheme]
  );

  const value = useMemo(
    () => ({ theme, toggleTheme, setTheme }),
    [theme, toggleTheme, setTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
