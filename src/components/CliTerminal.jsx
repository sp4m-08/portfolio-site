import { useState, useRef, useEffect } from "react";
import { Terminal, X, Maximize2, Minimize2, Check } from "lucide-react";
import { useTheme } from "../context/useTheme";
import { profile, projects, experience, patents, skills } from "../data/content";

const SUGGESTIONS = [
  "help",
  "projects",
  "skills",
  "experience",
  "patents",
  "theme",
  "contact",
  "clear",
];

export default function CliTerminal({ isOpen, onClose }) {
  const { theme, toggleTheme, setTheme } = useTheme();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([
    {
      type: "system",
      text: "Type 'help' or click a command below. Press Esc to close.",
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [commandHistory, setCommandHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const executeCommand = (cmdStr) => {
    const rawCmd = cmdStr.trim();
    const cmd = rawCmd.toLowerCase();
    if (!cmd) return;

    setCommandHistory((prev) => [...prev, rawCmd]);
    setHistoryIndex(-1);

    const newHistory = [...history, { type: "input", text: `guest@saunok:~$ ${rawCmd}` }];

    if (cmd === "theme" || cmd === "theme toggle") {
      const next = theme === "dark" ? "light" : "dark";
      toggleTheme();
      newHistory.push({
        type: "output",
        text: `Switched color theme to ${next}.`,
      });
    } else if (cmd === "theme light" || cmd === "theme dark") {
      const next = cmd.endsWith("light") ? "light" : "dark";
      setTheme(next);
      newHistory.push({
        type: "output",
        text: `Color theme set to ${next}.`,
      });
    } else {
      switch (cmd) {
        case "help":
          newHistory.push({
            type: "output",
            text: `AVAILABLE COMMANDS:
  projects       List 5 full-stack & embedded projects
  skills         Show languages, protocols & databases
  experience     Review 4 engineering internships
  patents        Show 2 Indian Patent Publications
  theme          Toggle light/dark theme (or: theme light | theme dark)
  contact        Show email, GitHub, LinkedIn & LeetCode
  clear          Reset terminal output
  exit           Close terminal`,
          });
          break;
        case "projects":
          newHistory.push({
            type: "output",
            text: projects
              .map((p) => `  [${p.index}] ${p.title} (${p.category})\n      ${p.tags.join(", ")}`)
              .join("\n\n"),
          });
          break;
        case "skills":
        case "tech":
          newHistory.push({
            type: "output",
            text: skills.map((s) => `  ${s.category}: ${s.items.join(", ")}`).join("\n"),
          });
          break;
        case "experience":
          newHistory.push({
            type: "output",
            text: experience
              .map((e) => `  ${e.company} [${e.period}] | ${e.role} (${e.location})`)
              .join("\n"),
          });
          break;
        case "patents":
          newHistory.push({
            type: "output",
            text: patents
              .map((p) => `  ${p.status} (${p.date})\n  ${p.title}`)
              .join("\n\n"),
          });
          break;
        case "contact":
          newHistory.push({
            type: "output",
            text: `Email:    ${profile.email}
LinkedIn: ${profile.linkedin}
GitHub:   ${profile.github}
LeetCode: ${profile.leetcode}
Phone:    ${profile.phoneDisplay} (${profile.location})`,
          });
          break;
        case "exit":
        case "close":
        case "quit":
          onClose();
          return;
        case "clear":
          setHistory([]);
          setInput("");
          return;
        default:
          newHistory.push({
            type: "error",
            text: `Command not found: '${rawCmd}'. Type 'help' to list available commands.`,
          });
      }
    }

    setHistory(newHistory);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      executeCommand(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIndex = historyIndex + 1;
        if (nextIndex < commandHistory.length) {
          setHistoryIndex(nextIndex);
          setInput(commandHistory[commandHistory.length - 1 - nextIndex]);
        }
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(commandHistory[commandHistory.length - 1 - nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput("");
      }
    }
  };

  const handleCopyEmail = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cli-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-foreground)] shadow-2xl transition-all duration-200 ${
          isMaximized ? "max-w-6xl h-[85vh]" : "max-w-3xl h-[520px]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold">
            <Terminal size={14} className="text-[var(--color-accent)]" aria-hidden="true" />
            <span id="cli-modal-title">saunok-cli</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 font-mono text-[11px] hover:border-[var(--color-accent)]"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-[var(--color-accent)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <span>Copy email</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMaximized((prev) => !prev)}
              aria-label={isMaximized ? "Restore terminal size" : "Maximize terminal"}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-accent)]"
            >
              {isMaximized ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close terminal"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-accent)]"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Log */}
        <div
          className="flex-1 cursor-text space-y-3 overflow-y-auto p-5 font-mono text-xs sm:text-sm leading-relaxed select-text"
          onClick={() => inputRef.current?.focus()}
        >
          {history.map((item, idx) => (
            <div key={idx} className="whitespace-pre-wrap">
              {item.type === "input" && (
                <span className="font-semibold text-[var(--color-accent)]">{item.text}</span>
              )}
              {item.type === "system" && (
                <span className="text-[var(--color-muted)]">{item.text}</span>
              )}
              {item.type === "output" && <span>{item.text}</span>}
              {item.type === "error" && (
                <span className="text-red-500 font-medium">{item.text}</span>
              )}
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1">
            <label htmlFor="cli-input-field" className="sr-only">
              Terminal command input
            </label>
            <span className="shrink-0 font-semibold text-[var(--color-accent)]">
              guest@saunok:~$
            </span>
            <input
              id="cli-input-field"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]"
              placeholder="Type 'help' or select a command below"
              autoComplete="off"
              spellCheck="false"
            />
          </div>
          <div ref={bottomRef} />
        </div>

        {/* Quick Commands */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
          {SUGGESTIONS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => executeCommand(cmd)}
              className="min-h-[36px] rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 font-mono text-xs hover:border-[var(--color-accent)]"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
