import { MapPin } from "lucide-react";
import { education, experience, leadership } from "../data/content";

export default function Experience() {
  return (
    <section
      id="experience"
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-20 sm:px-8 sm:py-28 text-[var(--color-foreground)]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="text-[clamp(2rem,4.5vw,3.6rem)] font-semibold tracking-[-0.03em] leading-[1.06]">
            Experience &amp; Academics
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--color-muted)]">
            Four engineering internships across industrial monitoring, MQTT telemetry pipelines, payment APIs, and embedded firmware.
          </p>
        </div>

        {/* Chronological Internship Ledger */}
        <div className="mt-12 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {experience.map((exp) => (
            <article
              key={`${exp.company}-${exp.period}`}
              className="grid gap-6 py-8 md:grid-cols-[0.42fr_1fr] md:gap-12"
            >
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                  {exp.period}
                </p>
                <h3 className="mt-2 text-lg font-semibold">{exp.company}</h3>
                <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--color-muted)]">
                  <MapPin size={12} aria-hidden="true" />
                  <span>{exp.location}</span>
                </p>
              </div>

              <div>
                <h4 className="text-xl sm:text-2xl font-semibold tracking-tight">
                  {exp.role}
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
                  {exp.points.map((pt, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Leadership & Education Asymmetric Split */}
        <div className="mt-16 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
              <div>
                <h3 className="text-xl font-semibold">{leadership.role}</h3>
                <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">
                  {leadership.org} · {leadership.location}
                </p>
              </div>
              <span className="font-mono text-xs font-medium text-[var(--color-accent)]">
                {leadership.period}
              </span>
            </div>

            <ul className="mt-5 space-y-3 text-sm sm:text-base leading-relaxed text-[var(--color-muted)]">
              {leadership.points.map((pt, idx) => (
                <li key={idx} className="flex gap-3">
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-4">
            {education.map((ed) => (
              <article
                key={ed.school}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--color-muted)]">
                  <span>{ed.period}</span>
                  <span>{ed.location}</span>
                </div>
                <h3 className="mt-2 text-lg font-semibold">{ed.school}</h3>
                <p className="mt-1 text-sm text-[var(--color-muted)]">{ed.degree}</p>
                <p className="mt-3 font-mono text-xs font-semibold text-[var(--color-accent)]">
                  {ed.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
