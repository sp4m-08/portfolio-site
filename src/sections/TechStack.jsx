import { useState } from "react";
import { TechIcon } from "../components/TechIcons";
import { skills } from "../data/content";

export default function TechStack() {
  const [activeCategory, setActiveCategory] = useState("All");
  const categories = ["All", ...skills.map((s) => s.category)];

  const visibleGroups =
    activeCategory === "All"
      ? skills
      : skills.filter((s) => s.category === activeCategory);

  return (
    <section
      id="stack"
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-20 sm:px-8 sm:py-28 text-[var(--color-foreground)]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-semibold tracking-[-0.03em] leading-[1.06]">
              Technical Stack
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--color-muted)]">
              Languages, embedded microcontrollers, hardware protocols, and cloud databases used in production work.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter technical stack by domain"
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                      : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-foreground)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {visibleGroups.map((group) => (
            <div
              key={group.category}
              className="grid gap-4 py-6 md:grid-cols-[0.35fr_1fr] md:items-center md:gap-8"
            >
              <div className="flex items-center justify-between md:block">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  {group.category}
                </h3>
                <span className="font-mono text-xs text-[var(--color-accent)] md:mt-1 md:block">
                  {group.items.length} tools
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {group.items.map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 font-mono text-xs font-medium"
                  >
                    <TechIcon name={item} size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
