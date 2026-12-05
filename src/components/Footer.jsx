import { Moon, Sun, Terminal } from "lucide-react";
import { useTheme } from "../context/useTheme";
import { profile } from "../data/content";
import FruitStickerFooter from "./ui/fruit-sticker-footer";

export default function Footer({ onOpenCli }) {
  const { theme, toggleTheme } = useTheme();

  const stickers =
    theme === "dark"
      ? [
          { tech: "esp32", x: 2, y: 66, size: 0.9, rotate: -8, color: "#F8FAFC" },
          { tech: "go", x: 10.5, y: 98, size: 0.72, rotate: 10, color: "#0F172A" },
          { tech: "react", x: 63, y: -28, size: 0.66, rotate: -10, shape: "oval", behind: true, color: "#111827" },
          { tech: "python", x: 99, y: 84, size: 0.58, rotate: 6, shape: "oval", color: "#EEF2FF" },
        ]
      : [
          { tech: "esp32", x: 2, y: 66, size: 0.9, rotate: -8, color: "#FFFFFF" },
          { tech: "go", x: 10.5, y: 98, size: 0.72, rotate: 10, color: "#0F172A" },
          { tech: "react", x: 63, y: -28, size: 0.66, rotate: -10, shape: "oval", behind: true, color: "#111827" },
          { tech: "python", x: 99, y: 84, size: 0.58, rotate: 6, shape: "oval", color: "#EEF2FF" },
        ];

  return (
    <FruitStickerFooter
      id="contact"
      headline="Thank You,"
      farewells={["bye!", "ciao!", "cheers!", "adios!", "later!"]}
      lines={[
        "From ESP32 firmware to distributed Go and React systems.",
        "Click a sticker to swap stack tools, or double-click to tidy.",
      ]}
      email={profile.email}
      links={[
        { label: "GitHub", href: profile.github },
        { label: "LinkedIn", href: profile.linkedin },
        { label: "LeetCode", href: profile.leetcode },
        {
          label: "Core Resume",
          href: profile.resume,
          download: "Saunok_Roy_Core_Resume.pdf",
        },
        {
          label: "CS Resume",
          href: profile.resumeCs,
          download: "Saunok_Roy_CS_Resume.pdf",
        },
      ]}
      name={profile.name}
      year={new Date().getFullYear()}
      stickers={stickers}
      accent="var(--color-accent)"
      ink="var(--color-foreground)"
      muted="var(--color-muted)"
      background="var(--color-surface)"
      fontSans="var(--font-sans)"
      barActions={
        <>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            className="fsf-bar-btn"
          >
            {theme === "dark" ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <button type="button" onClick={onOpenCli} className="fsf-bar-btn">
            <Terminal size={13} aria-hidden="true" />
            <span>CLI (Ctrl+K)</span>
          </button>
        </>
      }
    />
  );
}
