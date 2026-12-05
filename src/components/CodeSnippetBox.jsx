import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CodeSnippetBox({ lines, file = "snippet.txt" }) {
  const [copied, setCopied] = useState(false);

  if (!lines || lines.length === 0) return null;

  const handleCopy = async () => {
    const raw = lines.map(([text]) => text).join("\n");
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0D0F14] text-[#E5E7EB]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-[11.5px] tracking-wide text-[#9CA3AF]">
          {file}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${file} snippet`}
          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 font-mono text-[11px] text-[#E5E7EB] transition-colors hover:border-[#60A5FA]"
        >
          {copied ? (
            <>
              <Check size={12} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto px-4 py-4">
        {lines.map(([text, kind], i) => (
          <div
            key={i}
            className={`code-line ${
              kind === "comment"
                ? "text-[#8B93A1] italic"
                : kind === "dim"
                  ? "text-[#B8BFC9]"
                  : kind === "accent"
                    ? "text-[#7DD3FC] font-medium"
                    : "text-[#F3F4F6]"
            }`}
          >
            {text || "\u00A0"}
          </div>
        ))}
      </div>
    </div>
  );
}
