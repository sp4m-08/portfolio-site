import { useState } from "react";
import { ArrowUpRight, CheckCircle2, FileText, AlertCircle, Send } from "lucide-react";
import { profile } from "../data/content";

const contactLinks = [
  { label: "Email", display: profile.email, href: `mailto:${profile.email}` },
  { label: "LinkedIn", display: "linkedin.com/in/saunok-roy", href: profile.linkedin },
  { label: "GitHub", display: "github.com/sp4m-08", href: profile.github },
  { label: "LeetCode", display: "leetcode.com/u/saunok", href: profile.leetcode },
];

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle | submitting | sent | error
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (!cleanName || !cleanEmail || !cleanMsg) {
      setStatus("error");
      setErrorMsg("Please fill out your name, email address, and message before sending.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus("error");
      setErrorMsg("Enter a valid email address so I can reply to you.");
      return;
    }

    setStatus("submitting");
    setErrorMsg("");

    const subject = encodeURIComponent(`Portfolio inquiry from ${cleanName}`);
    const body = encodeURIComponent(`Name: ${cleanName}\nReply-To: ${cleanEmail}\n\n${cleanMsg}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;

    setTimeout(() => {
      setStatus("sent");
    }, 250);
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setMessage("");
    setStatus("idle");
    setErrorMsg("");
  };

  return (
    <section
      id="contact"
      className="border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-20 sm:px-8 sm:py-28 text-[var(--color-foreground)]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          {/* Left: Direct Channels & Resume Downloads */}
          <div>
            <h2 className="text-[clamp(2.1rem,4.5vw,3.8rem)] font-semibold tracking-[-0.03em] leading-[1.05]">
              Get in touch
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--color-muted)]">
              Available for full-stack software engineering, embedded IoT firmware roles, and research collaborations across {profile.location} or remote.
            </p>

            <div className="mt-8 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                  className="group flex min-h-[56px] items-center justify-between gap-4 py-3.5 transition-colors hover:text-[var(--color-accent)]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:gap-6">
                    <span className="w-24 font-mono text-xs uppercase tracking-wider text-[var(--color-muted)]">
                      {link.label}
                    </span>
                    <span className="text-base font-medium">{link.display}</span>
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="shrink-0 text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={profile.resume}
                download
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 text-sm font-semibold text-[var(--color-background)] transition-transform hover:-translate-y-0.5"
              >
                <FileText size={15} aria-hidden="true" />
                <span>Core Engineering Resume</span>
              </a>
              <a
                href={profile.resumeCs}
                download
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-foreground)] hover:border-[var(--color-accent)]"
              >
                <FileText size={15} aria-hidden="true" />
                <span>CS / Full-Stack Resume</span>
              </a>
            </div>
          </div>

          {/* Right: Direct Email Composer with explicit validation & states */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
            <h3 className="text-xl font-semibold">Send a direct note</h3>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Composes an email directly to {profile.email} with your details prefilled.
            </p>

            {status === "sent" ? (
              <div
                role="status"
                className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Email client opened</p>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">
                      Your message to {profile.email} is ready to send. You can also reach me at {profile.phoneDisplay}.
                    </p>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--color-border)] px-4 text-xs font-mono font-medium hover:border-[var(--color-accent)]"
                    >
                      Write another note
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block font-mono text-xs font-medium text-[var(--color-foreground)]">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-mono text-xs font-medium text-[var(--color-foreground)]">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="mt-1.5 w-full min-h-[44px] rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-xs font-medium text-[var(--color-foreground)]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share role details, project scope, or collaboration notes..."
                    className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]"
                  />
                </div>

                {status === "error" && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-[var(--color-foreground)]"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-foreground)] px-5 text-sm font-semibold text-[var(--color-background)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <Send size={15} aria-hidden="true" />
                  <span>{status === "submitting" ? "Opening email..." : "Compose email"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
