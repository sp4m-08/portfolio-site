import React, { useState, useRef, useEffect } from "react";
import { Terminal, X, Minimize2, Maximize2, Check, Sparkles } from "lucide-react";
import { profile, projects, experience, patents, skills } from "../data/content";

const SUGGESTIONS = [
  "help",
  "projects",
  "skills",
  "experience",
  "patents",
  "contact",
  "sudo hire",
  "clear",
];

export default function CliTerminal({ isOpen, onClose }) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([
    {
      type: "system",
      text: "⚡ SAUNOK-OS v2.6.4 [ESP32-RTOS + Node Telemetry Engine]\nType 'help' or click shortcut chips below to query the system.\nPress 'Esc' or click 'X' to exit terminal.",
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [commandHistory, setCommandHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Global hotkey ESC to close
  useEffect(() => {
    const handleKeyDownGlobal = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDownGlobal);
    return () => window.removeEventListener("keydown", handleKeyDownGlobal);
  }, [isOpen, onClose]);

  // Auto-scroll on new output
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

    switch (cmd) {
      case "help":
        newHistory.push({
          type: "output",
          text: `AVAILABLE COMMANDS:
  • projects     - Inspect 5 full-stack & embedded systems
  • skills       - Dump calibrated language, protocol & database matrix
  • experience   - Review 4 industrial engineering internships
  • patents      - Display 2 Indian Patent Applications & Awards
  • contact      - Fetch direct communication endpoints
  • whoami       - Inspect current session identity
  • uname        - Display kernel & hardware build
  • sudo hire    - Trigger high-priority dispatch protocol
  • clear        - Reset console display
  • exit / close - Dismiss terminal modal`,
        });
        break;

      case "projects":
        const projList = projects
          .map(
            (p) =>
              `  [${p.index}] ${p.title} (${p.category})\n      Stack: ${p.tags.join(", ")}`
          )
          .join("\n\n");
        newHistory.push({
          type: "output",
          text: `FEATURED REPOSITORIES (5 ACTIVE):\n\n${projList}`,
        });
        break;

      case "skills":
      case "tech":
        const skillsList = skills
          .map((s) => `  • ${s.category.padEnd(18)}: ${s.items.join(", ")}`)
          .join("\n");
        newHistory.push({
          type: "output",
          text: `CALIBRATED STACK MATRIX:\n\n${skillsList}`,
        });
        break;

      case "experience":
        const expList = experience
          .map((e) => `  • ${e.company} [${e.period}] - ${e.role} (${e.location})`)
          .join("\n");
        newHistory.push({
          type: "output",
          text: `INDUSTRIAL INTERNSHIPS (4):\n\n${expList}`,
        });
        break;

      case "patents":
        const patList = patents
          .map((p) => `  📜 ${p.title}\n     Status: ${p.status} (${p.date})`)
          .join("\n\n");
        newHistory.push({
          type: "output",
          text: `OFFICIAL PATENT APPLICATIONS:\n\n${patList}`,
        });
        break;

      case "contact":
        newHistory.push({
          type: "output",
          text: `DIRECT TRANSMISSION ENDPOINTS:
  • Email   : ${profile.email}
  • LinkedIn: ${profile.linkedin}
  • GitHub  : ${profile.github}
  • LeetCode: ${profile.leetcode}
  • Phone   : ${profile.phoneDisplay} (${profile.location})`,
        });
        break;

      case "whoami":
        newHistory.push({
          type: "output",
          text: "guest_developer // telemetry_observer [UID: 1001, GID: 1001]",
        });
        break;

      case "uname":
      case "uname -a":
        newHistory.push({
          type: "output",
          text: "Linux saunok-node 6.1.0-esp32 #1 SMP PREEMPT ECE-VIT x86_64 GNU/Linux",
        });
        break;

      case "sudo hire":
      case "hire":
        newHistory.push({
          type: "output",
          highlight: true,
          text: `🚀 ACCESS GRANTED // DISPATCH PROTOCOL INITIALIZED!
Transmission request verified: ${profile.email}
Available for full-stack engineering, embedded IoT firmware, and distributed systems roles worldwide.`,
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
          text: `command not found: '${rawCmd}'. Type 'help' to view available system routines.`,
        });
        break;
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

  const handleCopyEmail = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md transition-all duration-300 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          isMaximized ? "max-w-6xl h-[85vh]" : "max-w-3xl h-[520px]"
        } rounded-2xl border border-bone/20 bg-ink/95 backdrop-blur-2xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.9)] flex flex-col transition-all duration-300`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal Title Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-bone/10 bg-bone/[0.04] select-none">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="h-3 w-3 rounded-full bg-[#ff5f56] hover:opacity-80 transition-opacity flex items-center justify-center group"
              title="Close (Esc)"
            >
              <X size={8} className="text-black opacity-0 group-hover:opacity-100" />
            </button>
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="h-3 w-3 rounded-full bg-[#ffbd2e] hover:opacity-80 transition-opacity"
              title="Minimize/Expand"
            />
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="h-3 w-3 rounded-full bg-[#27c93f] hover:opacity-80 transition-opacity"
              title="Maximize"
            />

            <span className="ml-3 font-mono text-xs text-bone/90 flex items-center gap-1.5 font-bold">
              <Terminal size={14} className="text-lime" />
              <span>saunok-terminal@cloud-node-01:~</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyEmail}
              className="font-mono text-[0.68rem] text-graphite hover:text-lime transition-colors flex items-center gap-1 bg-bone/[0.04] px-2.5 py-1 rounded-md border border-bone/10"
              title="Copy Email Address"
            >
              {copied ? (
                <>
                  <Check size={11} className="text-lime" />
                  <span className="text-lime font-bold">COPIED</span>
                </>
              ) : (
                <span>COPY EMAIL</span>
              )}
            </button>

            <span className="font-mono text-[0.68rem] text-graphite hidden sm:inline">
              [ESC to close]
            </span>
          </div>
        </div>

        {/* Terminal Scrollable Output Area */}
        <div
          className="flex-1 p-5 font-mono text-xs sm:text-sm leading-relaxed overflow-y-auto space-y-3 cursor-text select-text"
          onClick={() => inputRef.current?.focus()}
        >
          {history.map((item, idx) => (
            <div key={idx} className="whitespace-pre-wrap">
              {item.type === "input" && (
                <span className="text-lime font-bold">{item.text}</span>
              )}
              {item.type === "system" && (
                <span className="text-graphite">{item.text}</span>
              )}
              {item.type === "output" && (
                <span className={item.highlight ? "text-lime font-bold" : "text-bone/90"}>
                  {item.text}
                </span>
              )}
              {item.type === "error" && (
                <span className="text-red-400 font-medium">{item.text}</span>
              )}
            </div>
          ))}

          {/* Live Input Line */}
          <div className="flex items-center gap-2 pt-1 text-bone">
            <span className="text-lime font-bold shrink-0">guest@saunok:~$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent text-bone font-mono text-xs sm:text-sm outline-none border-none caret-lime p-0 focus:ring-0"
              placeholder="type 'help' or click command chips below..."
              autoComplete="off"
              spellCheck="false"
            />
          </div>
          <div ref={bottomRef} />
        </div>

        {/* Clickable Quick Command Chips Bar */}
        <div className="px-4 py-3 border-t border-bone/10 bg-bone/[0.02] flex flex-wrap items-center gap-2">
          <span className="font-mono text-[0.65rem] text-graphite uppercase tracking-wider mr-1">
            QUICK RUN:
          </span>
          {SUGGESTIONS.map((cmd) => (
            <button
              key={cmd}
              onClick={() => executeCommand(cmd)}
              className="font-mono text-[0.7rem] px-2.5 py-1 rounded-md border border-bone/10 bg-bone/[0.04] text-bone/80 hover:text-lime hover:border-lime/40 hover:bg-lime/[0.06] transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
