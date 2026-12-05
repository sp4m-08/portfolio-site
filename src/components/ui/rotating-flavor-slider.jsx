"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Scroll-driven rotating product slider: one big top-down disc sits half below
// the bottom edge and a ring of curved names arcs over it. The stage sticks
// while the page scrolls, and scroll scrubs one continuous position: the vinyl
// disc turns and morphs into the next, the sleeve colour blends between slides,
// the marker dot slides round the ring, and the copy trades places.

/** Clamps into lo..hi. */
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Angle of each name on the ring, degrees clockwise from the top, centred. */
function ringAngles(n, gap = 28, maxSpan = 148) {
  if (n < 2) return n === 1 ? [0] : [];
  const step = Math.min(gap, maxSpan / (n - 1));
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);
}

/** startOffset (%) on a circle path that begins at 9 o'clock and runs clockwise. */
function pathOffset(angle) {
  return ((((angle + 90) % 360) + 360) % 360) / 3.6;
}

/** Continuous slide position (0..n-1) for a scroll progress (0-1). */
function positionAt(progress, n) {
  return clamp(progress, 0, 1) * Math.max(0, n - 1);
}

/** Linear blend between two neighbours of a list at a continuous position. */
function lerpAt(values, p) {
  if (!values.length) return 0;
  const i = clamp(Math.floor(p), 0, values.length - 1);
  const j = Math.min(i + 1, values.length - 1);
  return values[i] + (values[j] - values[i]) * (p - i);
}

/** Opacity of disc/layer i at position p: lower stays solid, next fades over it. */
function photoOpacity(i, p) {
  const base = Math.floor(p);
  return i === base ? 1 : i === base + 1 ? p - base : 0;
}

/** Scroll offset that rests on slide i. */
function scrollFor(i, n, start, end) {
  return n > 1 ? start + ((end - start) * i) / (n - 1) : start;
}

const R_TEXT = 92.8;
const R_LINE = 87;
const RING_PATH =
  "M " +
  -R_TEXT +
  " 0 A " +
  R_TEXT +
  " " +
  R_TEXT +
  " 0 1 1 " +
  R_TEXT +
  " 0 A " +
  R_TEXT +
  " " +
  R_TEXT +
  " 0 1 1 " +
  -R_TEXT +
  " 0";

const GROOVE_RADII = [
  95.5, 93.2, 91.0, 88.4, 85.8, 83.6, 81.4, 79.0, 76.2, 73.6, 71.2, 68.8, 66.4,
  64.0, 61.5, 58.6, 56.2, 53.8, 51.4, 49.0, 46.8, 44.6, 42.2,
];

const TRACK_BAND_RADII = [88.4, 76.2, 61.5, 44.6];

const CSS =
  ".rfs-track{position:relative;width:100%}" +
  ".rfs-root{position:sticky;top:0;width:100%;overflow:hidden;container-type:size;color:#fff;outline:none;user-select:none;touch-action:pan-y}" +
  ".rfs-root:focus-visible{box-shadow:inset 0 0 0 2px #fff}" +
  ".rfs-stage{position:absolute;inset:0;--u:min(1cqw,1.7cqh)}" +
  "@container (max-width:640px){.rfs-stage{--u:min(1.25cqw,1.2cqh)}.rfs-stage .rfs-wheel{top:79%}.rfs-stage .rfs-copy{top:max(80px,calc(var(--u) * 10));width:min(92%,440px)}}" +
  ".rfs-shade{position:absolute;inset:0;background:radial-gradient(circle at 50% 85%,rgba(255,255,255,0.08) 0%,rgba(0,0,0,0.28) 72%,rgba(0,0,0,0.44) 100%);pointer-events:none}" +
  ".rfs-copy{position:absolute;left:50%;top:max(76px,calc(var(--u) * 5.2));transform:translateX(-50%);width:min(90%,calc(var(--u) * 60));display:grid;text-align:center}" +
  ".rfs-txt{grid-area:1/1;will-change:opacity,transform}" +
  ".rfs-eyebrow{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-bottom:calc(var(--u) * .45);font-family:var(--font-mono,monospace);font-size:max(11px,calc(var(--u) * .76));letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.88)}" +
  ".rfs-pill{padding:2px 9px;border-radius:9999px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff}" +
  ".rfs-title{margin:0;font-size:clamp(22px,calc(var(--u) * 2.2),38px);font-weight:700;letter-spacing:-.025em;line-height:1.1;color:#fff}" +
  ".rfs-org{margin:calc(var(--u) * .35) 0 0;font-size:clamp(14px,calc(var(--u) * 1.05),18px);font-weight:500;color:rgba(255,255,255,.92)}" +
  ".rfs-desc{margin:calc(var(--u) * .5) auto 0;max-width:66ch;font-size:clamp(12px,calc(var(--u) * .9),15px);line-height:1.45;color:rgba(255,255,255,.88)}" +
  ".rfs-points{margin:calc(var(--u) * .55) auto 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:72ch}" +
  ".rfs-point{font-family:var(--font-mono,monospace);font-size:max(10px,calc(var(--u) * .72));line-height:1.25;padding:3px 9px;border-radius:9999px;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.2);color:rgba(255,255,255,.94)}" +
  ".rfs-wheel{position:absolute;left:50%;top:calc(100% + var(--u) * .5);width:0;height:0}" +
  ".rfs-ring{position:absolute;left:calc(var(--u) * -42);top:calc(var(--u) * -42);width:calc(var(--u) * 84);height:calc(var(--u) * 84);overflow:visible}" +
  ".rfs-ring text{fill:#fff;font-family:var(--font-mono,monospace);font-size:3.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}" +
  ".rfs-ring text:focus-visible{outline:none;text-decoration:underline}" +
  ".rfs-dot{transform-box:view-box;transform-origin:0 0}" +
  ".rfs-cake{position:absolute;left:calc(var(--u) * -30);top:calc(var(--u) * -30);width:calc(var(--u) * 60);height:calc(var(--u) * 60);border-radius:50%;" +
  "box-shadow:0 calc(var(--u) * -.6) calc(var(--u) * 3.5) rgba(0,0,0,.48),0 0 0 1px rgba(255,255,255,.12);will-change:transform}" +
  ".rfs-cake-layer{position:absolute;inset:0;width:100%;height:100%;max-width:none;border-radius:50%;overflow:hidden}" +
  ".rfs-cake-layer>img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}" +
  ".rfs-decor{position:absolute;top:calc(var(--u) * -4);width:calc(var(--u) * 21);height:calc(var(--u) * 21);max-width:none;object-fit:contain;pointer-events:none;will-change:opacity,transform}" +
  ".rfs-decor[data-side=l]{left:calc(var(--u) * -4)}" +
  ".rfs-decor[data-side=r]{right:calc(var(--u) * -4)}" +
  ".rfs-decor[data-flip=true]{scale:-1 1}" +
  ".rfs-nav{position:absolute;bottom:max(18px,calc(var(--u) * 2.4));width:max(44px,calc(var(--u) * 2.8));height:max(44px,calc(var(--u) * 2.8));border-radius:50%;" +
  "display:grid;place-items:center;border:1px solid rgba(255,255,255,.26);padding:0;color:#fff;background:rgba(15,23,42,.55);cursor:pointer;transition:background-color .2s,transform .15s}" +
  ".rfs-nav:hover{background:rgba(255,255,255,.24)}" +
  ".rfs-nav:active{transform:scale(.95)}" +
  ".rfs-nav:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
  ".rfs-nav[data-dir=prev]{left:max(16px,calc(var(--u) * 2.4))}" +
  ".rfs-nav[data-dir=next]{right:max(16px,calc(var(--u) * 2.4))}" +
  ".rfs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}";

function Chevron({ flip }) {
  return (
    <svg
      width="42%"
      height="42%"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M10 3 5 8l5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Tactile LP vinyl music disc with micro-grooves, specular reflection, and custom record label. */
function VinylDisc({ slide, index, uid }) {
  const accent = slide.labelColor || "#1D4ED8";
  const trackTag = slide.trackNo || String(index + 1).padStart(2, "0");
  const labelTitle = (slide.labelTitle || slide.name || "").toUpperCase();
  const labelSub = (slide.period || "33 RPM").toUpperCase();
  const sheenId = `${uid}-sheen-${index}`;
  const labelGradId = `${uid}-label-${index}`;
  const rimId = `${uid}-rim-${index}`;
  const upperArcId = `${uid}-uarc-${index}`;
  const lowerArcId = `${uid}-larc-${index}`;

  return (
    <svg
      viewBox="-100 -100 200 200"
      width="100%"
      height="100%"
      role={slide.alt || slide.title ? "img" : undefined}
      aria-label={slide.alt || `${slide.title} vinyl disc`}
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id={rimId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A1D24" />
          <stop offset="55%" stopColor="#0D0E12" />
          <stop offset="94%" stopColor="#171920" />
          <stop offset="98.5%" stopColor="#262934" />
          <stop offset="100%" stopColor="#090A0D" />
        </radialGradient>

        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="35%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0)" />
          <stop offset="68%" stopColor="rgba(255,255,255,0.05)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.18)" />
        </linearGradient>

        <radialGradient id={labelGradId} cx="42%" cy="34%" r="65%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>

        {/* Upper arc path for curved label stamping visible above viewport bottom */}
        <path id={upperArcId} d="M -27,0 A 27,27 0 1 1 27,0" fill="none" />
        <path id={lowerArcId} d="M -28,4 A 28,28 0 0 0 28,4" fill="none" />
      </defs>

      {/* Main black vinyl pressing */}
      <circle r="99" fill={`url(#${rimId})`} />

      {/* Conical vinyl light-reflection wedges */}
      <path
        d="M 0,0 L -38,-91 A 98.5,98.5 0 0 1 36,-92 Z"
        fill="rgba(255,255,255,0.085)"
      />
      <path
        d="M 0,0 L 38,91 A 98.5,98.5 0 0 1 -36,92 Z"
        fill="rgba(255,255,255,0.065)"
      />
      <path
        d="M 0,0 L -93,-34 A 98.5,98.5 0 0 1 -74,-65 Z"
        fill="rgba(255,255,255,0.045)"
      />
      <path
        d="M 0,0 L 93,34 A 98.5,98.5 0 0 1 74,65 Z"
        fill="rgba(255,255,255,0.045)"
      />
      <circle r="97.5" fill={`url(#${sheenId})`} opacity="0.55" />

      {/* Outer lead-in lip */}
      <circle
        r="98.2"
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="0.45"
      />

      {/* Pressed micro-grooves */}
      {GROOVE_RADII.map((r) => (
        <circle
          key={r}
          r={r}
          fill="none"
          stroke={
            TRACK_BAND_RADII.includes(r)
              ? "rgba(255,255,255,0.16)"
              : "rgba(255,255,255,0.065)"
          }
          strokeWidth={TRACK_BAND_RADII.includes(r) ? "0.42" : "0.22"}
        />
      ))}

      {/* Dead-wax run-out groove */}
      <circle
        r="40.5"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="0.3"
        strokeDasharray="18 6 42 5"
      />

      {/* Colored paper record label */}
      <circle r="38" fill={`url(#${labelGradId})`} />
      <circle
        r="37.4"
        fill="none"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="0.5"
      />
      <circle
        r="21"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.3"
      />

      {/* Record label typography (top arc sits above bottom viewport lip on desktop) */}
      <text
        fill="rgba(255,255,255,0.92)"
        fontSize="4.1"
        fontWeight="700"
        letterSpacing="1.35"
        fontFamily="var(--font-mono, monospace)"
        textAnchor="middle"
      >
        <textPath href={`#${upperArcId}`} startOffset="50%">
          {`SIDE ${trackTag} · ${labelTitle}`}
        </textPath>
      </text>

      <text
        x="0"
        y="-12.5"
        fill="rgba(255,255,255,0.85)"
        fontSize="3.3"
        fontWeight="600"
        letterSpacing="0.8"
        fontFamily="var(--font-mono, monospace)"
        textAnchor="middle"
      >
        {labelSub}
      </text>

      <text
        fill="rgba(255,255,255,0.85)"
        fontSize="3.3"
        fontWeight="600"
        letterSpacing="1.1"
        fontFamily="var(--font-mono, monospace)"
        textAnchor="middle"
      >
        <textPath href={`#${lowerArcId}`} startOffset="50%">
          33 1/3 RPM · HIGH FIDELITY
        </textPath>
      </text>

      {/* Center metallic collar and spindle cutout */}
      <circle
        r="7.4"
        fill="#E2E8F0"
        stroke="rgba(15,23,42,0.5)"
        strokeWidth="0.5"
      />
      <circle r="4.6" fill="#0B0C10" />
    </svg>
  );
}

export default function RotatingFlavorSlider({
  slides,
  turn = 90,
  scrollPerSlide = 0.85,
  height = "100svh",
  className,
  ariaLabel = "Experience timeline",
  ringAriaLabel = "Select experience track",
  onChange,
}) {
  const n = slides.length;
  const [active, setActive] = React.useState(0);
  const id = React.useId().replace(/:/g, "");
  const angles = React.useMemo(() => ringAngles(n), [n]);

  const track = React.useRef(null);
  const root = React.useRef(null);
  const cake = React.useRef(null);
  const dot = React.useRef(null);
  const photos = React.useRef([]);
  const texts = React.useRef([]);
  const names = React.useRef([]);
  const decors = React.useRef([]);
  const trigger = React.useRef(null);
  const reduced = React.useRef(false);
  const last = React.useRef(0);
  const changed = React.useRef(onChange);

  React.useEffect(() => {
    changed.current = onChange;
  }, [onChange]);

  React.useEffect(() => {
    if (!n || !track.current || !root.current) return;
    const mixers = slides.map((s, i) =>
      gsap.utils.interpolate(s.color, slides[Math.min(i + 1, n - 1)].color)
    );
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;

    const apply = (p) => {
      const still = reduced.current;
      const base = clamp(Math.floor(p), 0, n - 1);
      if (root.current) {
        root.current.style.backgroundColor = mixers[base](p - base);
      }
      if (cake.current) {
        cake.current.style.transform =
          "rotate(" + (still ? 0 : p * turn) + "deg)";
      }
      if (dot.current) {
        dot.current.style.transform = "rotate(" + lerpAt(angles, p) + "deg)";
      }
      for (let i = 0; i < n; i++) {
        const d = p - i;
        const near = Math.max(0, 1 - Math.abs(d));
        const ph = photos.current[i];
        if (ph) {
          const op = photoOpacity(i, p);
          ph.style.opacity = String(op);
          ph.style.visibility = op > 0.002 ? "visible" : "hidden";
        }
        const tx = texts.current[i];
        if (tx) {
          tx.style.opacity = String(Math.max(0, 1 - Math.abs(d) * 1.6));
          tx.style.transform = still
            ? "none"
            : "translateY(calc(var(--u) * " + (-d * 1.6).toFixed(3) + "))";
          tx.style.visibility = Math.abs(d) < 0.7 ? "visible" : "hidden";
        }
        const nm = names.current[i];
        if (nm) nm.style.opacity = String(0.62 + 0.38 * near);
        const [l, r] = decors.current[i] ?? [];
        const t = clamp(d, -1, 1);
        const a = Math.abs(t);
        if (l) {
          l.style.opacity = String(1 - a);
          l.style.transform = still
            ? "none"
            : "translate(calc(var(--u) * " +
              -5 * a +
              "),calc(var(--u) * " +
              -5 * a +
              ")) rotate(" +
              -28 * t +
              "deg) scale(" +
              (1 - 0.2 * a) +
              ")";
        }
        if (r) {
          r.style.opacity = String(1 - a);
          r.style.transform = still
            ? "none"
            : "translate(calc(var(--u) * " +
              5 * a +
              "),calc(var(--u) * " +
              -5 * a +
              ")) rotate(" +
              28 * t +
              "deg) scale(" +
              (1 - 0.2 * a) +
              ")";
        }
      }
      const now = Math.round(p);
      if (now !== last.current) {
        last.current = now;
        setActive(now);
        changed.current?.(now);
      }
    };

    const st = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      snap:
        reduced.current || n < 2
          ? undefined
          : {
              snapTo: 1 / (n - 1),
              duration: { min: 0.25, max: 0.7 },
              delay: 0.08,
              ease: "power2.inOut",
            },
      onUpdate: (self) => apply(positionAt(self.progress, n)),
      onRefresh: (self) => apply(positionAt(self.progress, n)),
    });
    trigger.current = st;
    apply(positionAt(st.progress, n));

    const onMq = () => {
      reduced.current = mq.matches;
      apply(positionAt(st.progress, n));
    };
    mq.addEventListener("change", onMq);
    return () => {
      mq.removeEventListener("change", onMq);
      st.kill();
      trigger.current = null;
    };
  }, [n, slides, angles, turn]);

  const go = (i) => {
    const st = trigger.current;
    if (!st) return;
    const to = clamp(i, 0, n - 1);
    window.scrollTo({
      top: scrollFor(to, n, st.start, st.end),
      behavior: reduced.current ? "auto" : "smooth",
    });
  };

  const onKey = (e) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
    else return;
    e.preventDefault();
  };

  if (!n) return null;
  const slide = slides[active] || slides[0];

  return (
    <div
      ref={track}
      className={"rfs-track" + (className ? " " + className : "")}
      style={{
        height: "calc(" + height + " * " + (1 + (n - 1) * scrollPerSlide) + ")",
      }}
    >
      <style>{CSS}</style>
      <div
        ref={root}
        className="rfs-root"
        style={{ height, backgroundColor: slides[0].color }}
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={onKey}
      >
        <div className="rfs-shade" />
        <div className="rfs-stage">
          {slides.map((s, i) => {
            const [l, r] = s.decor ?? [];
            const set = (k) => (el) => {
              (decors.current[i] ??= [])[k] = el;
            };
            return (
              <React.Fragment key={"d" + i}>
                {l && (
                  <img
                    ref={set(0)}
                    className="rfs-decor"
                    data-side="l"
                    src={l}
                    alt=""
                    width={240}
                    height={240}
                    draggable={false}
                    style={{ opacity: i ? 0 : 1 }}
                  />
                )}
                {(r || l) && (
                  <img
                    ref={set(1)}
                    className="rfs-decor"
                    data-side="r"
                    data-flip={!r}
                    src={r || l}
                    alt=""
                    width={240}
                    height={240}
                    draggable={false}
                    style={{ opacity: i ? 0 : 1 }}
                  />
                )}
              </React.Fragment>
            );
          })}

          <div className="rfs-copy">
            {slides.map((s, i) => (
              <div
                key={"t" + i}
                ref={(el) => {
                  texts.current[i] = el;
                }}
                className="rfs-txt"
                aria-hidden={i !== active}
                style={{ opacity: i ? 0 : 1 }}
              >
                <div className="rfs-eyebrow">
                  <span className="rfs-pill">
                    Track {s.trackNo || String(i + 1).padStart(2, "0")} /{" "}
                    {String(n).padStart(2, "0")}
                  </span>
                  {s.period && <span>{s.period}</span>}
                  {s.location && <span>· {s.location}</span>}
                </div>
                <h2 className="rfs-title">{s.title}</h2>
                {s.company && <p className="rfs-org">{s.company}</p>}
                {s.description && <p className="rfs-desc">{s.description}</p>}
                {Array.isArray(s.points) && s.points.length > 0 && (
                  <ul className="rfs-points">
                    {s.points.map((pt, pIdx) => (
                      <li key={pIdx} className="rfs-point">
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="rfs-wheel">
            <div ref={cake} className="rfs-cake">
              {slides.map((s, i) => (
                <div
                  key={"c" + i}
                  ref={(el) => {
                    photos.current[i] = el;
                  }}
                  className="rfs-cake-layer"
                  style={{ opacity: i ? 0 : 1 }}
                >
                  {s.image ? (
                    <img
                      src={s.image}
                      alt={i === active ? s.alt ?? s.title : ""}
                      width={440}
                      height={440}
                      draggable={false}
                    />
                  ) : (
                    <VinylDisc slide={s} index={i} uid={id} />
                  )}
                </div>
              ))}
            </div>

            <svg
              className="rfs-ring"
              viewBox="-100 -100 200 200"
              role="group"
              aria-label={ringAriaLabel}
            >
              <defs>
                <path id={id + "p"} d={RING_PATH} />
              </defs>
              <circle
                r={R_LINE}
                fill="none"
                stroke="rgba(255,255,255,.32)"
                strokeWidth=".35"
              />
              <g
                ref={dot}
                className="rfs-dot"
                style={{ transform: "rotate(" + (angles[0] ?? 0) + "deg)" }}
              >
                <circle cy={-R_LINE} r="1.45" fill="#fff" />
              </g>
              {slides.map((s, i) => (
                <text
                  key={"n" + i}
                  ref={(el) => {
                    names.current[i] = el;
                  }}
                  textAnchor="middle"
                  role="button"
                  tabIndex={0}
                  aria-label={"Show " + s.name}
                  aria-pressed={i === active}
                  onClick={() => go(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      go(i);
                    }
                  }}
                >
                  <textPath
                    href={"#" + id + "p"}
                    startOffset={pathOffset(angles[i]) + "%"}
                  >
                    {s.name}
                  </textPath>
                </text>
              ))}
            </svg>
          </div>

          <button
            type="button"
            className="rfs-nav"
            data-dir="prev"
            aria-label="Previous experience track"
            onClick={() => go(active - 1)}
          >
            <Chevron />
          </button>
          <button
            type="button"
            className="rfs-nav"
            data-dir="next"
            aria-label="Next experience track"
            onClick={() => go(active + 1)}
          >
            <Chevron flip />
          </button>
          <span className="rfs-sr" aria-live="polite">
            {active + 1 + " of " + n + ": " + slide.title}
          </span>
        </div>
      </div>
    </div>
  );
}
