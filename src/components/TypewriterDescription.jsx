import React, { useState, useEffect } from "react";

const PHRASES = [
  "I build systems end to end — from ESP32 firmware and MQTT pipelines to the React dashboards that visualize them in real time.",
  "Bridging low-level C/C++ FreeRTOS microcontrollers with high-throughput Go & Node cloud backends.",
  "Designing patent-pending assistive hardware and agentic AI full-stack workflows.",
  "Optimizing GORM-backed PostgreSQL queries, Redis caching, and real-time sensor streams.",
];

export default function TypewriterDescription({ className = "" }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [speed, setSpeed] = useState(38);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setCurrentText(PHRASES[0]);
      return;
    }

    const currentFullPhrase = PHRASES[phraseIndex];

    const timer = setTimeout(() => {
      if (!isDeleting) {
        // Typing characters forward
        setCurrentText(currentFullPhrase.slice(0, currentText.length + 1));

        if (currentText.length + 1 === currentFullPhrase.length) {
          // Pause at end of full phrase
          setSpeed(2800);
          setIsDeleting(true);
        } else {
          setSpeed(32 + Math.random() * 20);
        }
      } else {
        // Deleting characters backward
        setCurrentText(currentFullPhrase.slice(0, currentText.length - 1));

        if (currentText.length - 1 === 0) {
          // Move to next phrase
          setIsDeleting(false);
          setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
          setSpeed(450);
        } else {
          setSpeed(18);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, phraseIndex, speed]);

  return (
    <div
      className={`min-h-[4.2rem] sm:min-h-[4.5rem] flex items-start text-base sm:text-lg leading-relaxed text-[#aab4b4] font-normal ${className}`}
      aria-live="polite"
    >
      <span>
        {currentText}
        <span
          className="inline-block w-0.5 h-4 sm:h-5 ml-1 bg-lime align-middle animate-pulse"
          style={{ boxShadow: "0 0 8px rgba(198, 244, 50, 0.8)" }}
          aria-hidden="true"
        />
      </span>
    </div>
  );
}
