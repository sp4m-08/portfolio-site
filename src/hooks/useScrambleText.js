import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * useTypewriterReveal / useScrambleText
 * Clean typewriter effect that types out text character-by-character
 * with a terminal cursor when the section enters the viewport.
 */
export function useTypewriterReveal(finalText, options = {}) {
  const elRef = useRef(null);
  const {
    speedMs = 38, // ms per character
    triggerOnScroll = true,
    start = "top 85%",
    showCursor = true,
  } = options;

  useEffect(() => {
    const el = elRef.current;
    if (!el || !finalText) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = finalText;
      return;
    }

    let intervalId = null;
    let charIndex = 0;
    const textLength = finalText.length;

    // Reset initially
    el.innerHTML = showCursor
      ? `<span class="opacity-0">.</span><span class="typewriter-cursor inline-block text-lime ml-0.5 animate-pulse">|</span>`
      : "";

    const startTyping = () => {
      charIndex = 0;
      intervalId = setInterval(() => {
        charIndex++;
        const currentText = finalText.slice(0, charIndex);

        if (showCursor && charIndex < textLength) {
          el.innerHTML = `${currentText}<span class="typewriter-cursor inline-block text-lime ml-0.5 animate-pulse">|</span>`;
        } else {
          el.textContent = currentText;
        }

        if (charIndex >= textLength) {
          clearInterval(intervalId);
          el.textContent = finalText;
        }
      }, speedMs);
    };

    if (triggerOnScroll) {
      const st = ScrollTrigger.create({
        trigger: el,
        start: start,
        once: true,
        onEnter: startTyping,
      });

      return () => {
        if (intervalId) clearInterval(intervalId);
        st.kill();
      };
    } else {
      startTyping();
      return () => {
        if (intervalId) clearInterval(intervalId);
      };
    }
  }, [finalText, speedMs, triggerOnScroll, start, showCursor]);

  return elRef;
}

// Alias so all existing section imports seamlessly get the typewriter effect
export const useScrambleText = useTypewriterReveal;
export default useTypewriterReveal;
