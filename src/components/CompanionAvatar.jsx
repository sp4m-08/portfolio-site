import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MessageSquare, Sparkles, X, Minimize2, Maximize2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const funThoughts = [
  "⚡ Flashing firmware to ESP32...",
  "🛰️ MQTT telemetry stream: OK",
  "🚀 Listening on port 8080",
  "🔧 Reading Modbus TCP registers",
  "✨ 9.1 CGPA & 2 Patents in the bag!",
  "💡 Both C and JavaScript in one week!",
  "🦾 Vision-guided robotic arm online",
  "👋 Scroll down to explore selected work!",
];

/**
 * CompanionAvatar
 * A fun, interactive cybernetic robotic companion that:
 * - Eyes dynamically track your cursor across the entire screen
 * - Body tilts and floats toward your cursor with spring physics
 * - Reacts to scroll speed and section progress
 * - Speaks fun interactive tech quips on click
 * - Can be minimized or dragged
 */
export default function CompanionAvatar() {
  const avatarRef = useRef(null);
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);
  const headRef = useRef(null);
  const bubbleRef = useRef(null);

  const [message, setMessage] = useState(funThoughts[0]);
  const [showBubble, setShowBubble] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [mood, setMood] = useState("happy"); // "happy", "curious", "wink", "surprised"

  // Cursor tracking & Eye physics
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let botX = 0;
    let botY = 0;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      const avatar = avatarRef.current;
      if (!avatar) return;

      const rect = avatar.getBoundingClientRect();
      const botCenterX = rect.left + rect.width / 2;
      const botCenterY = rect.top + rect.height / 2;

      const dx = mouseX - botCenterX;
      const dy = mouseY - botCenterY;
      const dist = Math.hypot(dx, dy);

      // Eye pupil tracking (clamp inside eye socket)
      const maxEyeOffset = 5.5;
      const angle = Math.atan2(dy, dx);
      const eyeOffset = Math.min(dist / 40, maxEyeOffset);
      const eyeX = Math.cos(angle) * eyeOffset;
      const eyeY = Math.sin(angle) * eyeOffset;

      if (leftEyeRef.current && rightEyeRef.current) {
        gsap.to([leftEyeRef.current, rightEyeRef.current], {
          x: eyeX,
          y: eyeY,
          duration: 0.15,
          ease: "power1.out",
        });
      }

      // Head 3D tilt towards mouse
      if (headRef.current) {
        const tiltX = Math.max(-18, Math.min(18, -dy * 0.04));
        const tiltY = Math.max(-22, Math.min(22, dx * 0.04));
        gsap.to(headRef.current, {
          rotateX: tiltX,
          rotateY: tiltY,
          duration: 0.35,
          ease: "power2.out",
        });
      }

      // Perk up when mouse is close
      if (dist < 150) {
        setMood("curious");
      }
    };

    // Scroll reaction: dynamic drift & tilt
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const avatar = avatarRef.current;
      if (!avatar) return;

      const currentScrollY = window.scrollY;
      const scrollVelocity = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      // Small vertical float with scroll velocity
      const driftY = Math.max(-25, Math.min(25, -scrollVelocity * 0.5));
      gsap.to(avatar, {
        y: driftY,
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Pop up random fun thought on click
  const handleAvatarClick = () => {
    setMood("wink");
    const nextMsg =
      funThoughts[Math.floor(Math.random() * funThoughts.length)];
    setMessage(nextMsg);
    setShowBubble(true);

    if (headRef.current) {
      gsap.to(headRef.current, {
        scale: 1.15,
        y: -10,
        duration: 0.18,
        yoyo: true,
        repeat: 1,
        ease: "back.out(2)",
      });
    }

    setTimeout(() => {
      setMood("happy");
    }, 800);
  };

  return (
    <div
      ref={avatarRef}
      className={`fixed bottom-20 sm:bottom-24 right-5 sm:right-8 z-40 transition-all duration-500 select-none ${
        minimized ? "translate-y-12 opacity-80" : ""
      }`}
      style={{ perspective: "1000px" }}
    >
      {/* Interactive Speech Bubble */}
      {showBubble && !minimized && (
        <div
          ref={bubbleRef}
          className="absolute -top-16 right-0 w-64 p-3 rounded-2xl border border-lime/40 bg-ink/90 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.6)] text-bone text-xs font-mono flex items-start justify-between gap-2 animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="flex items-start gap-2">
            <span className="text-lime mt-0.5">💬</span>
            <p className="leading-snug text-bone/90">{message}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowBubble(false);
            }}
            className="text-graphite hover:text-bone transition-colors"
            aria-label="Close message"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Companion Body */}
      <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
        {/* Floating Ambient Aura */}
        <div className="absolute -inset-2 rounded-full bg-lime/20 blur-xl opacity-60 group-hover:opacity-100 group-hover:bg-lime/30 transition-all duration-300 pointer-events-none" />

        {/* 3D Robot Head */}
        <div
          ref={headRef}
          className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-bone/20 bg-ink/80 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.7)] flex flex-col items-center justify-center transition-transform duration-300"
          style={{ transformStyle: "preserve-3d" }}
          title="Click me for IoT telemetry & status!"
        >
          {/* Antenna & LED Light */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-lime shadow-[0_0_10px_#c6f432] animate-pulse" />
            <span className="w-0.5 h-2 bg-graphite/80" />
          </div>

          {/* Cyber Visor Screen */}
          <div className="w-[82%] h-[50%] rounded-xl bg-black/90 border border-lime/30 flex items-center justify-around px-2 shadow-inner overflow-hidden relative">
            {/* Scanline overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(198,244,50,0.06)_51%)] bg-[length:100%_4px] pointer-events-none" />

            {/* Left Eye */}
            <div className="relative w-4 h-4 rounded-full border border-lime/40 bg-lime/10 flex items-center justify-center">
              <div
                ref={leftEyeRef}
                className="w-2.5 h-2.5 rounded-full bg-lime shadow-[0_0_8px_#c6f432] transition-transform duration-75"
              />
            </div>

            {/* Right Eye */}
            <div className="relative w-4 h-4 rounded-full border border-lime/40 bg-lime/10 flex items-center justify-center">
              <div
                ref={rightEyeRef}
                className="w-2.5 h-2.5 rounded-full bg-lime shadow-[0_0_8px_#c6f432] transition-transform duration-75"
              />
            </div>
          </div>

          {/* Sub-chassis branding */}
          <div className="mt-1 flex items-center gap-1 font-mono text-[0.58rem] tracking-wider text-graphite/80 group-hover:text-lime transition-colors">
            <span className="h-1 w-1 rounded-full bg-lime" />
            <span>SP4M-BOT</span>
          </div>

          {/* Control Toggle Minimize */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMinimized(!minimized);
            }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-ink border border-bone/20 text-graphite hover:text-bone flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
            title={minimized ? "Expand companion" : "Minimize companion"}
            aria-label={minimized ? "Expand companion" : "Minimize companion"}
          >
            {minimized ? <Maximize2 size={10} /> : <Minimize2 size={10} />}
          </button>
        </div>
      </div>
    </div>
  );
}
