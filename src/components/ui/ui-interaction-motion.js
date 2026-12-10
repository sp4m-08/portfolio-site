// Hairline UI · MIT License (adapted cleanly to JavaScript + portfolio theme variables)
// Copyright (c) 2026 Hairline UI · https://hairlineui.com/license#components

import * as React from "react";

export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_SETTLE = "cubic-bezier(0.22, 1.18, 0.36, 1)";
export const EASE_THROW = "cubic-bezier(0.34, 1.36, 0.64, 1)";

export const INTERACTION_PRESS =
  "transition-[background-color,color,box-shadow,opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";

export const INTERACTION_FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (notify) => {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

export const useInteractionReducedMotion = () =>
  React.useSyncExternalStore(
    subscribe,
    () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false),
    () => false
  );

export function interactionIcon(on, reduced) {
  return {
    opacity: on ? 1 : 0,
    transform: on ? "none" : "scale(0.6)",
    filter: on ? "blur(0px)" : "blur(3px)",
    transition: reduced
      ? "none"
      : `opacity 220ms ${EASE_OUT}, transform 380ms ${EASE_OUT}, filter 220ms ${EASE_OUT}`,
  };
}

export const MATERIAL_LIFT =
  "shadow-[0_1px_1.5px_rgb(0_0_0/0.07),0_3px_8px_-2px_rgb(0_0_0/0.1),inset_0_0.5px_0_rgb(255_255_255/0.8)] dark:shadow-[0_1px_2px_rgb(0_0_0/0.5),0_4px_10px_-2px_rgb(0_0_0/0.35),inset_0_0.5px_0_rgb(255_255_255/0.1)]";

export const MATERIAL_RECESS =
  "shadow-[inset_0_1px_2.5px_rgb(0_0_0/0.09),inset_0_-0.5px_0_rgb(255_255_255/0.7)] dark:shadow-[inset_0_1px_3px_rgb(0_0_0/0.45),inset_0_-0.5px_0_rgb(255_255_255/0.07)]";

const SPRING_STEP = 1 / 240;
const runningSprings = new Set();
const springPainters = new Set();
let springFrame = 0;
let springLast = 0;
let springSpare = 0;

function springTick(now) {
  springSpare += Math.min((now - springLast) / 1000, 0.05);
  springLast = now;
  while (springSpare >= SPRING_STEP) {
    runningSprings.forEach((spring) => spring.step());
    springSpare -= SPRING_STEP;
  }
  const painters = [...springPainters];
  springPainters.clear();
  painters.forEach((paint) => paint());
  springFrame = runningSprings.size ? requestAnimationFrame(springTick) : 0;
}

function wakeSprings(spring) {
  runningSprings.add(spring);
  if (springFrame) return;
  springSpare = 0;
  springFrame = requestAnimationFrame((now) => {
    springLast = now - 1000 / 60;
    springTick(now);
  });
}

export function createSpring(initial, config, onFrame, precision = 0.01) {
  let value = initial;
  let velocity = 0;
  let target = initial;
  let { stiffness, damping, mass = 1 } = config;
  const running = {
    step() {
      velocity += ((-stiffness * (value - target) - damping * velocity) / mass) * SPRING_STEP;
      value += velocity * SPRING_STEP;
      if (Math.abs(value - target) < precision && Math.abs(velocity) < precision * 10) {
        value = target;
        velocity = 0;
        runningSprings.delete(running);
      }
      springPainters.add(onFrame);
    },
  };
  return {
    get: () => value,
    getVelocity: () => velocity,
    getTarget: () => target,
    set(next) {
      if (next === target && !runningSprings.has(running)) return;
      target = next;
      wakeSprings(running);
    },
    push(speed) {
      velocity += speed;
      wakeSprings(running);
    },
    jump(next) {
      value = next;
      target = next;
      velocity = 0;
      runningSprings.delete(running);
      onFrame();
    },
    configure(next) {
      ({ stiffness, damping, mass = 1 } = next);
    },
    stop() {
      runningSprings.delete(running);
    },
  };
}

export function rubberBand(overshoot, dimension = 320, constant = 0.55) {
  const d = dimension || 320;
  const abs = Math.abs(overshoot);
  return Math.sign(overshoot) * (1 - 1 / ((abs * constant) / d + 1)) * d;
}
