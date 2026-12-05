import { useEffect } from "react";
import { ArrowUpRight, X } from "lucide-react";
import CodeSnippetBox from "./CodeSnippetBox";

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 sm:p-6 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-3xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-6 sm:p-8 text-[var(--color-foreground)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 font-mono text-xs font-semibold text-[var(--color-accent)]">
              {project.index}
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-muted)]">
              {project.category} · {project.date}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 font-mono text-xs text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]"
          >
            <X size={15} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <h3
          id="project-modal-title"
          className="mt-6 text-2xl sm:text-3xl font-semibold tracking-tight leading-snug"
        >
          {project.title}
        </h3>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-muted)]">
          {project.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs text-[var(--color-foreground)]"
            >
              {tag}
            </span>
          ))}
        </div>

        {project.code && (
          <div className="mt-6">
            <CodeSnippetBox lines={project.code} file={project.file} />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
          <div className="flex flex-wrap gap-3">
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 text-sm font-semibold text-[var(--color-background)] transition-transform hover:-translate-y-0.5"
            >
              <span>View repository</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
              >
                <span>Live deployment</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>

          <span className="font-mono text-xs text-[var(--color-muted)]">
            Press Esc to close
          </span>
        </div>
      </div>
    </div>
  );
}
