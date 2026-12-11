import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TechIcon } from "../TechIcons";
import { InteractiveGrid } from "./interactive-grid";

const SCRIPT_STROKE = 34;
const SCRIPT_TOP = -230;
const SCRIPT_BOTTOM = 125;

const IN = "M0,-14C6,-20 ";
const out = (w) => " " + (w - 7) + ",-7 " + w + ",-14";
const outFlat = (w) => " " + (w - 6) + ",-12 " + w + ",-14";
const bowl = (l, r) => {
  const m = (l + r) / 2;
  return (
    "C" +
    (m + 6) +
    ",-104 " +
    (l + 2) +
    ",-92 " +
    l +
    ",-52C" +
    (l - 1) +
    ",-18 " +
    (l + 12) +
    ",-3 " +
    (m - 2) +
    ",-3C" +
    (r - 8) +
    ",-3 " +
    (r + 2) +
    ",-30 " +
    (r + 2) +
    ",-62"
  );
};
const over = (l, r) =>
  IN +
  (l - 2) +
  ",-50 " +
  (l + 14) +
  ",-88C" +
  (l + 26) +
  ",-104 " +
  (r - 10) +
  ",-104 " +
  r +
  ",-94";
const down = (x, w) =>
  "C" +
  (x - 1) +
  ",-60 " +
  (x - 4) +
  ",-24 " +
  (x - 2) +
  ",-12C" +
  x +
  ",-2 " +
  (x + 8) +
  ",-1 " +
  (x + 14) +
  ",-4C" +
  (w - 12) +
  ",-6" +
  out(w);
const stem = (x, top, w) => "M" + x + "," + top + down(x, w);
const arch = (x0, x1) =>
  "C" +
  (x0 + 4) +
  ",-60 " +
  (x0 + 14) +
  ",-98 " +
  ((x0 + x1) / 2 + 2) +
  ",-98C" +
  (x1 + 6) +
  ",-98 " +
  (x1 + 4) +
  ",-70 " +
  (x1 + 1) +
  ",-44";
const loopUp = (x) =>
  IN +
  (x + 18) +
  ",-40 " +
  (x + 38) +
  ",-108C" +
  (x + 52) +
  ",-152 " +
  (x + 48) +
  ",-200 " +
  (x + 26) +
  ",-198C" +
  (x + 4) +
  ",-196 " +
  (x - 2) +
  ",-150 " +
  x +
  ",-110";
const loopDown = (x, w) =>
  "C" +
  x +
  ",-30 " +
  (x - 1) +
  ",30 " +
  (x - 6) +
  ",62C" +
  (x - 12) +
  ",94 " +
  (x - 42) +
  ",104 " +
  (x - 48) +
  ",82C" +
  (x - 54) +
  ",58 " +
  (x - 14) +
  ",8 " +
  (x + 12) +
  ",-6C" +
  (w - 12) +
  ",-12" +
  outFlat(w);
const entry = (x) => IN + (x - 4) + ",-50 " + x + ",-96";

const GLYPHS = {
  a: [100, over(18, 70) + bowl(16, 70) + stem(74, -98, 100)],
  b: [
    92,
    loopUp(16) +
      "C16,-60 15,-30 14,-8C24,-60 40,-98 58,-96C76,-94 76,-60 66,-30C58,-6 38,0 30,-12C40,-14 60,-14 74,-12C80,-12 86,-13 92,-14",
  ],
  c: [
    80,
    IN +
      "16,-50 30,-82C42,-104 70,-104 66,-84C64,-76 58,-80 56,-84C50,-98 22,-96 16,-56C12,-24 26,-3 42,-3C58,-3" +
      out(80),
  ],
  d: [100, over(18, 70) + bowl(16, 70) + stem(78, -192, 100)],
  e: [
    80,
    IN +
      "36,-40 52,-56C66,-72 66,-100 46,-100C24,-100 14,-74 14,-50C14,-20 28,-3 44,-3C58,-3" +
      out(80),
  ],
  f: [
    74,
    loopUp(16) +
      "C16,-40 18,30 14,70C12,94 -6,96 -4,74C-2,50 30,-2 46,-8C62,-12" +
      outFlat(74),
  ],
  g: [96, over(18, 70) + bowl(16, 70) + "M72,-98" + loopDown(72, 96)],
  h: [100, loopUp(16) + "C16,-60 15,-30 14,-2" + arch(14, 70) + down(71, 100)],
  i: [52, entry(26) + down(26, 52) + "M30,-146L30,-146"],
  j: [62, entry(26) + loopDown(26, 62) + "M32,-146L32,-146"],
  k: [
    96,
    loopUp(16) +
      "C16,-60 15,-30 14,-2C22,-56 40,-100 60,-98C80,-96 72,-56 30,-50C48,-44 56,-12 66,-6C72,-2 78,-3 84,-6C88,-8" +
      out(96),
  ],
  l: [
    60,
    loopUp(16) +
      "C16,-60 14,-30 16,-14C18,-2 26,-1 32,-3C48,-6" +
      out(60),
  ],
  m: [
    138,
    entry(18) +
      "C18,-60 16,-30 14,-2" +
      arch(14, 56) +
      "C56,-30 56,-14 56,-2" +
      arch(56, 108) +
      down(109, 138),
  ],
  n: [102, entry(18) + "C18,-60 16,-30 14,-2" + arch(14, 72) + down(73, 102)],
  o: [
    92,
    IN +
      "16,-50 32,-88C30,-104 14,-84 14,-54C14,-22 28,-3 44,-3C62,-3 72,-30 70,-60C68,-90 52,-104 44,-94C38,-86 54,-74 66,-60C72,-52 80,-30 92,-14",
  ],
  p: [
    96,
    entry(20) +
      "L14,92M14,-36C18,-60 28,-98 44,-98C76,-98 78,-60 68,-30C60,-6 40,0 30,-12C42,-14 62,-14 76,-13C82,-13 88,-13 96,-14",
  ],
  q: [
    100,
    over(18, 70) +
      bowl(16, 70) +
      "M74,-98C73,-40 72,40 70,80C69,96 58,92 62,74C68,40 80,-6 100,-14",
  ],
  r: [
    80,
    entry(18) +
      "C18,-60 16,-30 14,-2C20,-50 34,-90 50,-96C60,-100 64,-90 58,-82C54,-78 50,-82 52,-76C56,-50 56,-16 62,-8C66,-3" +
      out(80),
  ],
  s: [
    76,
    IN +
      "20,-60 34,-100C40,-76 66,-54 58,-26C52,-2 22,0 10,-18C24,-6 50,-6 62,-10C66,-11" +
      out(76),
  ],
  t: [
    72,
    IN + "20,-80 30,-170" + down(30, 72) + "M8,-104C24,-106 44,-108 62,-110",
  ],
  u: [
    100,
    entry(18) +
      "C16,-60 12,-30 14,-16C16,-2 30,-2 42,-6C56,-12 66,-50 70,-96" +
      down(70, 100),
  ],
  v: [
    84,
    entry(18) +
      "C18,-60 22,-10 38,-4C56,2 66,-40 64,-96C66,-60 70,-24 78,-18C80,-16 82,-15 84,-14",
  ],
  w: [
    124,
    entry(18) +
      "C16,-60 14,-4 34,-4C50,-4 56,-50 58,-80C58,-50 62,-4 82,-4C98,-4 106,-50 104,-96C106,-60 110,-24 118,-18C120,-16 122,-15 124,-14",
  ],
  x: [
    92,
    IN +
      "18,-60 28,-80C38,-100 54,-100 54,-80C54,-50 50,-20 60,-8C66,-2 72,-4 80,-8C84,-10" +
      out(92) +
      "M20,-10C38,-40 58,-74 78,-98",
  ],
  y: [
    96,
    entry(18) +
      "C16,-60 12,-30 14,-16C16,-2 30,-2 42,-6C56,-12 66,-50 70,-96" +
      loopDown(70, 96),
  ],
  z: [
    88,
    IN +
      "20,-60 36,-90C46,-104 70,-104 64,-80C58,-60 34,-34 18,-10C34,-30 64,-24 60,10C56,60 20,96 12,72C6,52 40,-6 70,-12C76,-13 82,-13 88,-14",
  ],
  "!": [56, "M42,-194C38,-150 32,-96 28,-52M22,-8L22,-8"],
  "?": [
    72,
    "M10,-160C14,-196 66,-200 62,-160C60,-128 30,-112 30,-60M26,-8L26,-8",
  ],
  ".": [36, "M16,-8L16,-8"],
  ",": [36, "M20,-8C18,10 12,22 4,30"],
  "'": [30, "M22,-192L16,-140"],
  " ": [44, ""],
};

const normalise = (word) =>
  word
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[‘’]/g, "'")
    .toLowerCase();

const pathLength = (d) => {
  const nums = (d.match(/-?\d*\.?\d+/g) || []).map(Number);
  const cmds = d.match(/[MLC]/g) || [];
  let i = 0;
  let x = 0;
  let y = 0;
  let len = 0;
  for (const c of cmds) {
    if (c === "M") {
      x = nums[i++];
      y = nums[i++];
    } else if (c === "L") {
      const nx = nums[i++];
      const ny = nums[i++];
      len += Math.hypot(nx - x, ny - y);
      x = nx;
      y = ny;
    } else {
      const p = nums.slice(i, i + 6);
      i += 6;
      let px = x;
      let py = y;
      for (let k = 1; k <= 16; k++) {
        const t = k / 16;
        const u = 1 - t;
        const qx =
          u * u * u * x +
          3 * u * u * t * p[0] +
          3 * u * t * t * p[2] +
          t * t * t * p[4];
        const qy =
          u * u * u * y +
          3 * u * u * t * p[1] +
          3 * u * t * t * p[3] +
          t * t * t * p[5];
        len += Math.hypot(qx - px, qy - py);
        px = qx;
        py = qy;
      }
      x = p[4];
      y = p[5];
    }
  }
  return len;
};

const layoutWord = (word) => {
  const glyphs = [];
  let x = 0;
  for (const ch of normalise(word)) {
    const g = GLYPHS[ch] ?? GLYPHS[" "];
    const strokes = [];
    const dots = [];
    for (const sub of g[1].split(/(?=M)/)) {
      if (!sub) continue;
      const dot = sub.match(/^M(-?[\d.]+),(-?[\d.]+)L\1,\2$/);
      if (dot) dots.push([+dot[1], +dot[2]]);
      else strokes.push({ d: sub, len: pathLength(sub) });
    }
    glyphs.push({ ch, x, strokes, dots });
    x += g[0];
  }
  return { glyphs, width: x };
};

const PEN_SPEED = 1700;
const PEN_LIFT = 0.05;
const timeWord = (glyphs) => {
  let t = 0;
  return {
    glyphs: glyphs.map((g) => {
      const strokes = g.strokes.map((s) => {
        const at = { ...s, delay: t, dur: Math.max(0.08, s.len / PEN_SPEED) };
        t += at.dur + PEN_LIFT;
        return at;
      });
      const dots = g.dots.map((p) => {
        const at = { x: p[0], y: p[1], delay: t };
        t += 0.08;
        return at;
      });
      return { ...g, strokes, dots };
    }),
    total: t,
  };
};

const clampOffset = (v, min, max) =>
  min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v));

const spring = (x, v, target, k, damp) => {
  const nv = (v + (target - x) * k) * damp;
  return [x + nv, nv];
};

const TECH_STICKERS = [
  "esp32",
  "go",
  "react",
  "python",
  "freertos",
  "postgresql",
  "mqtt",
  "aws iot",
];

const PAPER = {
  esp32: "#F8FAFC",
  go: "#0F172A",
  react: "#111827",
  python: "#EEF2FF",
  freertos: "#ECFDF5",
  postgresql: "#EFF6FF",
  mqtt: "#FAF5FF",
  "aws iot": "#18181B",
};

const NAMES = {
  esp32: "ESP32",
  go: "Go",
  react: "React",
  python: "Python",
  freertos: "FreeRTOS",
  postgresql: "PostgreSQL",
  mqtt: "MQTT",
  "aws iot": "AWS IoT",
};

const DEFAULT_STICKERS = [
  { tech: "esp32", x: 2, y: 66, size: 0.9, rotate: -8 },
  { tech: "go", x: 10.5, y: 98, size: 0.72, rotate: 10 },
  { tech: "react", x: 63, y: -28, size: 0.66, rotate: -10, shape: "oval", behind: true },
  { tech: "python", x: 99, y: 84, size: 0.58, rotate: 6, shape: "oval" },
];

const EASE_OUT = "cubic-bezier(.2,.9,.3,1)";
const EASE_SPRING = "cubic-bezier(.16,1,.3,1)";

const CSS = `
.fsf{position:relative;isolation:isolate;container-type:inline-size;display:flex;flex-direction:column;width:100%;box-sizing:border-box;overflow:hidden;overflow:clip;color:var(--fsf-ink);background:var(--fsf-bg);font-family:var(--fsf-font);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;transition:background-color .25s ease,color .25s ease}
@media (min-width: 641px){.fsf{box-shadow:0 -18px 46px -22px rgba(0,0,0,.16)}}
:where(.fsf) *{box-sizing:border-box}
:where(.fsf) button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
:where(.fsf) a{color:inherit;text-decoration:none}
.fsf-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.fsf-stage{flex:1 1 auto;display:flex;align-items:center;justify-content:center;padding:clamp(4.5rem,11cqw,9.5rem) 4cqw clamp(3.5rem,8cqw,7rem)}
.fsf-cluster{position:relative;display:flex;flex-direction:column;align-items:center;font-size:min(8.2cqw,8.25rem);line-height:1}
.fsf-head{position:relative;z-index:2;display:flex;align-items:baseline;margin:0;white-space:nowrap;font-size:1em;font-weight:700;letter-spacing:-.04em;line-height:1}
.fsf-line{display:inline-block}
.fsf-ch{display:inline-block;transition:translate .4s ${EASE_SPRING},rotate .4s ${EASE_SPRING}}
.fsf-ch:hover{translate:0 -.06em;rotate:-3deg}
.fsf-script{position:relative;display:inline-block;height:1em;margin-left:.05em;transition:width .65s ${EASE_OUT};cursor:pointer;letter-spacing:0;border-radius:.12em;-webkit-user-select:none;user-select:none}
.fsf-script::before{content:"";position:absolute;inset:-8px -4px}
.fsf-script:focus-visible{outline:.025em solid var(--fsf-accent);outline-offset:.06em}
.fsf-script svg{position:absolute;overflow:visible;max-width:none;pointer-events:none;transform-origin:20% 70%}
.fsf-g{transform-box:fill-box;transform-origin:50% 100%}
.fsf-script:hover .fsf-g{animation:fsf-wig .65s ease both;animation-delay:calc(var(--gi) * 50ms)}
.fsf-p{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 2;stroke-dashoffset:0}
.fsf-m .fsf-p{stroke:var(--fsf-accent)}
.fsf-s .fsf-p{stroke:var(--fsf-shade)}
.fsf-h .fsf-p{stroke:#fff;stroke-opacity:.22}
.fsf-m .fsf-dot{fill:var(--fsf-accent)}
.fsf-s .fsf-dot{fill:var(--fsf-shade)}
.fsf-h .fsf-dot{fill:#fff;fill-opacity:.22}
.fsf-dot{transform-box:fill-box;transform-origin:center}
.fsf-sub{position:relative;z-index:2;margin:.36em 0 0;font-size:max(.165em,.85rem);font-weight:500;line-height:1.45;letter-spacing:-.01em;text-align:center;color:var(--fsf-muted)}
.fsf-sub span{display:block}
.fsf-stk{position:absolute;left:var(--x);top:var(--y);z-index:3;width:var(--w);height:var(--h);margin:calc(var(--h) / -2) 0 0 calc(var(--w) / -2);touch-action:none;will-change:transform}
.fsf-stk.is-behind{z-index:1}
.fsf-stk.is-top{z-index:4}
.fsf-stk-in,.fsf-stk-bob{width:100%;height:100%}
.fsf-stk-bob{animation:fsf-bob 6s ease-in-out infinite;animation-delay:var(--bd)}
.fsf:not([data-visible]) .fsf-stk-bob,.fsf-stk.is-drag .fsf-stk-bob{animation-play-state:paused}
.fsf-stk-body{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;border:1px solid rgba(128,128,128,.22);overflow:hidden;background:var(--c);rotate:var(--r);cursor:grab;transition:background-color .2s,box-shadow .22s ease;box-shadow:inset 0 0 0 .028em rgba(255,255,255,.42),inset 0 -.045em .08em rgba(0,0,0,.1),0 .024em .045em rgba(10,12,18,.24)}
.fsf-stk-body:hover,.fsf-stk.is-drag .fsf-stk-body{box-shadow:inset 0 0 0 .028em rgba(255,255,255,.42),inset 0 -.045em .08em rgba(0,0,0,.1),0 .14em .22em rgba(10,12,18,.34)}
.fsf-stk.is-drag .fsf-stk-body{cursor:grabbing}
.fsf-stk-body::after{content:"";position:absolute;inset:-30%;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.5) 49%,transparent 60%);transform:translateX(-75%);transition:transform .85s ${EASE_OUT};pointer-events:none}
.fsf-stk-body:hover::after,.fsf-stk-body:focus-visible::after,.fsf-stk.is-drag .fsf-stk-body::after{transform:translateX(75%)}
.fsf-stk-body:focus-visible{outline:.025em solid var(--fsf-ink);outline-offset:.05em}
.fsf-fruit{display:flex;align-items:center;justify-content:center;width:var(--f);height:var(--f);pointer-events:none}
.fsf-fruit svg{width:100%;height:100%;display:block}
.fsf-contact{position:relative;z-index:2;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.9rem 2rem;padding:0 1.5rem clamp(2rem,4cqw,3.25rem);font-size:.9375rem}
.fsf-mail{position:relative;display:inline-flex;align-items:center;gap:.65em;min-height:44px;padding:.45em 1.1em .45em .45em;border-radius:999px;border:1px solid var(--color-border);background:var(--color-background);font-weight:500;transition:background-color .3s,color .3s,border-color .3s,translate .35s ${EASE_SPRING}}
.fsf-mail:hover,.fsf-mail:focus-visible{background:var(--fsf-ink);color:var(--fsf-bg);border-color:var(--fsf-ink);translate:0 -2px}
.fsf-mail:focus-visible{outline:2px solid var(--fsf-accent);outline-offset:3px}
.fsf-mail-ico{position:relative;display:grid;place-items:center;width:2em;height:2em;border-radius:50%;background:var(--fsf-accent);color:var(--color-accent-contrast);flex:none;transition:rotate .45s ${EASE_SPRING}}
.fsf-mail:hover .fsf-mail-ico{rotate:-12deg}
.fsf-mail-ico svg{width:1.05em;height:1.05em;max-width:none;overflow:visible}
.fsf-mail-tag{position:relative;display:inline-flex;align-items:center;font-size:.78em;color:var(--fsf-muted);transition:color .3s}
.fsf-mail:hover .fsf-mail-tag{color:inherit;opacity:.85}
.fsf-mail.is-copied .fsf-mail-tag{color:var(--fsf-accent);font-weight:600}
.fsf-mail.is-copied .fsf-mail-ico{animation:fsf-boing .5s ${EASE_SPRING}}
.fsf-links{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem 1.5rem;margin:0;padding:0;list-style:none}
.fsf-link{position:relative;display:inline-flex;align-items:center;min-height:44px;padding:.25em 0;color:var(--fsf-muted);transition:color .25s}
.fsf-link:hover,.fsf-link:focus-visible{color:var(--fsf-ink)}
.fsf-link:focus-visible{outline:2px solid var(--fsf-accent);outline-offset:3px;border-radius:2px}
.fsf-link svg{position:absolute;left:0;bottom:.35em;width:100%;height:.42em;max-width:none;overflow:visible;pointer-events:none}
.fsf-link path{fill:none;stroke:var(--fsf-accent);stroke-width:1.6;stroke-linecap:round;stroke-dasharray:1 2;stroke-dashoffset:1;transition:stroke-dashoffset .45s ${EASE_OUT}}
.fsf-link:hover path,.fsf-link:focus-visible path{stroke-dashoffset:0}
.fsf-bar{position:relative;z-index:2;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin:0 clamp(1rem,4cqw,3rem);padding:1.1rem 0 1.4rem;border-top:1px solid var(--color-border);font-size:.8125rem;color:var(--fsf-muted)}
.fsf-bar p{margin:0}
.fsf-bar-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem}
.fsf-bar-btn{display:inline-flex;align-items:center;gap:.45em;min-height:44px;padding:0 .85rem;border-radius:8px;border:1px solid var(--color-border);background:var(--color-background);color:var(--fsf-ink);font-family:var(--font-mono);font-size:.75rem;transition:border-color .2s}
.fsf-bar-btn:hover{border-color:var(--fsf-accent)}
.fsf-top{display:inline-flex;align-items:center;gap:.5em;min-height:44px;padding:.3em 0;transition:color .25s}
.fsf-top:hover,.fsf-top:focus-visible{color:var(--fsf-ink)}
.fsf-top:focus-visible{outline:2px solid var(--fsf-accent);outline-offset:3px;border-radius:2px}
.fsf-top i{position:relative;display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;border:1px solid var(--color-border);overflow:hidden;font-style:normal}
.fsf-top svg{width:.9em;height:.9em;max-width:none}
.fsf-top:hover svg{animation:fsf-hop .5s ${EASE_OUT}}
.fsf:not([data-in]) .fsf-ch,.fsf:not([data-in]) .fsf-p,.fsf:not([data-in]) .fsf-dot,.fsf:not([data-in]) .fsf-stk-in,.fsf:not([data-in]) .fsf-sub span,.fsf:not([data-in]) .fsf-rise{opacity:0}
.fsf[data-in] .fsf-ch{animation:fsf-rise .85s ${EASE_OUT} both;animation-delay:calc(var(--i) * 35ms)}
.fsf[data-in] .fsf-p{animation:fsf-draw var(--dur) cubic-bezier(.45,.05,.4,1) both;animation-delay:calc(var(--base) + var(--d))}
.fsf[data-in] .fsf-dot{animation:fsf-dot .4s ${EASE_SPRING} both;animation-delay:calc(var(--base) + var(--d))}
.fsf[data-in] .fsf-script svg{animation:fsf-pop .55s ${EASE_SPRING} both;animation-delay:calc(var(--base) + var(--total))}
.fsf-script[data-out] .fsf-p{animation:fsf-erase .32s cubic-bezier(.55,0,.8,.2) both;animation-delay:calc(var(--d) * .18)}
.fsf-script[data-out] .fsf-dot{animation:fsf-undot .22s ease-in both}
.fsf[data-in] .fsf-stk-in{animation:fsf-slap .7s ${EASE_OUT} both;animation-delay:var(--sd)}
.fsf[data-in] .fsf-sub span{animation:fsf-up .75s ${EASE_OUT} both;animation-delay:calc(.95s + var(--i) * 100ms)}
.fsf[data-in] .fsf-rise{animation:fsf-up .75s ${EASE_OUT} both;animation-delay:calc(1.2s + var(--i) * 110ms)}
@keyframes fsf-rise{from{opacity:0;transform:translateY(.55em) rotate(7deg);filter:blur(.04em)}55%{opacity:1}to{opacity:1;transform:none;filter:none}}
@keyframes fsf-draw{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0;opacity:1}}
@keyframes fsf-erase{from{stroke-dashoffset:0}to{stroke-dashoffset:-1}}
@keyframes fsf-dot{from{transform:scale(0)}to{transform:none}}
@keyframes fsf-undot{to{transform:scale(0)}}
@keyframes fsf-pop{0%,100%{transform:none}40%{transform:scale(1.04,.95)}75%{transform:scale(.99,1.01)}}
@keyframes fsf-wig{0%,100%{transform:none}35%{transform:translateY(-12px) rotate(-4deg)}68%{transform:translateY(2px) rotate(1.5deg)}}
@keyframes fsf-slap{0%{opacity:0;transform:translateY(-.5em) scale(1.6) rotate(var(--spin))}45%{opacity:1}65%{transform:scale(.94) rotate(0deg)}100%{opacity:1;transform:none}}
@keyframes fsf-bob{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-.035em) rotate(1.4deg)}}
@keyframes fsf-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes fsf-boing{0%{transform:none}40%{transform:scale(1.18) rotate(-8deg)}100%{transform:none}}
@keyframes fsf-hop{0%{transform:none}45%{transform:translateY(-160%)}46%{transform:translateY(160%)}100%{transform:none}}
@container (max-width: 640px){
  .fsf-cluster{font-size:9cqw}
  .fsf-stage{padding:24cqw 10cqw 18cqw}
  .fsf-contact{flex-direction:column;gap:1.1rem}
  .fsf-bar{flex-direction:column-reverse;gap:.75rem;text-align:center}
}
@media (prefers-reduced-motion: reduce){
  .fsf *,.fsf *::after{animation:none !important;transition:none !important}
}
`;

const SCRIPT_UNIT = 0.0052;
const SCRIPT_PAD_L = 70;
const SCRIPT_PAD_R = 90;
const fmt = (n) => +n.toFixed(4) + "em";

const makeMotion = () => ({
  ox: 0,
  oy: 0,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  tilt: 0,
  lift: 0,
  liftT: 0,
  drag: false,
  moved: false,
  sx: 0,
  sy: 0,
  ox0: 0,
  oy0: 0,
  min: [-1, -1],
  max: [1, 1],
});

export default function FruitStickerFooter({
  id,
  headline = "Thank You,",
  farewells = ["bye!", "ciao!", "later!", "adios!", "cheers!"],
  lines = ["From ESP32 firmware to distributed cloud.", "Hope to build together soon."],
  email = "roysaunok@gmail.com",
  links = [],
  name = "Saunok Roy",
  year = new Date().getFullYear(),
  stickers = DEFAULT_STICKERS,
  accent = "var(--color-accent)",
  ink = "var(--color-foreground)",
  muted = "var(--color-muted)",
  background = "var(--color-surface)",
  fontSans = "var(--font-sans)",
  height = "clamp(540px, 82svh, 760px)",
  barActions = null,
  onFarewell,
  onStickerSwap,
  onCopy,
  onLinkClick,
  onBackToTop,
  className = "",
}) {
  const rootRef = useRef(null);
  const clusterRef = useRef(null);
  const stickerEls = useRef([]);
  const bodyEls = useRef([]);

  const words = farewells.length ? farewells : ["bye!"];
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [erasing, setErasing] = useState(false);
  const [redraw, setRedraw] = useState(false);
  const [techs, setTechs] = useState(() => stickers.map((s) => s.tech ?? "esp32"));
  const [topSticker, setTopSticker] = useState(-1);
  const [dragging, setDragging] = useState(-1);
  const [copied, setCopied] = useState(false);

  const word = words[wordIndex % words.length];

  const script = useMemo(() => {
    const laid = layoutWord(word);
    return { ...timeWord(laid.glyphs), width: laid.width };
  }, [word]);

  const anim = useRef({
    raf: 0,
    reduced: false,
    px: 0,
    py: 0,
    tpx: 0,
    tpy: 0,
    clusterWidth: 0,
    rootRect: null,
    rectDirty: true,
    s: stickers.map(() => makeMotion()),
  });

  useEffect(() => {
    if (anim.current.s.length !== stickers.length) {
      anim.current.s = stickers.map((_, i) => anim.current.s[i] ?? makeMotion());
    }
  }, [stickers]);

  const stepRef = useRef(null);

  const step = useCallback(() => {
    const a = anim.current;
    if (!clusterRef.current) return;
    const W = a.clusterWidth || 1;
    let busy = false;
    if (!a.reduced) {
      a.px += (a.tpx - a.px) * 0.07;
      a.py += (a.tpy - a.py) * 0.07;
      if (Math.abs(a.tpx - a.px) > 0.001 || Math.abs(a.tpy - a.py) > 0.001) {
        busy = true;
      }
    }
    a.s.forEach((s, i) => {
      const el = stickerEls.current[i];
      if (!el) return;
      const depth = 0.6 + ((i * 37) % 10) / 12;
      const tx = s.ox * W + (s.drag ? 0 : a.px * 10 * depth);
      const ty = s.oy * W + (s.drag ? 0 : a.py * 7 * depth);
      if (a.reduced) {
        s.x = tx;
        s.y = ty;
        s.vx = 0;
        s.vy = 0;
        s.tilt = 0;
        s.lift = s.liftT;
      } else {
        const k = s.drag ? 0.42 : 0.16;
        const damp = s.drag ? 0.55 : 0.66;
        [s.x, s.vx] = spring(s.x, s.vx, tx, k, damp);
        [s.y, s.vy] = spring(s.y, s.vy, ty, k, damp);
        const tiltT = Math.max(-16, Math.min(16, s.vx * 1.1));
        s.tilt += (tiltT - s.tilt) * 0.2;
        s.lift += (s.liftT - s.lift) * 0.2;
        if (
          Math.abs(tx - s.x) > 0.05 ||
          Math.abs(ty - s.y) > 0.05 ||
          Math.abs(s.vx) > 0.02 ||
          Math.abs(s.vy) > 0.02 ||
          Math.abs(s.tilt) > 0.02 ||
          Math.abs(s.liftT - s.lift) > 0.002
        ) {
          busy = true;
        }
      }
      el.style.transform = `translate3d(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px,0) rotate(${s.tilt.toFixed(2)}deg) scale(${(1 + s.lift * 0.08).toFixed(4)})`;
    });
    a.raf = busy && stepRef.current ? requestAnimationFrame(stepRef.current) : 0;
  }, []);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const kick = useCallback(() => {
    if (!anim.current.raf) anim.current.raf = requestAnimationFrame(step);
  }, [step]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const a = anim.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    a.reduced = mq.matches;
    const onMq = () => {
      a.reduced = mq.matches;
      kick();
    };
    mq.addEventListener("change", onMq);

    const updateMetrics = () => {
      if (clusterRef.current) {
        a.clusterWidth = clusterRef.current.offsetWidth || 1;
      }
      a.rootRect = root.getBoundingClientRect();
      a.rectDirty = false;
    };
    const markRectDirty = () => {
      a.rectDirty = true;
    };
    updateMetrics();

    let io;
    if (a.reduced || typeof IntersectionObserver === "undefined") {
      setTimeout(() => {
        setInView(true);
        setEntered(true);
      }, 0);
    } else {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((e) => e.isIntersecting);
          setInView(visible);
          if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.2)) {
            setEntered(true);
          }
        },
        { threshold: [0, 0.2] }
      );
      io.observe(root);
    }
    const ro = new ResizeObserver(() => {
      updateMetrics();
      kick();
    });
    ro.observe(root);
    if (clusterRef.current) ro.observe(clusterRef.current);
    window.addEventListener("scroll", markRectDirty, { passive: true });
    window.addEventListener("resize", markRectDirty, { passive: true });
    return () => {
      mq.removeEventListener("change", onMq);
      io?.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", markRectDirty);
      window.removeEventListener("resize", markRectDirty);
      cancelAnimationFrame(a.raf);
      a.raf = 0;
    };
  }, [kick]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  const eraseTimer = useRef(0);
  useEffect(() => () => clearTimeout(eraseTimer.current), []);

  const nextFarewell = () => {
    if (erasing) return;
    const n = (wordIndex + 1) % words.length;
    const go = () => {
      setWordIndex(n);
      setErasing(false);
      setRedraw(true);
      onFarewell?.(n, words[n]);
    };
    if (anim.current.reduced || !inView) go();
    else {
      setErasing(true);
      eraseTimer.current = window.setTimeout(go, 420);
    }
  };

  const swap = (i) => {
    const current = techs[i];
    let next = current;
    for (let k = 1; k <= TECH_STICKERS.length; k++) {
      const f = TECH_STICKERS[(TECH_STICKERS.indexOf(current) + k) % TECH_STICKERS.length];
      if (!techs.includes(f)) {
        next = f;
        break;
      }
    }
    const apply = () => {
      setTechs((f) => f.map((x, j) => (j === i ? next : x)));
      onStickerSwap?.(i, next);
    };
    const body = bodyEls.current[i];
    if (anim.current.reduced || !body?.animate) return apply();
    const half = body.animate(
      [
        { transform: "perspective(30em) rotateY(0deg)" },
        { transform: "perspective(30em) rotateY(90deg) scale(1.06)" },
      ],
      { duration: 170, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }
    );
    half.onfinish = () => {
      apply();
      half.cancel();
      body.animate(
        [
          { transform: "perspective(30em) rotateY(-90deg) scale(1.06)" },
          { transform: "perspective(30em) rotateY(14deg)", offset: 0.65 },
          { transform: "perspective(30em) rotateY(0deg)" },
        ],
        { duration: 480, easing: "cubic-bezier(.2,.8,.3,1)" }
      );
    };
  };

  const slap = (i) => {
    const body = bodyEls.current[i];
    if (anim.current.reduced || !body?.animate) return;
    body.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(.9,.86)", offset: 0.3 },
        { transform: "scale(1.04)", offset: 0.65 },
        { transform: "scale(1)" },
      ],
      { duration: 460, easing: "cubic-bezier(.3,.7,.4,1)" }
    );
  };

  const bounds = (i) => {
    const root = rootRef.current;
    const cluster = clusterRef.current;
    const s = anim.current.s[i];
    if (!root || !cluster || !s) return;
    const r = root.getBoundingClientRect();
    const c = cluster.getBoundingClientRect();
    const W = c.width || 1;
    const spec = stickers[i];
    const hx = c.left + (spec.x / 100) * c.width;
    const hy = c.top + (spec.y / 100) * c.height;
    const pad = 24;
    s.min = [(r.left + pad - hx) / W, (r.top + pad - hy) / W];
    s.max = [(r.right - pad - hx) / W, (r.bottom - pad - hy) / W];
  };

  const onStickerDown = (e, i) => {
    if (e.button !== 0) return;
    const s = anim.current.s[i];
    if (!s) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    bounds(i);
    s.drag = true;
    s.moved = false;
    s.sx = e.clientX;
    s.sy = e.clientY;
    s.ox0 = s.ox;
    s.oy0 = s.oy;
    s.liftT = 1;
    setTopSticker(i);
    setDragging(i);
    kick();
  };

  const onStickerMove = (e, i) => {
    const s = anim.current.s[i];
    if (!s || !s.drag) return;
    const W = anim.current.clusterWidth || 1;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    if (!s.moved && Math.hypot(dx, dy) > 5) s.moved = true;
    if (!s.moved) return;
    s.ox = clampOffset(s.ox0 + dx / W, s.min[0], s.max[0]);
    s.oy = clampOffset(s.oy0 + dy / W, s.min[1], s.max[1]);
    kick();
  };

  const onStickerUp = (e, i) => {
    const s = anim.current.s[i];
    if (!s || !s.drag) return;
    s.drag = false;
    s.liftT = 0;
    setDragging(-1);
    if (e.type === "pointerup") {
      if (s.moved) slap(i);
      else swap(i);
    }
    kick();
  };

  const onStickerClick = (e, i) => {
    if (e.detail === 0) swap(i);
  };

  const onStickerKey = (e, i) => {
    const d = e.shiftKey ? 0.05 : 0.015;
    const move = {
      ArrowLeft: [-d, 0],
      ArrowRight: [d, 0],
      ArrowUp: [0, -d],
      ArrowDown: [0, d],
    };
    const m = move[e.key];
    if (!m) return;
    e.preventDefault();
    const s = anim.current.s[i];
    if (!s) return;
    bounds(i);
    s.ox = clampOffset(s.ox + m[0], s.min[0], s.max[0]);
    s.oy = clampOffset(s.oy + m[1], s.min[1], s.max[1]);
    setTopSticker(i);
    kick();
  };

  const noSelect = (e) => {
    if (e.detail > 1 && !e.target.closest("button,a")) e.preventDefault();
  };
  const tidy = (e) => {
    if (e.target.closest("button,a")) return;
    anim.current.s.forEach((s) => {
      s.ox = 0;
      s.oy = 0;
    });
    kick();
  };

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const a = anim.current;
    if (a.rectDirty || !a.rootRect) {
      a.rootRect = e.currentTarget.getBoundingClientRect();
      a.rectDirty = false;
    }
    const r = a.rootRect;
    if (!r.width || !r.height) return;
    a.tpx = ((e.clientX - r.left) / r.width) * 2 - 1;
    a.tpy = ((e.clientY - r.top) / r.height) * 2 - 1;
    kick();
  };
  const onPointerLeave = () => {
    anim.current.tpx = 0;
    anim.current.tpy = 0;
    kick();
  };

  const copy = () => {
    const done = () => {
      setCopied(true);
      onCopy?.(email);
    };
    const clip = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    if (!clip?.writeText) {
      window.location.href = "mailto:" + email;
      return;
    }
    clip.writeText(email).then(done, () => {
      window.location.href = "mailto:" + email;
    });
  };

  const toTop = () => {
    if (onBackToTop) return onBackToTop();
    window.scrollTo({ top: 0, behavior: anim.current.reduced ? "auto" : "smooth" });
  };

  const linkHandler = (l) => (e) => {
    if (!l.href || l.href === "#") e.preventDefault();
    onLinkClick?.(l.label, l.href);
  };

  const rootStyle = {
    "--fsf-accent": accent,
    "--fsf-shade": `color-mix(in oklab, ${accent} 58%, #07112b)`,
    "--fsf-ink": ink,
    "--fsf-muted": muted,
    "--fsf-bg": background,
    "--fsf-font": fontSans,
    minHeight: height,
  };

  const slotW = script.width * SCRIPT_UNIT;
  const vbW = script.width + SCRIPT_PAD_L + SCRIPT_PAD_R;
  const vbH = SCRIPT_BOTTOM - SCRIPT_TOP;
  const svgStyle = {
    left: fmt(-SCRIPT_PAD_L * SCRIPT_UNIT),
    top: fmt(0.8 + SCRIPT_TOP * SCRIPT_UNIT),
    width: fmt(vbW * SCRIPT_UNIT),
    height: fmt(vbH * SCRIPT_UNIT),
  };

  const layer = (kind) => {
    const off = kind === "s" ? "translate(6,8)" : kind === "h" ? "translate(-5,-6)" : "";
    const w = kind === "h" ? 7 : SCRIPT_STROKE;
    return (
      <g className={`fsf-${kind}`} transform={off}>
        {script.glyphs.map((g, gi) => (
          <g key={gi} transform={`translate(${g.x},0)`}>
            <g className="fsf-g" style={{ "--gi": gi }}>
              {g.strokes.map((s, si) => (
                <path
                  key={si}
                  className="fsf-p"
                  d={s.d}
                  pathLength={1}
                  strokeWidth={w}
                  style={{
                    "--d": (s.delay + (kind === "s" ? 0.06 : kind === "h" ? 0.1 : 0)).toFixed(3) + "s",
                    "--dur": s.dur.toFixed(3) + "s",
                  }}
                />
              ))}
              {g.dots.map((p, di) => (
                <circle
                  key={`d${di}`}
                  className="fsf-dot"
                  cx={p.x}
                  cy={p.y}
                  r={kind === "h" ? 4 : SCRIPT_STROKE / 2}
                  style={{ "--d": p.delay.toFixed(3) + "s" }}
                />
              ))}
            </g>
          </g>
        ))}
      </g>
    );
  };

  let ci = 0;
  const chars = [...headline].map((ch, i) => (
    <span key={i} className="fsf-ch" style={{ "--i": ch === " " ? ci : ci++ }}>
      {ch === " " ? "\u00A0" : ch}
    </span>
  ));

  const sticker = (spec, i) => {
    const tech = techs[i] ?? spec.tech ?? "esp32";
    const h = spec.size ?? 0.8;
    const w = spec.shape === "oval" ? h * 1.3 : h;
    const paper = tech === spec.tech && spec.color ? spec.color : PAPER[tech] ?? "#F8FAFC";
    const label = NAMES[tech] ?? tech.toUpperCase();
    const cls =
      "fsf-stk" +
      (spec.behind && topSticker !== i ? " is-behind" : "") +
      (topSticker === i ? " is-top" : "") +
      (dragging === i ? " is-drag" : "");
    return (
      <div
        key={i}
        ref={(el) => {
          stickerEls.current[i] = el;
        }}
        className={cls}
        style={{
          "--x": `${spec.x}%`,
          "--y": `${spec.y}%`,
          "--w": `${w}em`,
          "--h": `${h}em`,
        }}
      >
        <div
          className="fsf-stk-in"
          style={{
            "--sd": `${(0.65 + i * 0.12).toFixed(2)}s`,
            "--spin": `${i % 2 ? 24 : -24}deg`,
          }}
        >
          <div className="fsf-stk-bob" style={{ "--bd": `${-i * 1.7}s` }}>
            <button
              type="button"
              ref={(el) => {
                bodyEls.current[i] = el;
              }}
              className="fsf-stk-body"
              data-cursor="Swap / Drag"
              style={{
                "--c": paper,
                "--r": `${spec.rotate ?? 0}deg`,
                "--f": `${h * 0.54}em`,
              }}
              aria-label={`${label} sticker. Press Enter to swap tech icon, arrow keys to move it.`}
              onPointerDown={(e) => onStickerDown(e, i)}
              onPointerMove={(e) => onStickerMove(e, i)}
              onPointerUp={(e) => onStickerUp(e, i)}
              onPointerCancel={(e) => onStickerUp(e, i)}
              onClick={(e) => onStickerClick(e, i)}
              onKeyDown={(e) => onStickerKey(e, i)}
            >
              <span className="fsf-fruit" aria-hidden="true">
                <TechIcon name={tech} className="w-full h-full" />
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <footer
      id={id}
      ref={rootRef}
      className={`fsf ${className}`.trim()}
      style={rootStyle}
      data-in={entered ? "" : undefined}
      data-visible={inView ? "" : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <style>{CSS}</style>
      <InteractiveGrid
        cellSize={44}
        className="z-0 [mask-image:radial-gradient(640px_circle_at_50%_42%,white_20%,transparent_86%)]"
      />
      <div className="fsf-stage" onMouseDown={noSelect} onDoubleClick={tidy}>
        <div ref={clusterRef} className="fsf-cluster">
          {stickers.map((s, i) => (s.behind ? sticker(s, i) : null))}
          <h2 className="fsf-head">
            <span className="fsf-sr">{`${headline} ${word}`}</span>
            <span className="fsf-line" aria-hidden="true">
              {chars}
            </span>
            <button
              type="button"
              className="fsf-script"
              style={{ width: fmt(slotW) }}
              data-out={erasing ? "" : undefined}
              onClick={nextFarewell}
              aria-label={`Say goodbye another way (now: ${word})`}
            >
              <svg
                key={wordIndex}
                viewBox={`${-SCRIPT_PAD_L} ${SCRIPT_TOP} ${vbW} ${vbH}`}
                style={{
                  ...svgStyle,
                  "--base": redraw ? "0s" : "0.4s",
                  "--total": `${script.total.toFixed(3)}s`,
                }}
                aria-hidden="true"
              >
                <g transform="rotate(-6 0 0) skewX(-10)">
                  {layer("s")}
                  {layer("m")}
                  {layer("h")}
                </g>
              </svg>
            </button>
          </h2>
          <p className="fsf-sub">
            {lines.map((l, i) => (
              <span key={i} style={{ "--i": i }}>
                {l}
              </span>
            ))}
          </p>
          {stickers.map((s, i) => (s.behind ? null : sticker(s, i)))}
        </div>
      </div>

      <div className="fsf-contact">
        <button
          type="button"
          className={`fsf-mail fsf-rise${copied ? " is-copied" : ""}`}
          style={{ "--i": 0 }}
          onClick={copy}
        >
          <span className="fsf-mail-ico" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 7.5C3.5 6.4 4.4 5.5 5.5 5.5H18.5C19.6 5.5 20.5 6.4 20.5 7.5V16.5C20.5 17.6 19.6 18.5 18.5 18.5H5.5C4.4 18.5 3.5 17.6 3.5 16.5Z" />
              <path d="M4.5 7L12 12.5L19.5 7" />
            </svg>
          </span>
          <span>{email}</span>
          <span className="fsf-mail-tag" aria-hidden="true">
            {copied ? "copied!" : "copy"}
          </span>
          <span className="fsf-sr" role="status">
            {copied ? "Email address copied" : ""}
          </span>
        </button>

        <ul className="fsf-links fsf-rise" style={{ "--i": 1 }}>
          {links.map((l) => {
            const isExternal = l.href && l.href.startsWith("http");
            return (
              <li key={l.label}>
                <a
                  className="fsf-link"
                  href={l.href || "#"}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noreferrer" : undefined}
                  download={l.download || undefined}
                  onClick={linkHandler(l)}
                >
                  {l.label}
                  <svg viewBox="0 0 40 6" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      pathLength={1}
                      d="M1,3C4,0.5 6,0.5 9,3S14,5.5 17,3S22,0.5 25,3S30,5.5 33,3S37,0.5 39,2.5"
                    />
                  </svg>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="fsf-bar fsf-rise" style={{ "--i": 2 }}>
        <p>{`\u00A9 ${year} ${name}`}</p>
        <div className="fsf-bar-actions">
          {barActions}
          <button type="button" className="fsf-top" onClick={toTop}>
            Back to top
            <i aria-hidden="true">
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 13V3M3.5 7.5L8 3L12.5 7.5" />
              </svg>
            </i>
          </button>
        </div>
      </div>
    </footer>
  );
}
