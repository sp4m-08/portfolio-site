import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function OscilloscopeSignal() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    let width = (canvas.width = container.clientWidth || 600);
    let height = (canvas.height = 60);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let phase = 0;
    let amplitude = 16;
    let frequency = 0.035;
    let scrollSpeedMultiplier = 1;

    // ScrollTrigger speed reactive
    const speedST = ScrollTrigger.create({
      trigger: container,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const vel = Math.abs(self.getVelocity() || 0);
        scrollSpeedMultiplier = Math.min(1 + vel * 0.0035, 4.5);
      },
    });

    // IntersectionObserver to pause loop offscreen
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: "80px" }
    );
    observer.observe(container);

    let reqId;
    const draw = () => {
      reqId = requestAnimationFrame(draw);
      if (!isVisible) return;

      ctx.clearRect(0, 0, width, height);

      // Background grid lines (oscilloscope screen graticule)
      ctx.strokeStyle = "rgba(239, 237, 232, 0.04)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Horizontal center line
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      // Vertical tick marks
      for (let x = 0; x < width; x += 40) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      ctx.stroke();

      if (!reduced) {
        scrollSpeedMultiplier += (1 - scrollSpeedMultiplier) * 0.05;
        phase += 0.06 * scrollSpeedMultiplier;
      }

      // Draw Main Oscilloscope Waveform (Composite Sine + Digital PWM Spikes)
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#c6f432";
      ctx.shadowColor = "#c6f432";
      ctx.shadowBlur = 10;

      for (let x = 0; x < width; x++) {
        // Dynamic combined wave simulating telemetry clock & analog noise
        const sin1 = Math.sin(x * frequency + phase) * amplitude;
        const sin2 = Math.sin(x * 0.015 - phase * 0.5) * (amplitude * 0.4);
        const squareMod = Math.sin(x * 0.08 + phase * 2) > 0.8 ? 4 : 0;
        const y = height / 2 + sin1 + sin2 + squareMod;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Second Ghost Phosphor Trace (Cyan)
      ctx.beginPath();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(0, 173, 216, 0.45)";
      ctx.shadowColor = "#00ADD8";
      ctx.shadowBlur = 6;

      for (let x = 0; x < width; x++) {
        const sinG = Math.sin(x * (frequency * 1.3) + phase * 0.8) * (amplitude * 0.65);
        const yG = height / 2 + sinG;
        if (x === 0) {
          ctx.moveTo(x, yG);
        } else {
          ctx.lineTo(x, yG);
        }
      }
      ctx.stroke();
    };

    draw();

    const onResize = () => {
      if (!container) return;
      width = canvas.width = container.clientWidth;
      height = canvas.height = 60;
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(reqId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      speedST.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full my-6 h-[60px] sm:h-[65px] rounded-2xl border border-bone/10 bg-ink/90 p-2 backdrop-blur-xl relative overflow-hidden flex items-center shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
