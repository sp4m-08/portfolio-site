import { GitBranch, AtSign, FileText, Terminal } from "lucide-react";
import { profile } from "../data/content";

export default function Footer({ onOpenCli }) {
  return (
    <footer className="footer-void px-5 pt-12 pb-32 sm:px-8 sm:pb-36 border-t border-bone/10 bg-ink/90 relative z-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[0.78rem] tracking-wider text-[#757f7f]">
              Saunok Roy &copy; {new Date().getFullYear()}
            </p>
            <p className="mt-1 font-mono text-[0.72rem] text-[#5f6969]">
              Full-Stack Engineer &amp; Embedded Systems Developer
            </p>
          </div>

          {/* Center / Action: CLI Launcher Button */}
          <button
            onClick={onOpenCli}
            className="flex items-center gap-2 font-mono text-xs text-lime bg-lime/[0.08] hover:bg-lime/[0.15] border border-lime/30 px-3.5 py-1.5 rounded-full transition-all duration-200 shadow-[0_0_15px_rgba(198,244,50,0.1)] group"
            title="Launch Interactive Terminal (Press ~ or Ctrl+K)"
          >
            <Terminal size={13} className="text-lime animate-pulse" />
            <span className="font-bold tracking-wider">LAUNCH CLI TERMINAL</span>
            <span className="font-mono text-[0.65rem] text-graphite hidden md:inline group-hover:text-lime/80">
              [Ctrl+K]
            </span>
          </button>

          {/* Social Endpoints */}
          <div className="flex items-center gap-4">
            <a
              href={`mailto:${profile.email}`}
              className="font-mono text-[0.78rem] tracking-wide text-[#9aa3a3] transition-colors hover:text-lime"
              aria-label="Email"
            >
              <AtSign size={16} strokeWidth={1.5} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[0.78rem] tracking-wide text-[#9aa3a3] transition-colors hover:text-lime"
              aria-label="LinkedIn"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[0.78rem] tracking-wide text-[#9aa3a3] transition-colors hover:text-lime"
              aria-label="GitHub"
            >
              <GitBranch size={16} strokeWidth={1.5} />
            </a>
            <a
              href={profile.leetcode}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[0.78rem] tracking-wide text-[#9aa3a3] transition-colors hover:text-lime"
              aria-label="LeetCode"
              title="LeetCode Profile (u/saunok)"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .666-1.607L9.4 7.69l3.12-3.336 4.962 4.962a1.38 1.38 0 0 0 1.952-1.951L14.444.438A1.364 1.364 0 0 0 13.483 0zm-2.88 12.025a1.38 1.38 0 0 0-1.38 1.38v.01a1.38 1.38 0 0 0 1.38 1.38h7.994a1.38 1.38 0 0 0 1.38-1.38v-.01a1.38 1.38 0 0 0-1.38-1.38H10.603z" />
              </svg>
            </a>
            <a
              href={profile.resume}
              download
              className="font-mono text-[0.78rem] tracking-wide text-[#9aa3a3] transition-colors hover:text-lime"
              aria-label="Download Resume"
            >
              <FileText size={16} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
