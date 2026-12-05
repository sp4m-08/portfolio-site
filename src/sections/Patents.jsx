import { Award, CheckCircle2, FileText } from "lucide-react";
import { awards, leadership, patents } from "../data/content";

export default function Patents() {
  return (
    <section
      id="patents"
      className="border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-20 sm:px-8 sm:py-28 text-[var(--color-foreground)]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-semibold tracking-[-0.03em] leading-[1.06]">
            Patents, Awards &amp; Credentials
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--color-muted)]">
            Filed intellectual property in edge-assisted IoT hardware, competitive hackathon wins, and verified technical training.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
          {/* Left: Patent Filings */}
          <div className="space-y-6">
            {patents.map((p) => (
              <article
                key={p.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--color-accent)]">
                    <FileText size={14} aria-hidden="true" />
                    <span>{p.status}</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    {p.role} · {p.date}
                  </span>
                </div>

                <h3 className="mt-4 text-xl sm:text-2xl font-semibold tracking-tight leading-snug">
                  {p.title}
                </h3>

                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
                  {p.description}
                </p>
              </article>
            ))}
          </div>

          {/* Right: Awards & Certifications */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Hackathon Wins
              </h3>

              <div className="mt-4 divide-y divide-[var(--color-border)]">
                {awards.map((a) => (
                  <div key={a.title} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <Award size={15} className="text-[var(--color-accent)]" aria-hidden="true" />
                        <span>{a.title}</span>
                      </span>
                      <span className="font-mono text-xs text-[var(--color-muted)]">
                        {a.date}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">{a.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                Certifications
              </h3>

              <ul className="mt-4 space-y-3">
                {leadership.certifications.map((cert) => (
                  <li
                    key={cert}
                    className="flex items-center justify-between gap-3 text-sm font-medium"
                  >
                    <span>{cert}</span>
                    <CheckCircle2
                      size={15}
                      className="shrink-0 text-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
