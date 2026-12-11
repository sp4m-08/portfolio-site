import * as React from "react";
import { motionArtifacts, profile, projects, verifiedRecords } from "../data/content";
import { ArtifactMotif, InlineSentenceMark } from "./ArtifactCardArtwork";
import { InteractiveGrid } from "./ui/interactive-grid";

const LazyLunarGravityScene = React.lazy(() =>
  import("./ui/lunar-gravity-card").then((m) => ({
    default: m.LunarGravityScene,
  }))
);

/* Glyph Fan Motion Story adapted for Saunok Roy:
   1. Intro: pixel paper plane lands; pixel icons pop in and morph letter-by-letter into "Saunok Roy".
      Eight clickable engineering artifact plates rise below.
   2. Scatter: headline lifts away, cards scatter clear of text, second headline writes word by word
      with an inline 3D hardware chip.
   3. Fan: cards gather into a wide turning arc at the bottom.
   4. Sky & Device Dive: the chip expands into a full-screen sky panel housing the live 3D hardware core,
      then pushes into the screen until dark.
   5. Horizontal Sentence: one long line slides past on deep carbon with tumbling letter arrival.
   6. Proof Stack: verified engineering records (internships, patents, hackathon wins) fly up in 3D. */

const PILE = [
  [-1.62, 0.99, -22],
  [-0.82, 0.93, -12],
  [0.0, 0.885, 6],
  [0.62, 0.955, 9],
  [1.3, 0.925, 18],
  [1.06, 1.0, 24],
  [0.3, 1.75, 0],
  [-0.3, 1.75, 0],
];

const SCATTER_WIDE = [
  [0.095, 0.585, -16],
  [0.29, 0.86, 13],
  [0.79, 0.25, -14],
  [0.69, 0.92, -9],
  [1.22, 0.85, 20],
  [0.2, 0.235, 12],
  [0.9, 0.58, 15],
  [-0.24, 0.9, -10],
];

const SCATTER_NARROW = [
  [0.17, 0.235, -12],
  [0.2, 0.83, 10],
  [0.83, 0.235, 12],
  [0.55, 1.0, 6],
  [1.4, 0.85, 20],
  [-0.4, 0.5, 12],
  [0.82, 0.84, -12],
  [-0.4, 0.9, -10],
];

const FAN_SLOT = [1, -1, -2, 3, -3, 2, 0, 4];

const PIX = {
  plane: [
    "..........",
    "........kk",
    "......kkbk",
    "....kkbbk.",
    "..kkbbbbk.",
    "kkbbbbbk..",
    "..kkkbbk..",
    "....kbk...",
    ".....kk...",
    "..........",
  ],
  folder: [
    "..........",
    ".kkkk.....",
    "kbbbbkkkkk",
    "kbbbbbbbbk",
    "kkkkkkkkkk",
    "kbbbbbbbbk",
    "kbbwbbbbbk",
    "kbbbbbbbbk",
    "kkkkkkkkkk",
    "..........",
  ],
  monitor: [
    "kkkkkkkkkk",
    "kbbbbbbbbk",
    "kbwbbbbbbk",
    "kbbbbbbbbk",
    "kbbbbbbbbk",
    "kbbbbbbbbk",
    "kkkkkkkkkk",
    "....kk....",
    "..kkkkkk..",
    "..........",
  ],
  floppy: [
    "kkkkkkkkk.",
    "kbbkkkkbbk",
    "kbbkwwkbbk",
    "kbbkkkkbbk",
    "kbbbbbbbbk",
    "kbwwwwwwbk",
    "kbwkkkkwbk",
    "kbwwwwwwbk",
    "kbwwwwwwbk",
    "kkkkkkkkkk",
  ],
  lock: [
    "...kkkk...",
    "..k....k..",
    "..k....k..",
    "..k....k..",
    ".kkkkkkkk.",
    ".kbbbbbbk.",
    ".kbbkkbbk.",
    ".kbbkkbbk.",
    ".kbbbbbbk.",
    ".kkkkkkkk.",
  ],
  radio: [
    "......k...",
    ".....k....",
    "kkkkkkkkkk",
    "kwwwwwwwwk",
    "kwkkwwkkwk",
    "kkbbkkbbkk",
    "kkbbkkbbkk",
    "kwkkwwkkwk",
    "kwwwwwwwwk",
    "kkkkkkkkkk",
  ],
  diamond: [
    "..........",
    "..kkkkkk..",
    ".kbwbbwbk.",
    "kkkkkkkkkk",
    ".kbbbbbbk.",
    "..kbbbbk..",
    "...kbbk...",
    "....kk....",
    "..........",
    "..........",
  ],
  eye: [
    "..........",
    "...kkkk...",
    ".kkwwwwkk.",
    "kwwbbbbwwk",
    "kwbbkkbbwk",
    "kwbbkkbbwk",
    "kwwbbbbwwk",
    ".kkwwwwkk.",
    "...kkkk...",
    "..........",
  ],
  cloud: [
    "..........",
    "...kkk....",
    "..kwwwk...",
    ".kwwwwwkk.",
    ".kwwwwwwwk",
    "kwwwwwwwwk",
    "kwwbwwwbwk",
    ".kkkkkkkk.",
    "..........",
    "..........",
  ],
  heart: [
    "..........",
    ".kk...kk..",
    "kbbk.kbbk.",
    "kbwbkbbbk.",
    "kbbbbbbbk.",
    ".kbbbbbk..",
    "..kbbbk...",
    "...kbk....",
    "....k.....",
    "..........",
  ],
};

const ICON_ORDER = [
  "plane",
  "folder",
  "monitor",
  "floppy",
  "lock",
  "radio",
  "diamond",
  "eye",
  "cloud",
  "heart",
];

const PINK = "#F4A3EF";
const PEACH = "#F8D08F";
const SKY = "#A6CDF8";
const ORANGE = "#F7AD6E";
const VIOLET = "#E49CF4";

const TWO_STK = [
  { s: "ESP32 & FreeRTOS", c: PINK, x: 0.05, y: -0.66, r: 4 },
  { s: "Go & PostgreSQL", c: PEACH, x: 4.1, y: -0.78, r: -8 },
  { s: "Real-time telemetry", c: SKY, x: 0.35, y: 2.15, r: 5 },
];

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeBack = (t) => {
  const c = 1.4;
  const x = clamp(t) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function PixelIcon({ name }) {
  const rows = PIX[name] || PIX.plane;
  const rects = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let e = x;
      while (e < row.length && row[e] === c) e++;
      if (c !== ".") {
        const fill = c === "k" ? "currentColor" : c === "b" ? "var(--color-accent)" : "#FFFFFF";
        rects.push(<rect key={`${y}-${x}`} x={x} y={y} width={e - x} height={1} fill={fill} />);
      }
      x = e;
    }
  });
  return (
    <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  );
}

const SCHEDULE = { pop0: 650, popStep: 65, morph0: 1450, morphStep: 195, lead: 8 };

function buildSchedule(chars) {
  const S = SCHEDULE;
  const nonSpace = chars.map((c, i) => (c === " " ? -1 : i)).filter((i) => i >= 0);
  const popAt = [];
  const morphAt = [];
  nonSpace.forEach((ci, k) => {
    morphAt[ci] = S.morph0 + k * S.morphStep;
    popAt[ci] = k < S.lead ? S.pop0 + k * S.popStep : morphAt[ci] - S.lead * S.morphStep + 260;
  });
  chars.forEach((c, i) => {
    if (c === " ") {
      const prev = nonSpace.filter((j) => j < i).pop();
      popAt[i] = prev !== undefined ? morphAt[prev] + 40 : 0;
      morphAt[i] = popAt[i];
    }
  });
  return { popAt, morphAt, introEnd: Math.max(0, ...morphAt) + 400 };
}

function fanSlot(start, off) {
  return ((((start - off + 4) % 8) + 8) % 8) - 4;
}

const put = (el, prop, v) => {
  if (!el) return;
  const m = el.__gf || (el.__gf = {});
  if (m[prop] === v) return;
  m[prop] = v;
  el.style.setProperty(prop, v);
};

export default function GlyphFanMotionStory({
  height = "100svh",
  headline = "Saunok Roy",
  playIntro = true,
  onSelectProject,
  onOpenCli,
}) {
  const rootRef = React.useRef(null);
  const [skyActive, setSkyActive] = React.useState(false);
  const [skyCanvasActive, setSkyCanvasActive] = React.useState(false);
  const [skyRingStarted, setSkyRingStarted] = React.useState(false);
  const [skyInteractive, setSkyInteractive] = React.useState(false);
  const skyActiveRef = React.useRef(false);
  const skyCanvasActiveRef = React.useRef(false);
  const skyPrefetchedRef = React.useRef(false);
  const skyRingRef = React.useRef(false);
  const skyInteractiveRef = React.useRef(false);

  const chars = React.useMemo(() => Array.from(headline), [headline]);

  const SENTENCE = React.useMemo(
    () => [
      { k: "two", a: [["Bridging", "g"], ["firmware", "w"]], b: [["with cloud", "w"], ["scale.", "g"]] },
      { k: "mark", id: "arrow", h: 1.05, dy: -0.05 },
      { k: "mark", id: "globe", h: 1.85, dy: 0.05 },
      { k: "mark", id: "aster", h: 0.55, dy: 0.85 },
      { k: "w", s: "Engineering", t: "g" },
      {
        k: "stk",
        w: 4.5,
        items: [
          { s: "deterministic", c: ORANGE, x: 0, y: -0.52, r: -5 },
          { s: "and reactive", c: VIOLET, x: 0.55, y: 0.32, r: 7 },
        ],
      },
      { k: "w", s: "hardware", t: "g" },
      { k: "w", s: "systems.", t: "w" },
      { k: "mark", id: "chip", h: 1.05 },
      { k: "w", s: profile.name, t: "w" },
      { k: "w", s: "is an", t: "g" },
      { k: "stk", w: 4.2, items: [{ s: "embedded", c: PINK, x: 0.1, y: 0.05, r: -7 }] },
      { k: "mark", id: "signal", h: 0.95 },
      { k: "stk", w: 3.4, items: [{ s: "full-stack", c: SKY, x: 0, y: -0.55, r: 6 }] },
      { k: "w", s: "developer", t: "w" },
      { k: "w", s: "who builds", t: "g" },
      { k: "w", s: "s", t: "w" },
      { k: "mark", id: "node", h: 0.65, dy: 0.06 },
      { k: "w", s: "stems", t: "w" },
      { k: "w", s: "from", t: "g" },
      { k: "w", s: "C/C++", t: "w" },
      { k: "w", s: "drivers", t: "w" },
      { k: "w", s: "and", t: "g" },
      { k: "w", s: "MQTT", t: "w" },
      { k: "w", s: "to", t: "g" },
      { k: "w", s: "Go,", t: "w" },
      { k: "w", s: "Postgres,", t: "w" },
      { k: "w", s: "and", t: "g" },
      { k: "mark", id: "pixel", h: 0.62, dy: 0.05 },
      { k: "w", s: "React.", t: "w" },
    ],
    []
  );

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = (s) => root.querySelector(s);
    const qa = (s) => Array.from(root.querySelectorAll(s));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)")?.matches;
    const intro = playIntro && !reduce;

    const trackA = q(".gf-trackA");
    const stageA = q(".gf-stageA");
    const trackB = q(".gf-trackB");
    const trackC = q(".gf-trackC");
    const stageB = q(".gf-stageB");
    const stageC = q(".gf-stageC");
    const stageCSheet = q(".gf-stageC-sheet");
    const cards = qa(".gf-card");
    const h1 = q(".gf-h1");
    const heroRole = q(".gf-hero-role");
    const slots = qa(".gf-slot");
    const plane = q(".gf-plane");
    const h2 = q(".gf-h2wrap");
    const chip = q(".gf-chip");
    const panel = q(".gf-panel");
    const dev = q(".gf-dev");
    const devScreen = q(".gf-devscreen");
    const skyText = q(".gf-skytext");
    const blackout = q(".gf-blackout");
    const line = q(".gf-line");
    const rings = qa(".gf-stageB .gf-ring");
    const lchars = qa(".gf-line .gf-c");
    const pops = qa(".gf-line [data-pop]");
    const notesHead = q(".gf-nhead");
    const notes = qa(".gf-note");

    let W = 0;
    let H = 0;
    let cw = 0;
    let ch = 0;
    let nw = 240;
    let narrow = false;
    let startX = 0;
    let distB = 1;
    let dwBase = 320;
    let dhBase = 360;
    let h1FontSize = 48;
    let lastPanelRadius = "";
    let chipBox = { left: 0, top: 0, width: 48, height: 36 };
    const cx = [];
    const pw = [];

    const measureLine = () => {
      const prev = line.style.transform;
      line.style.transform = "none";
      const lr = line.getBoundingClientRect();
      let maxRight = lr.right;
      lchars.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        cx[i] = r.left - lr.left + r.width / 2;
        if (r.right > maxRight) maxRight = r.right;
      });
      pops.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        pw[i] = r.left - lr.left + r.width * 0.3;
      });
      const lineW = maxRight - lr.left;
      line.style.transform = prev;
      startX = W * 0.06;
      distB = Math.max(1, lineW + startX - W * 0.94);
      trackB.style.height = Math.round(H + distB * 1.05) + "px";
    };

    let ctaBottom = 0;
    const scat = [];

    const computeScatter = () => {
      const SC = narrow ? SCATTER_NARROW : SCATTER_WIDE;
      const sr = stageA.getBoundingClientRect();
      const lift = parseFloat(h2.style.marginTop) || 0;
      const T = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
      const add = (r) => {
        if (r.width < 1) return;
        T.l = Math.min(T.l, r.left - sr.left);
        T.r = Math.max(T.r, r.right - sr.left);
        T.t = Math.min(T.t, r.top - sr.top - lift);
        T.b = Math.max(T.b, r.bottom - sr.top - lift);
      };
      qa(".gf-h2 .gf-l > span, .gf-h2wrap .gf-cta-row").forEach((e) => add(e.getBoundingClientRect()));
      const sub = q(".gf-sub");
      if (sub) {
        const rg = document.createRange();
        rg.selectNodeContents(sub);
        add(rg.getBoundingClientRect());
      }
      const pad = 20;
      T.l -= pad;
      T.r += pad;
      T.t -= pad;
      T.b += pad;
      const navB = 76;
      const sc = 1 / 1.08;
      const cwm = cw * 1.15 * sc;
      const chm = ch * 1.15 * sc;
      SC.forEach((p, i) => {
        let x = p[0] * W;
        let y = p[1] * H;
        const a = (Math.abs(p[2]) * Math.PI) / 180;
        const hw = (cwm * Math.cos(a) + chm * Math.sin(a)) / 2;
        const hh = (cwm * Math.sin(a) + chm * Math.cos(a)) / 2;
        const onX = x + hw > 0 && x - hw < W;
        if (onX && y - hh < navB) y = navB + hh;
        if (x + hw > T.l && x - hw < T.r && y + hh > T.t && y - hh < T.b) {
          const dx = x < W / 2 ? T.l - hw - x : T.r + hw - x;
          const dy = y < (T.t + T.b) / 2 ? T.t - hh - y : T.b + hh - y;
          const upOk = y + dy - hh >= navB;
          if (Math.abs(dy) < Math.abs(dx) && (dy > 0 || upOk)) y += dy;
          else x += dx;
        }
        scat[i] = [x, y, p[2]];
      });
    };

    const measure = () => {
      const prevH2Transform = h2.style.transform;
      h2.style.transform = "translate3d(-50%,-50%,0)";
      const sr = stageA.getBoundingClientRect();
      const cta = q(".gf-h2wrap .gf-cta-row");
      ctaBottom = cta && cta.offsetHeight ? cta.getBoundingClientRect().bottom - sr.top : 0;
      if (chip) {
        const cr = chip.getBoundingClientRect();
        chipBox = {
          left: cr.left - sr.left,
          top: cr.top - sr.top,
          width: Math.max(1, cr.width),
          height: Math.max(1, cr.height),
        };
      }
      if (prevH2Transform) h2.style.transform = prevH2Transform;

      W = stageA.clientWidth;
      H = stageA.clientHeight;
      if (h1) h1FontSize = parseFloat(getComputedStyle(h1).fontSize) || 48;
      narrow = W < 700;
      cw = narrow ? Math.min(W * 0.3, H * 0.2) : Math.min(W * 0.17, H * 0.3, 290);
      ch = cw * (4 / 3);
      root.style.setProperty("--gf-cw", (cw * 1.15).toFixed(1) + "px");
      nw = narrow ? Math.min(W * 0.48, H * 0.28) : Math.min(W * 0.22, H * 0.38, 330);
      root.style.setProperty("--gf-nw", nw.toFixed(1) + "px");
      dhBase = Math.max(200, H * (narrow ? 0.48 : 0.58));
      dwBase = dhBase * 0.88;
      if (dev) {
        put(dev, "width", dwBase.toFixed(1) + "px");
        put(dev, "height", dhBase.toFixed(1) + "px");
      }
      measureLine();
      computeScatter();
    };

    const meas = q(".gf-h1meas");
    let letterEm = [];
    const measureLetters = () => {
      const fs = parseFloat(getComputedStyle(meas).fontSize) || 1;
      letterEm = Array.from(meas.children).map((c) => c.getBoundingClientRect().width / fs);
    };

    const ICON_EM = 0.9;
    const slotState = chars.map(() => -1);
    const setSlot = (i, s, instant = false) => {
      if (slotState[i] === s) return;
      slotState[i] = s;
      const el = slots[i];
      if (!el) return;
      const space = chars[i] === " ";
      el.classList.toggle("gf-now", instant);
      el.dataset.s = String(s);
      const w = space ? (s >= 1 ? letterEm[i] : 0) : s === 0 ? 0 : s === 1 ? ICON_EM : letterEm[i];
      el.style.width = (w || 0).toFixed(3) + "em";
    };

    const { popAt, morphAt, introEnd } = buildSchedule(chars);
    const POP0 = SCHEDULE.pop0;

    let sA = 0;
    let sB = 0;
    let sC = 0;
    let first = true;

    const UA = 5.95;
    const UC = 2.4;
    const POS_W = [
      [0.29, 0.57, -3],
      [0.71, 0.55, 3.5],
      [0.5, 0.74, 1.5],
      [0.4, 0.5, -2.5],
      [0.6, 0.62, 2.5],
    ];
    const POS_N = [
      [0.27, 0.42, -3],
      [0.73, 0.58, 3],
      [0.3, 0.82, 2],
      [0.3, 0.46, -3],
      [0.7, 0.68, 2.5],
    ];
    const AT = [0.08, 0.3, 0.52, 1.55, 1.78];

    const t0 = performance.now();
    let raf = 0;
    let running = true;
    let last = t0;

    const frame = (now) => {
      raf = 0;
      if (!running || document.hidden) return;
      const dt = Math.min(64, now - last);
      last = now;
      const t = intro ? now - t0 : 1e9;
      const easeBase = isCoarsePointer ? 0.55 : 0.14;
      const k = reduce || first ? 1 : 1 - Math.pow(1 - easeBase, dt / 16.7);
      first = false;

      // Batch all DOM layout reads BEFORE any inline style writes (zero layout thrashing)
      const rA = trackA.getBoundingClientRect();
      const rB = trackB.getBoundingClientRect();
      const rC = trackC.getBoundingClientRect();
      const pt = (t - 180) / 520;
      const planeActive = intro && pt > 0 && pt < 1 && Boolean(slots[0]);
      const sr0 = planeActive ? stageA.getBoundingClientRect() : null;
      const s0 = planeActive ? slots[0].getBoundingClientRect() : null;

      const spanA = Math.max(1, rA.height - H);
      const spanB = Math.max(1, rB.height - H);
      const spanC = Math.max(1, rC.height - H);
      const ta = clamp(-rA.top / spanA) * UA;
      const tb = clamp(-rB.top / spanB);
      const tc = clamp(-rC.top / spanC) * UC;
      sA += (ta - sA) * k;
      sB += (tb - sB) * k;
      sC += (tc - sC) * k;
      if (Math.abs(ta - sA) < 1e-4) sA = ta;
      if (Math.abs(tb - sB) < 1e-5) sB = tb;
      if (Math.abs(tc - sC) < 1e-4) sC = tc;
      const u = sA;

      const stageAVisible = rA.bottom > -120 && rA.top < H + 120;
      const stageBVisible = rB.bottom > -120 && rB.top < H + 120;
      const stageCVisible = rC.bottom > -120 && rC.top < H + 120;

      const introPending = intro && (t < introEnd + 100 || slotState.some((s) => s < 2) || planeActive);
      if (t < introEnd + 100 || slotState.some((s) => s < 2)) {
        chars.forEach((c, i) => {
          const s = t >= morphAt[i] ? 2 : t >= popAt[i] ? 1 : 0;
          setSlot(i, c === " " ? (s >= 1 ? 2 : 0) : s, i === 0 && s === 1 && t < POP0 + 200);
        });
      }

      if (heroRole) {
        const roleVisible = t >= introEnd - 250 && u < 0.25;
        heroRole.classList.toggle("gf-on", roleVisible);
      }

      // Paper plane flies in from left and lands on slot 0
      if (planeActive && sr0 && s0) {
        const fs = h1FontSize;
        const ex = s0.left - sr0.left + (ICON_EM * fs) / 2;
        const ey = s0.top - sr0.top + s0.height / 2;
        const e = ease(pt);
        const p0 = [-0.08 * W, 0.66 * H];
        const p1 = [0.42 * W, 0.12 * H];
        const p2 = [0.05 * W, 0.62 * H];
        const p3 = [ex, ey];
        const bz = (a, b, c, d, s) =>
          (1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * b + 3 * (1 - s) * s * s * c + s ** 3 * d;
        const x = bz(p0[0], p1[0], p2[0], p3[0], e);
        const y = bz(p0[1], p1[1], p2[1], p3[1], e);
        const e2 = Math.min(1, e + 0.01);
        const x2 = bz(p0[0], p1[0], p2[0], p3[0], e2);
        const y2 = bz(p0[1], p1[1], p2[1], p3[1], e2);
        const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
        const sz = fs * 0.76;
        put(plane, "width", sz.toFixed(1) + "px");
        put(plane, "height", sz.toFixed(1) + "px");
        put(
          plane,
          "transform",
          `translate3d(${(x - sz / 2).toFixed(1)}px,${(y - sz / 2 + fs * 0.03).toFixed(1)}px,0) rotate(${(ang * (1 - smooth(0.8, 1, e))).toFixed(1)}deg)`
        );
        put(plane, "opacity", "1");
      } else {
        put(plane, "opacity", "0");
      }

      let skySwayActive = false;

      if (stageAVisible) {
        /* hero headline lifts away */
        const out = Math.min(u, 0.9);
        put(h1, "transform", `translate3d(0,${(-out * H * 0.95).toFixed(1)}px,0)`);
        put(h1, "opacity", (1 - smooth(0.12, 0.36, u)).toFixed(3));
        h2.classList.toggle("gf-on", u > 0.45 && u < 6.0);

        /* cards: pile -> scatter -> fan */
        const e1 = ease(smooth(0.04, 0.95, u));
        const e2 = smooth(1.3, 2.05, u);
        const off = smooth(2.05, 3.45, u) * 3;
        const R = narrow
          ? Math.max(W * 0.8, (cw * 1.15 * 1.12) / 0.36)
          : Math.max(W * 0.64, cw * 3.8);
        const dA = (cw * 1.15 * 1.08) / R;
        const rise = H * (narrow ? 0.12 : 0.17) * e2;
        put(h2, "transform", `translate3d(-50%,calc(-50% - ${rise.toFixed(1)}px),0)`);
        const arcTop = Math.max(
          H * (narrow ? 0.6 : 0.57) + ch * 0.5,
          ctaBottom - H * (narrow ? 0.12 : 0.17) + 22 + ch * 0.575
        );
        const cwm = cw * 1.15;
        const chm = ch * 1.15;
        cards.forEach((el, i) => {
          const st = PILE[i];
          const it = intro ? easeBack((t - (420 + i * 65)) / 680) : 1;
          const px = W / 2 + st[0] * cw;
          const py = st[1] * H + (1 - it) * H * 0.55;
          const pr = st[2];
          const ps = 1 / 1.15;
          const sc = scat[i] || [px, py, pr];
          let x = mix(px, sc[0], e1);
          let y = mix(py, sc[1], e1);
          let r = mix(pr, sc[2], e1);
          let s = mix(ps, 1 / 1.08, e1);
          const slot = fanSlot(FAN_SLOT[i], off);
          const th = slot * dA;
          const fx = W / 2 + R * Math.sin(th);
          const fy = arcTop + R * (1 - Math.cos(th));
          x = mix(x, fx, e2);
          y = mix(y, fy, e2);
          r = mix(r, (th * 180) / Math.PI, e2);
          s = mix(s, 1, e2);
          put(el, "z-index", String(e2 > 0.5 ? 10 + Math.round((slot + 4) * 2) : 10 + i));
          put(
            el,
            "transform",
            `translate3d(${(x - cwm / 2).toFixed(1)}px,${(y - chm / 2).toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`
          );
        });

        /* chip -> full-screen sky panel with live Lunar Gravity 3D Moon + ring (100% composited) */
        if (u > 1.4 && !skyPrefetchedRef.current) {
          skyPrefetchedRef.current = true;
          void import("./ui/lunar-gravity-card");
        }
        const e3 = ease(smooth(3.45, 4.15, u));
        const shouldActivateSky = u > 3.36 && u < 5.95;
        if (shouldActivateSky !== skyActiveRef.current) {
          skyActiveRef.current = shouldActivateSky;
          setSkyActive(shouldActivateSky);
        }

        const shouldCanvasAnimate = shouldActivateSky && u > 3.45 && u < 5.92;
        if (shouldCanvasAnimate !== skyCanvasActiveRef.current) {
          skyCanvasActiveRef.current = shouldCanvasAnimate;
          setSkyCanvasActive(shouldCanvasAnimate);
        }

        const shouldStartRing = u > 3.72;
        if (shouldStartRing !== skyRingRef.current) {
          skyRingRef.current = shouldStartRing;
          setSkyRingStarted(shouldStartRing);
        }

        const shouldInteract = u > 3.95 && u < 5.05;
        if (shouldInteract !== skyInteractiveRef.current) {
          skyInteractiveRef.current = shouldInteract;
          setSkyInteractive(shouldInteract);
        }

        if (e3 > 0.0005 && chip) {
          const sx = mix(chipBox.width / Math.max(1, W), 1, e3);
          const sy = mix(chipBox.height / Math.max(1, H), 1, e3);
          const L = mix(chipBox.left, 0, e3);
          const T = mix(chipBox.top, 0, e3);
          put(panel, "visibility", "visible");
          put(
            panel,
            "transform",
            `translate3d(${L.toFixed(1)}px,${T.toFixed(1)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`
          );
          const nextRadius =
            e3 >= 1
              ? "0px"
              : mix(chipBox.height * 0.25, 0, smooth(0.6, 1, e3)).toFixed(1) + "px";
          if (nextRadius !== lastPanelRadius) {
            lastPanelRadius = nextRadius;
            put(panel, "border-radius", nextRadius);
          }
          put(panel, "opacity", "1");
          chip.classList.add("gf-gone");

          const A = 0.88;
          const SX = 0.08;
          const SY = 0.11;
          const SW = 0.84;
          const SH = 0.72;
          const e4 = smooth(5.1, 5.88, u);
          skySwayActive = !reduce && e4 < 0.999;
          const dw1 = Math.max((W * 1.15) / SW, ((H * 1.15) / SH) * A);
          const scaleDev = mix(1.05, 1, e3) * Math.pow(dw1 / Math.max(1, dwBase), e4);
          const ax = mix(0.5, SX + SW / 2, e4);
          const ay = mix(0.5, SY + SH / 2, e4);
          const sway = reduce ? 0 : Math.sin(now / 1400) * 2.5;
          const ry = (mix(-12, 12, smooth(3.9, 5.1, u)) + sway) * (1 - e4) * e3;
          const txDev = W / 2 - ax * dwBase;
          const tyDev = H / 2 - ay * dhBase;
          const originPct = `${(ax * 100).toFixed(1)}% ${(ay * 100).toFixed(1)}%`;
          put(dev, "transform-origin", originPct);
          put(
            dev,
            "transform",
            `translate3d(${txDev.toFixed(1)}px,${tyDev.toFixed(1)}px,0) rotateY(${ry.toFixed(2)}deg) scale(${scaleDev.toFixed(4)})`
          );
          put(devScreen, "opacity", smooth(0.25, 0.82, e4).toFixed(3));
          skyText.classList.toggle("gf-on", u > 4.15 && u < 5.18);
          put(blackout, "opacity", smooth(5.68, 5.92, u).toFixed(3));
        } else {
          put(panel, "opacity", "0");
          put(panel, "visibility", "hidden");
          if (chip) chip.classList.remove("gf-gone");
          skyText.classList.remove("gf-on");
          put(blackout, "opacity", "0");
        }
      } else if (skyActiveRef.current || skyCanvasActiveRef.current || skyInteractiveRef.current) {
        if (skyActiveRef.current) {
          skyActiveRef.current = false;
          setSkyActive(false);
        }
        if (skyCanvasActiveRef.current) {
          skyCanvasActiveRef.current = false;
          setSkyCanvasActive(false);
        }
        if (skyInteractiveRef.current) {
          skyInteractiveRef.current = false;
          setSkyInteractive(false);
        }
        put(panel, "opacity", "0");
        put(panel, "visibility", "hidden");
      }

      /* black scene: sentence slides left; letters tumble into place */
      if (stageBVisible) {
        const tx = startX - sB * distB;
        put(line, "transform", `translate3d(${tx.toFixed(1)}px,-50%,0)`);
        rings.forEach((rg, i) =>
          put(rg, "transform", `translate3d(${(tx * (0.18 + i * 0.07)).toFixed(1)}px,0,0)`)
        );
        const bTop = rB.top;
        stageB.classList.toggle("gf-in", bTop < H * 0.92);
        if (bTop < H * 1.2 && bTop > -(H + distB * 1.1) - H) {
          const tail = smooth(0.82, 1, sB) * W * 0.45;
          lchars.forEach((c, i) => {
            const xs = cx[i] + tx - tail;
            if (xs < -60 && c.__gf?.transform === "none" && c.__gf?.opacity === "1.000") {
              return;
            }
            const j = reduce ? 0 : smooth(W * 0.64, W * 0.94, xs);
            const o = reduce ? 1 : 1 - smooth(W * 0.82, W * 0.97, xs);
            if (j >= 1 && o <= 0.001) {
              put(c, "opacity", "0.000");
              return;
            }
            if (j < 0.002) {
              put(c, "transform", "none");
            } else {
              const dy = (rnd(i) - 0.5) * 0.9 * j;
              const rr = (rnd(i + 99) - 0.5) * 60 * j;
              put(
                c,
                "transform",
                `translate3d(0,${dy.toFixed(3)}em,0) rotate(${rr.toFixed(1)}deg)`
              );
            }
            put(c, "opacity", o.toFixed(3));
          });
          pops.forEach((p, i) => p.classList.toggle("gf-on", pw[i] + tx - tail < W * 0.86));
        }
      }

      /* verified proof stack: 3D flying dispatch cards */
      if (stageCVisible) {
        const v = sC;
        notesHead.classList.toggle("gf-on", v > 0.04);
        const exit = ease(smooth(1.3, 1.9, v));
        put(notesHead, "transform", `translate3d(0,${(-exit * H * 1.1).toFixed(1)}px,0)`);
        const nh = nw * 1.26;
        const P = narrow ? POS_N : POS_W;
        notes.forEach((n, i) => {
          const qq = ease(smooth(AT[i], AT[i] + 0.55, v));
          const gone = i < 3 ? exit : 0;
          const x = P[i][0] * W - nw / 2;
          const y = P[i][1] * H - nh / 2 + (1 - qq) * H * 0.85 - gone * H * 1.15;
          const z = -(1 - qq) * 900;
          put(
            n,
            "transform",
            `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(0)}px) rotateX(${((1 - qq) * 58).toFixed(2)}deg) rotate(${(P[i][2] + (1 - qq) * (i % 2 ? 24 : -20)).toFixed(2)}deg)`
          );
          put(n, "opacity", clamp(qq * 4).toFixed(3));
        });

        // Sheet curtain recede while Work portal rises over Track C
        const exitC = reduce ? 0 : smooth(0, 1, (H - rC.bottom) / Math.max(1, H));
        if (rC.bottom <= -4) {
          put(stageC, "visibility", "hidden");
          put(stageC, "transform", "none");
          if (stageCSheet) {
            put(stageCSheet, "transform", "none");
            put(stageCSheet, "opacity", "1");
          }
        } else {
          put(stageC, "visibility", "visible");
          if (exitC > 0.001) {
            if (!isCoarsePointer) {
              put(stageC, "transform", `translate3d(0,${(H - rC.bottom).toFixed(1)}px,0)`);
            } else {
              put(stageC, "transform", "none");
            }
            if (stageCSheet) {
              put(stageCSheet, "transform", `scale(${(1 - exitC * 0.075).toFixed(4)})`);
              put(stageCSheet, "opacity", (1 - exitC * 0.68).toFixed(3));
            }
          } else {
            put(stageC, "transform", "none");
            if (stageCSheet) {
              put(stageCSheet, "transform", "none");
              put(stageCSheet, "opacity", "1");
            }
          }
        }
      } else {
        put(stageC, "visibility", "hidden");
      }

      const scrollSettling =
        Math.abs(ta - sA) >= 1e-4 ||
        Math.abs(tb - sB) >= 1e-5 ||
        Math.abs(tc - sC) >= 1e-4;
      if (running && !document.hidden && (introPending || scrollSettling || skySwayActive)) {
        raf = requestAnimationFrame(frame);
      }
    };

    const kick = () => {
      if (!running || document.hidden || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onResize = () => {
      measure();
      measureLetters();
      chars.forEach((_, i) => {
        const s = slotState[i];
        slotState[i] = -1;
        setSlot(i, s < 0 ? 0 : s, true);
      });
      first = true;
      kick();
    };

    measure();
    measureLetters();
    if (!intro) {
      chars.forEach((_, i) => setSlot(i, 2, true));
    } else {
      chars.forEach((_, i) => setSlot(i, 0, true));
    }

    raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(onResize);
    ro.observe(stageA);
    const io = new IntersectionObserver((es) => {
      const nextRunning = es.some((e) => e.isIntersecting);
      if (nextRunning !== running) {
        running = nextRunning;
        if (running && !document.hidden) {
          kick();
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }
    });
    io.observe(root);

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else {
        kick();
      }
    };

    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    let disposed = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) onResize();
      });
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", kick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [chars, playIntro, SENTENCE]);

  const handleCardAction = (card) => {
    if (card.projectId && onSelectProject) {
      const found = projects.find((p) => p.id === card.projectId);
      if (found) {
        onSelectProject(found);
        return;
      }
    }
    if (card.targetHref) {
      const el = document.querySelector(card.targetHref);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const word = (s, t, key) => (
    <span key={key} className={`gf-w gf-${t}`}>
      {Array.from(s).map((c, i) => (
        <span key={i} className="gf-c">
          {c === " " ? "\u00A0" : c}
        </span>
      ))}
    </span>
  );

  const D = (d) => ({ "--d": d });

  return (
    <div ref={rootRef} className="gf-root" style={{ "--gf-h": height }}>
      <style>{CSS}</style>

      {/* Scenes 1-4: Theme-adaptive Stage (Light archival or Dark carbon) */}
      <section className="gf-trackA" id="gf-top" aria-label="Introduction and interactive project fan">
        <div className="gf-stageA">
          <InteractiveGrid
            cellSize={48}
            className="z-0 [mask-image:radial-gradient(680px_circle_at_center,white_30%,transparent_88%)]"
          />
          <h1 className="gf-h1" aria-label={headline}>
            <span className="gf-h1row" aria-hidden="true">
              {chars.map((c, i) => {
                const ni = chars.slice(0, i).filter((x) => x !== " ").length;
                return (
                  <span key={i} className="gf-slot" data-s="0">
                    {c !== " " && (
                      <span className="gf-ic">
                        <PixelIcon name={ICON_ORDER[ni % ICON_ORDER.length]} />
                      </span>
                    )}
                    <span className="gf-ch">{c === " " ? "\u00A0" : c}</span>
                  </span>
                );
              })}
            </span>
            <span className="gf-h1meas" aria-hidden="true">
              {chars.map((c, i) => (
                <span key={i}>{c === " " ? "\u00A0" : c}</span>
              ))}
            </span>
            <span className="gf-hero-role">
              Full-Stack Engineer &amp; Embedded Systems Developer · Scroll to inspect
            </span>
          </h1>

          <span className="gf-plane" aria-hidden="true">
            <PixelIcon name="plane" />
          </span>

          {motionArtifacts.map((c) => (
            <figure
              key={c.id}
              className="gf-card"
              style={{ "--card-tone": c.tone, "--card-accent": c.accent }}
            >
              <button
                type="button"
                onClick={() => handleCardAction(c)}
                className="gf-card-btn"
                data-cursor="Inspect"
                aria-label={`Inspect ${c.title}: ${c.subtitle}`}
              >
                <div className="gf-card-top">
                  <span className="gf-card-idx">{c.index}</span>
                  <span className="gf-card-dot" aria-hidden="true" />
                </div>
                <div className="gf-card-art">
                  <ArtifactMotif motif={c.motif} accent={c.accent} />
                </div>
                <div className="gf-card-meta">
                  <strong>{c.title}</strong>
                  <span>{c.subtitle}</span>
                </div>
              </button>
            </figure>
          ))}

          <div className="gf-h2wrap">
            <h2 className="gf-h2">
              <span className="gf-l">
                <span className="gf-g" style={D(0)}>
                  From
                </span>{" "}
                <span style={D(1)}>firmware</span>{" "}
                <span className="gf-chip" style={D(2)} aria-hidden="true">
                  <span className="gf-sky" />
                  <span className="gf-chip-core" />
                </span>{" "}
                <span className="gf-g" style={D(3)}>
                  to
                </span>{" "}
                <span style={D(4)}>cloud</span>
              </span>
              <span className="gf-l">
                <span style={D(5)}>shipped</span>{" "}
                <span className="gf-g" style={D(6)}>
                  through
                </span>{" "}
                <span style={D(7)}>real code</span>
              </span>
            </h2>
            <p className="gf-sub" style={D(8)}>
              {profile.name} builds ESP32 firmware, Go and Node backends, and React interfaces.
            </p>
            <div className="gf-cta-row" style={D(9)}>
              <a className="gf-pill gf-cta" href="#work">
                View 3D Lab &amp; Work <b aria-hidden="true">→</b>
              </a>
              <button
                type="button"
                onClick={onOpenCli}
                className="gf-pill-ghost gf-cta"
              >
                Open CLI (Ctrl+K)
              </button>
            </div>
          </div>

          <div className={`gf-panel ${skyInteractive ? "gf-panel-interactive" : ""}`}>
            <span className="gf-sky" />
            <div className="gf-devwrap">
              <div className="gf-dev">
                <div className="gf-dev-chassis">
                  <div className="gf-dev-bezel">
                    <span className="gf-dev-label">LUNAR GRAVITY // SR-CORE</span>
                    <span className="gf-dev-led" />
                  </div>
                  <div className="gf-dev-viewport" data-cursor="native">
                    {skyActive && (
                      <React.Suspense
                        fallback={
                          <div
                            className="h-full w-full bg-[#090d16]"
                            aria-hidden="true"
                          />
                        }
                      >
                        <LazyLunarGravityScene
                          active={skyCanvasActive}
                          autoStartRing={skyRingStarted}
                          portraitScale
                        />
                      </React.Suspense>
                    )}
                    <span className="gf-devscreen" />
                  </div>
                  <div className="gf-dev-deck">
                    <span>ESP32 · FREERTOS</span>
                    <span>GO · POSTGRES · MQTT</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="gf-skytext" aria-hidden="true">
            <p className="gf-st1">
              <span className="gf-g2">Not just</span> <span>mockups</span>
            </p>
            <p className="gf-st2">
              <span className="gf-g2">Real</span> <span>systems</span>{" "}
              <span className="gf-g2">that</span> <span>run</span>
            </p>
          </div>
          <div className="gf-blackout" aria-hidden="true" />
        </div>
      </section>

      {/* Scene 5: Contrast Tunnel Horizontal Kinetic Sentence */}
      <section className="gf-trackB" id="gf-story" aria-label="Engineering philosophy">
        <div className="gf-stageB">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="gf-ring" style={{ "--i": i }} aria-hidden="true" />
          ))}
          <p className="gf-line">
            {SENTENCE.map((tk, i) => {
              if (tk.k === "w") return [word(tk.s, tk.t, `w${i}`), " "];
              if (tk.k === "two") {
                return [
                  <span key={`t${i}`} className="gf-two">
                    <span className="gf-tl">
                      {tk.a.map((p, j) => [word(p[0], p[1], `a${j}`), j < tk.a.length - 1 ? " " : null])}
                    </span>
                    <span className="gf-tl">
                      {tk.b.map((p, j) => [word(p[0], p[1], `b${j}`), j < tk.b.length - 1 ? " " : null])}
                    </span>
                    {TWO_STK.map((st, j) => (
                      <span key={j} className="gf-stkpos" style={{ left: `${st.x}em`, top: `${st.y}em` }}>
                        <span
                          className="gf-stk"
                          data-pop=""
                          style={{ "--r": `${st.r}deg`, background: st.c }}
                        >
                          {st.s}
                        </span>
                      </span>
                    ))}
                  </span>,
                  " ",
                ];
              }
              if (tk.k === "mark") {
                return [
                  <span
                    key={`m${i}`}
                    className="gf-pop gf-icon"
                    data-pop=""
                    style={{ height: `${tk.h}em`, "--dy": `${tk.dy || 0}em` }}
                  >
                    <InlineSentenceMark kind={tk.id} h={tk.h} />
                  </span>,
                  " ",
                ];
              }
              return [
                <span key={`k${i}`} className="gf-stkgroup" style={{ width: `${tk.w}em` }}>
                  {tk.items.map((it, j) => (
                    <span
                      key={j}
                      className="gf-stkpos"
                      style={{ left: `${it.x}em`, top: `calc(50% + ${it.y}em)` }}
                    >
                      <span
                        className="gf-stk"
                        data-pop=""
                        style={{ "--r": `${it.r}deg`, background: it.c }}
                      >
                        {it.s}
                      </span>
                    </span>
                  ))}
                </span>,
                " ",
              ];
            })}
          </p>
        </div>
      </section>

      {/* Scene 6: 3D Flying Verified Engineering Records */}
      <section className="gf-trackC" id="gf-records" aria-label="Verified engineering highlights">
        <div className="gf-stageC">
          <div className="gf-stageC-sheet">
          <span className="gf-ring gf-ringC" style={{ "--i": 1 }} aria-hidden="true" />
          <h2 className="gf-nhead">
            <span className="gf-l">
              <span style={D(0)}>The work</span>{" "}
              <span className="gf-badges" style={D(1)} aria-hidden="true">
                <i className="gf-b1">C</i>
                <i className="gf-b2">GO</i>
                <i className="gf-b3">TS</i>
              </span>{" "}
              <span className="gf-g3" style={D(2)}>
                ships.
              </span>
            </span>
            <span className="gf-l">
              <span className="gf-g3" style={D(3)}>
                The record
              </span>{" "}
              <span style={D(4)}>proves it.</span>
            </span>
          </h2>

          {verifiedRecords.map((rec) => (
            <figure key={rec.title} className="gf-note" style={{ "--nc": rec.color }}>
              <blockquote className="gf-note-body">
                <span className="gf-note-title">{rec.title}</span>
                <span>{rec.summary}</span>
              </blockquote>
              <figcaption>
                <span className="gf-av">{rec.badge}</span>
                <span>
                  <b>{rec.role}</b>
                </span>
              </figcaption>
            </figure>
          ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const CSS = `
.gf-root{--gut:clamp(16px,2.8vw,40px);position:relative;width:100%;color:var(--color-foreground);background:var(--color-background);overflow-x:clip}
.gf-root *,.gf-root *::before,.gf-root *::after{box-sizing:border-box}
.gf-root :where(h1,h2,p,figure,blockquote){margin:0;padding:0}
.gf-trackA{position:relative;height:calc(var(--gf-h) * 6.45)}
.gf-stageA{position:sticky;top:0;height:var(--gf-h);overflow:hidden;background:var(--color-background);transition:background-color .25s ease}
.gf-h1{position:absolute;z-index:20;left:0;right:0;top:calc(var(--gf-h) * .42);text-align:center;font-size:clamp(30px,8vw,144px);font-weight:600;letter-spacing:-.035em;line-height:1.05;white-space:nowrap;padding:0 12px}
.gf-h1row{display:inline-block;margin-top:-.5em}
.gf-h1meas{position:absolute;left:0;top:0;visibility:hidden;white-space:pre}
.gf-h1meas span{display:inline-block}
.gf-hero-role{display:block;margin-top:18px;font-family:var(--font-mono);font-size:clamp(11px,1vw,14px);letter-spacing:.08em;text-transform:uppercase;color:var(--color-muted);opacity:0;transform:translateY(6px);transition:opacity .45s ease,transform .45s ease;white-space:normal}
.gf-hero-role.gf-on{opacity:1;transform:translateY(0)}
.gf-slot{position:relative;display:inline-block;text-align:left;height:1.1em;vertical-align:top;transition:width .38s cubic-bezier(.25,.9,.25,1)}
.gf-slot.gf-now,.gf-slot.gf-now *{transition:none !important}
.gf-ic{position:absolute;left:50%;top:50%;width:.76em;height:.76em;transform:translate(-50%,-46%) scale(0) rotate(-25deg);opacity:0;transition:transform .32s cubic-bezier(.16,1,.3,1),opacity .16s}
.gf-ic svg{width:100%;height:100%;display:block}
.gf-slot[data-s='1'] .gf-ic{transform:translate(-50%,-46%) scale(1) rotate(0deg);opacity:1}
.gf-slot[data-s='2'] .gf-ic{transform:translate(-50%,-46%) scale(.15) rotate(35deg);opacity:0;transition:transform .24s ease-in,opacity .18s ease-in}
.gf-ch{display:inline-block;opacity:0;transform:translateY(.12em) scaleY(.4) rotate(10deg);transform-origin:50% 80%;transition:opacity .2s ease .06s,transform .36s cubic-bezier(.16,1,.3,1) .06s}
.gf-slot[data-s='2'] .gf-ch{opacity:1;transform:translateY(0) scaleY(1) rotate(0deg)}
.gf-plane{position:absolute;z-index:21;left:0;top:0;opacity:0;pointer-events:none;color:var(--color-foreground)}
.gf-plane svg{width:100%;height:100%;display:block}
.gf-card{position:absolute;z-index:10;left:0;top:0;width:var(--gf-cw,240px);aspect-ratio:3/4;border-radius:14px;overflow:hidden;background:var(--card-tone,#F2EFE8);color:#141416;border:1px solid rgba(20,20,22,.12);box-shadow:0 1px 2px rgba(0,0,0,.06),0 18px 34px -14px rgba(0,0,0,.22);will-change:transform;backface-visibility:hidden;transition:border-color .2s ease}
.dark .gf-card{background:#181A20;color:#F3F2EE;border-color:rgba(243,242,238,.14);box-shadow:0 20px 38px -14px rgba(0,0,0,.65)}
.gf-card:hover{border-color:var(--card-accent,var(--color-accent))}
.gf-card-btn{width:100%;height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:14px;text-align:left;background:transparent;border:0;color:inherit}
.gf-card-top{display:flex;align-items:center;justify-content:space-between;width:100%}
.gf-card-idx{font-family:var(--font-mono);font-size:11px;font-weight:600;letter-spacing:.08em;opacity:.72}
.gf-card-dot{width:8px;height:8px;border-radius:999px;background:var(--card-accent,#1D4ED8)}
.gf-card-art{flex:1;display:flex;align-items:center;justify-content:center;padding:8px 2px;min-height:0}
.gf-card-meta{display:flex;flex-direction:column;gap:2px;border-top:1px solid rgba(128,128,128,.2);padding-top:10px}
.gf-card-meta strong{font-size:clamp(12px,1.05vw,16px);font-weight:600;line-height:1.2;letter-spacing:-.01em}
.gf-card-meta span{font-family:var(--font-mono);font-size:clamp(9px,.72vw,11px);opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gf-h2wrap{position:absolute;z-index:30;left:50%;top:calc(var(--gf-h) * .49);transform:translate(-50%,-50%);width:min(92%,900px);text-align:center;pointer-events:none}
.gf-h2wrap a,.gf-h2wrap button{pointer-events:auto}
.gf-h2{font-size:clamp(26px,3.8vw,64px);font-weight:600;letter-spacing:-.03em;line-height:1.08}
.gf-l{display:block}
.gf-h2 [style],.gf-sub,.gf-cta-row{display:inline-block;opacity:0;transform:translate3d(0,.28em,0);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1);transition-delay:0s}
.gf-h2wrap.gf-on [style],.gf-h2wrap.gf-on .gf-sub,.gf-h2wrap.gf-on .gf-cta-row{opacity:1;transform:translate3d(0,0,0);transition-delay:calc(var(--d) * 65ms)}
.gf-g{color:var(--color-muted)}
.gf-chip{position:relative;display:inline-block !important;width:1.18em;height:.9em;vertical-align:-.12em;border-radius:.2em;overflow:hidden;border:1px solid rgba(255,255,255,.25)}
.gf-chip.gf-gone{visibility:hidden}
.gf-chip-core{position:absolute;left:50%;top:50%;width:.48em;height:.48em;border-radius:3px;border:1.5px solid #fff;background:rgba(14,15,18,.75);transform:translate(-50%,-50%) rotate(12deg)}
.gf-sky{position:absolute;inset:0;background:radial-gradient(42% 55% at 72% 45%,rgba(255,255,255,.42),rgba(255,255,255,0) 70%),linear-gradient(180deg,#254B8D 0%,#4972B5 55%,#7AA1DB 100%)}
.dark .gf-sky{background:radial-gradient(42% 55% at 72% 45%,rgba(147,197,253,.22),rgba(147,197,253,0) 70%),linear-gradient(180deg,#0E1A33 0%,#182D54 55%,#25457D 100%)}
.gf-h2wrap .gf-sub{display:block;width:fit-content;max-width:100%;margin-left:auto;margin-right:auto}
.gf-sub{margin-top:14px;font-size:clamp(13px,1vw,16px);color:var(--color-muted);letter-spacing:0}
.gf-cta-row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:20px}
.gf-pill{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:10px;background:var(--color-foreground);color:var(--color-background) !important;font-size:13.5px;font-weight:600;white-space:nowrap}
.gf-pill-ghost{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--color-border);background:var(--color-surface);color:var(--color-foreground);font-family:var(--font-mono);font-size:12.5px;font-weight:500;white-space:nowrap}
.gf-pill b{font-weight:600;transition:transform .25s}
.gf-panel{position:absolute;z-index:50;left:0;top:0;width:100%;height:100%;opacity:0;visibility:hidden;overflow:hidden;pointer-events:none;transform-origin:0 0}
.gf-panel.gf-panel-interactive .gf-dev-viewport{pointer-events:auto}
.gf-devwrap{position:absolute;inset:0;perspective:1400px}
.gf-dev{position:absolute;left:0;top:0}
.gf-dev-chassis{position:relative;width:100%;height:100%;border-radius:22px;background:linear-gradient(165deg,#12151C,#07090D);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 50px -12px rgba(10,18,40,.52);padding:6% 6.5% 7.5%;display:flex;flex-direction:column;justify-content:space-between}
.gf-dev-bezel{display:flex;align-items:center;justify-content:space-between;font-family:var(--font-mono);font-size:9px;letter-spacing:.12em;color:rgba(255,255,255,.65)}
.gf-dev-led{width:7px;height:7px;border-radius:999px;background:#60A5FA}
.gf-dev-viewport{position:relative;flex:1;margin:4% 0;border-radius:14px;background:#050608;border:1px solid rgba(255,255,255,.1);overflow:hidden;touch-action:pan-y}
.gf-dev-viewport canvas{touch-action:pan-y !important}
.gf-dev-deck{display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:8.5px;letter-spacing:.08em;color:rgba(255,255,255,.55)}
.gf-devscreen{position:absolute;inset:0;border-radius:14px;background:#090A0D;opacity:0;pointer-events:none}
.gf-skytext{position:absolute;z-index:55;inset:0;pointer-events:none;color:#fff;font-size:clamp(22px,3.3vw,54px);font-weight:600;letter-spacing:-.025em;line-height:1.1}
.gf-skytext p{position:absolute}
.gf-st1{left:var(--gut);top:calc(var(--gut) + 64px)}
.gf-st2{right:var(--gut);bottom:var(--gut);text-align:right}
.gf-skytext span{display:inline-block;opacity:0;transform:translate3d(0,.3em,0);transition:opacity .55s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
.gf-skytext.gf-on span{opacity:1;transform:translate3d(0,0,0)}
.gf-skytext.gf-on .gf-st2 span{transition-delay:.25s}
.gf-skytext .gf-g2{color:rgba(255,255,255,.72)}
.gf-blackout{position:absolute;z-index:58;inset:0;background:#090A0D;opacity:0;pointer-events:none}
.gf-trackB{position:relative;height:calc(var(--gf-h) * 4.6);background:#090A0D}
.gf-stageB{position:sticky;top:0;height:var(--gf-h);overflow:hidden;background:#090A0D;color:#fff}
.gf-ring{position:absolute;width:calc(var(--gf-h) * (.6 + var(--i) * .18));aspect-ratio:1;border-radius:50%;border:1px solid rgba(255,255,255,.07);top:calc(var(--gf-h) * (.08 + var(--i) * .17));left:calc(30% + var(--i) * 26%);pointer-events:none}
.gf-line{position:absolute;left:0;top:50%;white-space:nowrap;font-size:clamp(26px,5.5vw,84px);font-weight:500;letter-spacing:-.03em;line-height:1.08;will-change:transform}
.gf-w{display:inline-block;white-space:nowrap}
.gf-stageB .gf-line>*{opacity:0;transition:opacity .65s ease}
.gf-stageB.gf-in .gf-line>*{opacity:1}
.gf-c{display:inline-block}
.gf-w.gf-g{color:#9CA3AF}
.gf-w.gf-w{color:#FFFFFF}
.gf-two{position:relative;display:inline-block;vertical-align:middle;line-height:1.02;margin-right:.35em}
.gf-tl{display:block}
.gf-pop{display:inline-block;vertical-align:middle;transform:translateY(var(--dy,0)) scale(0) rotate(-30deg);opacity:0;transition:transform .5s cubic-bezier(.16,1,.3,1),opacity .2s}
.gf-pop.gf-on{transform:translateY(var(--dy,0)) scale(1) rotate(0deg);opacity:1}
.gf-icon svg{display:block}
.gf-stkgroup{position:relative;display:inline-block;height:1em;vertical-align:middle}
.gf-stkpos{position:absolute;width:0;height:0}
.gf-stk{position:absolute;left:0;top:0;display:inline-block;padding:.32em .7em;border-radius:.3em;font-size:.3em;line-height:1;font-weight:600;letter-spacing:0;color:#141414;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.25);transform:rotate(var(--r)) scale(0);opacity:0;transition:transform .5s cubic-bezier(.16,1,.3,1),opacity .2s}
.gf-stk.gf-on{transform:rotate(var(--r)) scale(1);opacity:1}
.gf-stkgroup .gf-stk{font-size:.38em;transform:translateY(-50%) rotate(var(--r)) scale(0)}
.gf-stkgroup .gf-stk.gf-on{transform:translateY(-50%) rotate(var(--r)) scale(1)}
.gf-trackC{position:relative;isolation:isolate;height:calc(var(--gf-h) * 3.4);background:#090A0D}
.gf-stageC{position:sticky;top:0;height:var(--gf-h);overflow:hidden;background:#090A0D;color:#fff;perspective:1200px}
.gf-stageC-sheet{position:absolute;inset:0;perspective:1200px}
.gf-ringC{left:8%;top:40%}
.gf-nhead{position:absolute;z-index:30;left:0;right:0;top:calc(var(--gf-h) * .14);text-align:center;font-size:clamp(24px,3.5vw,58px);font-weight:600;letter-spacing:-.03em;line-height:1.08;padding:0 16px}
.gf-nhead [style]{display:inline-block;opacity:0;transform:translate3d(0,.28em,0);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
.gf-nhead.gf-on [style]{opacity:1;transform:translate3d(0,0,0);transition-delay:calc(var(--d) * 75ms)}
.gf-g3{color:#9CA3AF}
.gf-badges{display:inline-flex !important;vertical-align:.04em}
.gf-badges i{display:inline-grid;place-items:center;height:1.9em;min-width:1.9em;padding:0 .5em;border-radius:.95em;font-style:normal;font-size:.42em;font-weight:700;letter-spacing:0;border:.16em solid #090A0D;margin-left:-.35em}
.gf-b1{background:#FF5FA8;color:#141416}.gf-b2{background:#FFFFFF;color:#1D4ED8;transform:rotate(-8deg)}.gf-b3{background:#FFFFFF;color:#141416;transform:rotate(6deg)}
.gf-note{position:absolute;z-index:20;left:0;top:0;width:var(--gf-nw,260px);aspect-ratio:1/1.26;padding:calc(var(--gf-nw,260px) * .08);display:flex;flex-direction:column;justify-content:space-between;color:#141416;background:var(--nc);border-radius:10px;border:1px solid rgba(20,20,22,.16);box-shadow:0 30px 50px -20px rgba(0,0,0,.65);transform-origin:50% 100%;opacity:0}
.gf-note-body{display:flex;flex-direction:column;gap:8px;font-size:calc(var(--gf-nw,260px) * .058);line-height:1.32;font-weight:500}
.gf-note-title{font-size:calc(var(--gf-nw,260px) * .072);font-weight:700;letter-spacing:-.02em;line-height:1.15}
.gf-note figcaption{display:flex;align-items:center;gap:.65em;font-size:calc(var(--gf-nw,260px) * .045);line-height:1.25;border-top:1px solid rgba(20,20,22,.14);padding-top:10px}
.gf-note figcaption b{display:block;font-weight:600}
.gf-av{display:grid;place-items:center;width:2.5em;height:2.5em;border-radius:999px;background:#141416;color:#fff;font-family:var(--font-mono);font-weight:700;font-size:.78em;flex-shrink:0}
@media (max-width:640px){.gf-card{box-shadow:0 6px 14px -6px rgba(0,0,0,.2)}.dark .gf-card{box-shadow:0 8px 16px -6px rgba(0,0,0,.48)}.gf-note{box-shadow:0 12px 22px -10px rgba(0,0,0,.48)}}
@media (hover:hover) and (pointer:fine){.gf-pill:hover b{transform:translateX(3px)}}
@media (prefers-reduced-motion:reduce){.gf-root *{transition:none !important}}
`;
