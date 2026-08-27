---
name: Saunok Roy Portfolio
description: Bioluminescent Laboratory for full-stack firmware & web telemetry systems
colors:
  primary: "#c6f432"
  primary-dim: "#a8d42a"
  cyan-accent: "#00ADD8"
  cyan-light: "#9ee0ff"
  dark-ink: "#0a0a0b"
  light-bone: "#fafaf9"
  bone-muted: "#efede8"
  bone-light: "#e2e4e8"
  bone-subtle: "#cfcfcd"
  graphite: "#6f7a7a"
  graphite-dim: "#9aa3a3"
  graphite-soft: "#9ca3af"
  graphite-slate: "#6b7280"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 7.5vw, 7.5rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  display-compact:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 5vw, 3.4rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 5vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "JetBrains Mono, Roboto Mono, monospace"
    fontSize: "0.78rem"
    fontWeight: 500
    letterSpacing: "0.12em"
  label-base:
    fontFamily: "JetBrains Mono, Roboto Mono, monospace"
    fontSize: "0.82rem"
    fontWeight: 500
    letterSpacing: "0.10em"
  label-sm:
    fontFamily: "JetBrains Mono, Roboto Mono, monospace"
    fontSize: "0.72rem"
    fontWeight: 500
    letterSpacing: "0.14em"
rounded:
  xs: "0.5rem"
  sm: "6px"
  base: "0.9rem"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.dark-ink}"
    textColor: "{colors.light-bone}"
    rounded: "{rounded.full}"
    padding: "14px 28px"
  button-primary-hover:
    backgroundColor: "{colors.primary}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.bone-muted}"
    rounded: "{rounded.full}"
    padding: "14px 28px"
---

# Design System: Saunok Roy Portfolio

## Overview

**Creative North Star: "The Bioluminescent Cybernetic Laboratory"**

This visual system lives at the precise nexus of raw hardware telemetry and ultra-refined web graphics. It repudiates sterile SaaS templates in favor of a moody, high-contrast digital proving ground where low-level microcontrollers (ESP32, FreeRTOS, Modbus) emit energetic bioluminescent lime and electric cyan pulses against a void of deep graphite and obsidian ink.

The atmosphere is tactile, scientific, and responsive. Surfaces utilize subtle glassmorphism with dynamic 3D perspective tilts, raycaster-driven planetary solar systems, and interactive magnetic micro-interactions that reward curiosity without impeding technical legibility.

**Key Characteristics:**
- **High-Contrast Bioluminescence**: Deep obsidian `#0a0a0b` backgrounds illuminated by `#c6f432` lime accents and `#00ADD8` cybernetic cyan.
- **Physical-Digital Duality**: Strict typography pairing crisp sans-serif headings (`Inter`) with monospace firmware diagnostics (`JetBrains Mono`).
- **Tactile Spatial Depth**: Three.js WebGL planetary orbits, 3D card tilt & glare physics, and real-time cursor pupil tracking.
- **Seamless Motion Continuity**: Hardware-accelerated smooth scrolling (`Lenis`), GSAP ScrollTrigger reveals, and elastic spring rebounds.

## Colors

The palette balances dark ink voids with radioactive precision accents that mimic oscilloscope phosphor traces and LED diagnostic beacons.

### Primary
- **Bioluminescent Lime** (`#c6f432`): Active signal states, pulse indicators, hover borders, and hero focal points.
- **Lime Dim** (`#a8d42a`): Secondary interactive highlights and subtle hover halos.

### Secondary
- **Electric Cyan** (`#00ADD8`): Low-level telemetry indicators, secondary orbital paths, and network signal nodes.
- **Cyan Light** (`#9ee0ff`): Micro-pulse highlights and active telemetry tooltips.

### Neutral
- **Dark Ink Void** (`#0a0a0b`): The foundational canvas for dark mode and deep hero viewports.
- **Light Bone** (`#fafaf9` / `#efede8`): Primary text foreground in dark mode and light canvas background.
- **Bone Light** (`#e2e4e8` / `#cfcfcd`): High-clarity secondary text and border highlights.
- **Graphite** (`#6f7a7a` / `#9aa3a3` / `#9ca3af` / `#6b7280`): Monospace metadata, subtle borders, and inactive orbital tracks.

### Named Rules
**The Phosphor Rarity Rule.** Primary lime (`#c6f432`) is treated as active electricity: reserved strictly for interactive vectors, status dots, and focus states, occupying $\le 10\%$ of any viewport surface to maximize visual punch.

## Typography

**Display Font:** Inter / Inter Tight (system-ui fallback)  
**Body Font:** Inter  
**Label/Mono Font:** JetBrains Mono / Roboto Mono  

**Character:** Technical authority meets modern editorial precision. Headings command weight with tight negative letter-spacing, while code snippets and system stats present crisp, unhurried monospace clarity.

### Hierarchy
- **Display** (700, `clamp(2.5rem, 7.5vw, 7.5rem)`, 1.02): Hero headline and kinetic interactive name title.
- **Display Compact** (700, `clamp(1.6rem, 5vw, 3.4rem)`, 1.05): Compact section headlines and modal overlays.
- **Headline** (600, `clamp(2.2rem, 5vw, 4rem)`, 1.05): Section title anchors.
- **Title** (500, `1.5rem` / `24px`, 1.2): Project titles, leadership roles, and patent cards.
- **Body** (400, `1.125rem` / `18px`, 1.6): Narrative project descriptions, restricted to $\le 68\text{ch}$.
- **Body Sm** (400, `0.9rem` / `14.4px`, 1.5): Secondary card notes and telemetry metrics.
- **Label** (500, `0.78rem` / `12px`, `0.12em` tracking, uppercase): System telemetry, dates, categories, and section counters.
- **Label Base** (500, `0.82rem` / `13px`, `0.10em` tracking): Navigation items and status pills.
- **Label Sm** (500, `0.72rem` / `11.5px`, `0.14em` tracking): Micro tags and hardware protocol labels.

### Named Rules
**The Dual-Register Rule.** High-level concepts and achievements use proportional sans-serif; all technical metadata, pinouts, protocols, dates, and code preview tokens must strictly render in monospace.

## Layout

- **Container Model**: Max-width of `72rem` (`1152px` max-w-6xl) with fluid responsive padding `px-5 sm:px-8`.
- **Rhythm & Spacing**: Generous section padding `py-28` (`112px`) giving each technical domain breathing room.
- **Responsive Flex/Grid**: Asymmetrical dual-column splits (`1.3fr_1fr` in Hero and About) collapsing gracefully to single-column on mobile viewports.

## Elevation & Depth

Surfaces eschew muddy drop shadows in favor of tonal glassmorphism, glowing edge borders, and multi-axis 3D perspective transforms.

### Shadow Vocabulary
- **Bioluminescent Glow** (`0 0 20px rgba(198, 244, 50, 0.15)`): Applied on active hover state over interactive badges and buttons.
- **Glassmorphic Elevation** (`0 20px 60px rgba(0, 0, 0, 0.5)`): Applied under 3D canvas viewports and modal overlays.
- **Deep Card Layering** (`0 10px 34px rgba(0, 0, 0, 0.35)`): Subtle resting depth for project and experience cards.

### Named Rules
**The Kinetic Tilt Rule.** Cards resting in the viewport maintain flat, calm tonal contrast; on pointer approach, elements physically elevate with 3D cursor tilt and directional glare reflections.

## Shapes

- **Corner Language**: Generous, smooth curvature on interactive buttons and chips (`rounded-full` / `9999px`), paired with structured `16px` (`rounded-2xl`) card chassis and `24px` (`rounded-3xl`) viewport frames.
- **Borders**: Thin, semi-transparent hairline borders (`1px solid rgba(239, 237, 232, 0.08)`) that brighten to `#c6f432` on focus/hover.

## Components

### Buttons
- **Shape:** Pill (`rounded-full` / `9999px`)
- **Primary:** Filled dark ink (`#0a0a0b`) in light mode / bone (`#efede8`) in dark mode with smooth translateY hover lift.
- **Ghost:** Bordered `1px solid rgba(239, 237, 232, 0.22)` with bioluminescent lime border and text color shift on hover.
- **Arrow Magnetic:** Square `40px` lime button with internal rotating diagonal arrow and cursor magnetic pull.

### Chips & Badges
- **Style:** Translucent background (`rgba(255, 255, 255, 0.04)`), monospace text, hairline border, with hover elevation.

### Cards / Containers
- **Corner Style:** `rounded-2xl` (`16px`) / `rounded-3xl` (`24px`)
- **Background:** `rgba(20, 20, 22, 0.6)` backdrop blur.
- **Border:** `1px solid rgba(239, 237, 232, 0.08)` transitioning to `lime/40` on hover.

### Navigation
- **Header:** Fixed frosted glass header (`backdrop-blur-md`) with auto-hide on downward scroll, animated liquid indicator, and theme switcher.

## Do's and Don'ts

### Do:
- **Do** maintain the strict contrast between dark obsidian ink and neon lime highlights.
- **Do** preserve 3D perspective transforms and real-time cursor physics across interactive components.
- **Do** ensure `prefers-reduced-motion` is respected across all GSAP and Three.js hooks.
- **Do** keep source code snippets syntax-highlighted with authentic IDE top bars and comment styling.

### Don't:
- **Don't** use generic saturated blues or reds outside calibrated brand tones.
- **Don't** enclose 3D interactive canvases in heavy opaque boxes or unnecessary card borders.
- **Don't** mix proportional fonts into telemetry data or code tokens.
- **Don't** overwhelm the viewport with simultaneous competing animations.
