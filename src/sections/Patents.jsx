import { useEffect, useState } from "react";
import { Award, CheckCircle2, FileText, X } from "lucide-react";
import CaseStackScroll from "../components/ui/case-stack-scroll";
import { buildSegregatedDeck } from "../data/credentials";

const { cards, groups } = buildSegregatedDeck();

export default function Patents() {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="patents"
      aria-label="Indian Patent Publications, achievements, and certifications"
      className="scroll-mt-0 relative w-full border-t border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-foreground)]"
    >
      <CaseStackScroll
        cards={cards}
        groups={groups}
        tagline={["Patents, achievements", "& certifications."]}
        ctaLabel="Inspect record"
        countLabel="credentials"
        cursorLabel="Inspect"
        scrollSync={true}
        scrollPerCard={0.28}
        height="100svh"
        onSelect={(card) => setSelected(card)}
      />

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="patent-modal-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 text-[var(--color-foreground)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                {selected.kindLabel === "Indian Patent Publication" ? (
                  <FileText size={15} aria-hidden="true" />
                ) : selected.kindLabel === "Achievement" ? (
                  <Award size={15} aria-hidden="true" />
                ) : (
                  <CheckCircle2 size={15} aria-hidden="true" />
                )}
                <span>{selected.category}</span>
              </span>

              <button
                type="button"
                aria-label="Close credential details"
                onClick={() => setSelected(null)}
                className="inline-flex h-11 w-11 -mr-2 -mt-2 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-foreground)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-foreground)_8%,var(--color-background))]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <h3
              id="patent-modal-title"
              className="mt-3 text-2xl font-semibold tracking-tight leading-snug"
            >
              {selected.title}
            </h3>

            <p className="mt-2 font-mono text-xs text-[var(--color-muted)]">
              {selected.identifier} · {selected.date}
            </p>

            <p className="mt-4 text-base leading-relaxed text-[var(--color-muted)]">
              {selected.description}
            </p>

            {Array.isArray(selected.highlights) &&
              selected.highlights.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {selected.highlights.map((item) => (
                    <li
                      key={item}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 font-mono text-xs text-[var(--color-foreground)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </div>
      )}
    </section>
  );
}
