import { CopyButton } from "./ui/copy-button";

export default function CodeSnippetBox({ lines, file = "snippet.txt" }) {
  if (!lines || lines.length === 0) return null;

  const raw = lines.map(([text]) => text).join("\n");

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0D0F14] text-[#E5E7EB]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-[11.5px] tracking-wide text-[#9CA3AF]">
          {file}
        </span>
        <CopyButton
          text={raw}
          label="Copy"
          copiedLabel="Copied"
          showLabel
          size="xs"
          variant="dark"
          aria-label={`Copy ${file} snippet`}
        />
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
