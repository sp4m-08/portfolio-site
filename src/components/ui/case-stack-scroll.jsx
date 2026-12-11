"use client";

/**
 * Case Stack Scroll: displays records, patents, awards, or case studies as an
 * interactive 3D-perspective stack of mini-pages. The nearest card faces the
 * viewer while the cards behind show their top strips. Scroll, drag, swipe,
 * stepper buttons, or arrow keys roll the stack; hovering/focusing a card lifts
 * it out smoothly to face you.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { attachSectionCurtain } from "../../lib/section-curtain";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  FileText,
  Radio,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const FACE_W = 1280;
const FACE_H = 800;
const FALL = 1.6;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function slotOf(k, roll, n) {
  return ((((k - roll + FALL) % n) + n) % n) - FALL;
}

function cardPose(k, roll, hover, lift, n) {
  const s = slotOf(k, roll, n);
  let y;
  let z;
  let rot;
  if (s >= 0) {
    y = -s * 0.118 - s * s * 0.002;
    z = -s * 0.145;
    rot = Math.min(s, 1) * 12;
  } else {
    y = -s * 0.75;
    z = -s * 0.04;
    rot = 0;
  }
  if (hover >= 0 && lift > 0) {
    if (k === hover) {
      rot *= 1 - lift;
      y -= lift * 0.1;
      z += lift * 0.08;
    } else if (s < slotOf(hover, roll, n)) {
      y += lift * 0.62;
    } else {
      y -= lift * 0.05;
    }
  }
  const back = Math.min(13, n - FALL);
  const opacity =
    s < -1
      ? Math.max(0, (s + FALL) / 0.6)
      : s > back - 1.5
      ? Math.max(0, (back - s) / 1.5)
      : 1;
  return { y, z, rot, opacity, slot: s };
}

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const FACE_ICON_MAP = {
  terminal: FileText,
  foundry: Cpu,
  poster: Award,
  serif: Sparkles,
  mesh: Server,
  audio: Radio,
  clinic: ShieldCheck,
  sponsor: Terminal,
};

function CardFaceNav({ brand, tags, pill, dark }) {
  return (
    <div className={"cs-nav" + (dark ? " cs-nav-dark" : "")}>
      <span className="cs-nav-logo">{brand}</span>
      <span className="cs-nav-links">
        {tags.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </span>
      {pill && <span className="cs-nav-cta">{pill}</span>}
    </div>
  );
}

/**
 * Renders a high-resolution 1280x800 editorial plate styled after each variant
 * (`terminal`, `foundry`, `poster`, `serif`, `mesh`, `audio`, `clinic`, `sponsor`),
 * tailored to real patent, award, or credential card metadata.
 */
function CredentialFace({ card }) {
  if (card.renderFace) return card.renderFace(card);

  const kind = card.face || "terminal";
  const Icon = FACE_ICON_MAP[kind] || CheckCircle2;
  const highlights = card.highlights || [];
  const metaTags = card.tags || [];

  switch (kind) {
    case "terminal":
      return (
        <div className="cs-face cs-f-terminal">
          <CardFaceNav
            brand={card.brand || "INDIAN PATENT"}
            tags={metaTags.length ? metaTags : [card.badge || "IP", card.date || "2026"]}
            pill={card.statusTag || "Filed"}
            dark
          />
          <div className="cs-f-terminal-in">
            <div className="cs-f-terminal-eye">
              <div className="cs-f-terminal-seal">
                <Icon size={108} strokeWidth={1.6} aria-hidden="true" />
                <span>{card.identifier || card.badge}</span>
              </div>
            </div>
            <div className="cs-f-terminal-copy">
              <b>{card.headline || card.title}</b>
              <p>{card.description}</p>
              <ul>
                {highlights.slice(0, 3).map((item, idx) => (
                  <li key={item}>
                    <i>{String(idx + 1).padStart(2, "0")}</i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case "mesh":
      return (
        <div className="cs-face cs-f-mesh">
          <CardFaceNav
            brand={
              <span>
                {card.brand || "DUAL-ESP"}
                <i>.</i>IP
              </span>
            }
            tags={metaTags.length ? metaTags : ["Hardware", "Autonomous", card.date || "2026"]}
            pill={card.statusTag || "Co-Inventor"}
            dark
          />
          <div className="cs-f-mesh-grid" />
          <div className="cs-f-mesh-badge">
            <Icon size={22} aria-hidden="true" />
            <span>{card.identifier}</span>
          </div>
          <b className="cs-f-mesh-h">
            {card.headline || card.title}
            <span className="cs-caret" />
          </b>
          <p className="cs-f-mesh-sub">{card.description}</p>
          <div className="cs-f-mesh-chips">
            {highlights.slice(0, 4).map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        </div>
      );

    case "poster":
      return (
        <div className="cs-face cs-f-poster">
          <CardFaceNav
            brand={card.brand || "HACKATHON WIN"}
            tags={metaTags.length ? metaTags : ["VIT Vellore", card.date || "2026"]}
            pill={card.badge || "1ST PRIZE"}
          />
          <div className="cs-f-poster-band">
            <b>
              <span className="cs-dot" />
              {card.headline || card.title}
            </b>
          </div>
          <div className="cs-f-poster-foot">
            <p className="cs-f-poster-sub">{card.description}</p>
            <span className="cs-f-poster-pill">{card.identifier}</span>
          </div>
        </div>
      );

    case "serif":
      return (
        <div className="cs-face cs-f-serif">
          <CardFaceNav
            brand={card.brand || "IEEE COMSOC & PCS"}
            tags={metaTags.length ? metaTags : ["Track Winner", card.date || "2025"]}
            pill={card.badge || "1ST PLACE"}
          />
          <b className="cs-f-serif-h">
            {card.headlinePrefix || "1st Place "}
            <em>{card.headlineAccent || card.title}</em>
          </b>
          <div className="cs-f-serif-panel">
            <div className="cs-f-serif-meta">
              <Icon size={38} strokeWidth={1.7} aria-hidden="true" />
              <span>{card.identifier}</span>
            </div>
            <p>{card.description}</p>
            <div className="cs-f-serif-tags">
              {highlights.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
          </div>
        </div>
      );

    case "foundry":
      return (
        <div className="cs-face cs-f-foundry">
          <div className="cs-f-foundry-top">
            <span className="cs-f-foundry-logo">
              <i />
              <i />
              {card.badge || "IBM"}
            </span>
            <span className="cs-f-foundry-name">
              {card.issuer || "Verified"}
              <br />
              {card.date || "Credential"}
            </span>
            <b>{card.headline || card.title}</b>
          </div>
          <div className="cs-f-foundry-body">
            <p>{card.description}</p>
            <div className="cs-f-foundry-grid">
              {highlights.map((h) => (
                <div key={h} className="cs-f-foundry-cell">
                  <Icon size={24} aria-hidden="true" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "audio":
      return (
        <div className="cs-face cs-f-audio">
          <CardFaceNav
            brand={<span className="cs-f-audio-logo">● {card.issuer || "IBM"}</span>}
            tags={metaTags.length ? metaTags : ["LLM Systems", "WatsonX"]}
            pill="Certified"
            dark
          />
          <b className="cs-f-audio-h">{card.headline || card.title}</b>
          <p className="cs-f-audio-sub">{card.description}</p>
          <div className="cs-f-audio-card">
            <Icon size={34} aria-hidden="true" />
            <span>
              {card.identifier || card.category}
              <br />
              {highlights[0] || "Verified Training"}
            </span>
          </div>
        </div>
      );

    case "clinic":
      return (
        <div className="cs-face cs-f-clinic">
          <CardFaceNav
            brand={<span className="cs-ring" />}
            tags={metaTags.length ? metaTags : [card.issuer || "Internshala", "Embedded IoT"]}
            pill="Credential"
          />
          <b className="cs-f-clinic-h">{card.headline || card.title}</b>
          <div className="cs-f-clinic-row">
            <p>{card.description}</p>
            <div className="cs-f-clinic-card">
              <div className="cs-f-clinic-card-top">
                <Icon size={30} aria-hidden="true" />
                <span>{card.badge || "IOT"}</span>
              </div>
              <ul>
                {highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );

    case "divider":
      return (
        <div
          className="cs-face cs-f-divider"
          style={{
            "--cs-div-bg": card.dividerBg || "#1E293B",
            "--cs-div-tab": card.dividerAccent || "#1D4ED8",
          }}
        >
          <div className="cs-f-divider-top">
            <span className="cs-f-divider-tab">{card.badge || "SECTION"}</span>
            <span className="cs-f-divider-title">{card.title}</span>
            <span className="cs-f-divider-count">{card.identifier}</span>
          </div>
          <div className="cs-f-divider-body">
            <span className="cs-f-divider-kicker">
              {card.category} · FOLDER DIVIDER
            </span>
            <b>{card.headline || card.title}</b>
            <p>{card.description}</p>
            {highlights.length > 0 && (
              <div className="cs-f-divider-items">
                {highlights.map((item, idx) => (
                  <span key={item}>
                    <i>{String(idx + 1).padStart(2, "0")}</i>
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      );

    case "sponsor":
    default:
      return (
        <div className="cs-face cs-f-sponsor">
          <CardFaceNav
            brand={<span className="cs-f-sponsor-logo">▦ {card.issuer || "Udemy"}</span>}
            tags={metaTags.length ? metaTags : ["Systems", "Low-Level C"]}
            pill="Completed"
          />
          <div className="cs-f-sponsor-row">
            <div>
              <span className="cs-f-sponsor-badge">{card.identifier || card.category}</span>
              <b>{card.headline || card.title}</b>
              <p className="cs-f-sponsor-desc">{card.description}</p>
            </div>
            <div className="cs-f-sponsor-panel">
              <Icon size={48} strokeWidth={1.6} aria-hidden="true" />
              <div className="cs-f-sponsor-list">
                {highlights.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
  }
}

export default function CaseStackScroll({
  cards = [],
  groups = [],
  tagline = ["Filed by proof.", "Built for production."],
  ctaLabel = "Inspect record",
  countLabel = "credentials",
  cursorLabel = "Open record",
  onSelect,
  height = "100svh",
  scrollSync = true,
  scrollPerCard = 0.28,
  className = "",
}) {
  const trackRef = useRef(null);
  const rootRef = useRef(null);
  const cardRefs = useRef([]);
  const cursorRef = useRef(null);
  const triggerRef = useRef(null);
  const onSelectRef = useRef(onSelect);
  const isVisibleRef = useRef(true);
  const reducedMotionRef = useRef(false);
  const wakeRef = useRef(null);

  const state = useRef({
    roll: 0,
    target: 0,
    hover: -1,
    lifts: [],
    ch: 300,
    cw: 480,
    front: 0,
    lastRollRendered: -999,
    lastHoverRendered: -999,
  });

  const [front, setFront] = useState(0);
  const [hover, setHover] = useState(-1);
  const n = cards.length;

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !n) return;
    const st = state.current;
    st.lifts = cards.map((_, i) => st.lifts[i] ?? 0);

    const size = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      const narrow = w < 720;
      st.cw = Math.min(
        narrow ? w * 0.86 : w * 0.46,
        (h * 0.5 * FACE_W) / FACE_H
      );
      st.ch = (st.cw * FACE_H) / FACE_W;
      root.style.setProperty("--cs-cw", st.cw + "px");
      root.style.setProperty("--cs-ch", st.ch + "px");
      root.style.setProperty("--cs-k", String(st.cw / FACE_W));
    };

    const place = () => {
      const hoverLift = st.hover >= 0 ? st.lifts[st.hover] : 0;
      for (let k = 0; k < n; k++) {
        const el = cardRefs.current[k];
        if (!el) continue;
        const p = cardPose(k, st.roll, st.hover, hoverLift, n);
        if (p.opacity <= 0.002) {
          if (el.__csVis === "hidden") continue;
          el.__csVis = "hidden";
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }
        el.style.transform =
          "translate3d(-50%," +
          (p.y * st.ch).toFixed(2) +
          "px," +
          (p.z * st.ch).toFixed(2) +
          "px) rotateX(" +
          (-p.rot).toFixed(2) +
          "deg)";
        el.style.opacity = p.opacity.toFixed(3);
        el.style.zIndex = String(Math.round(1000 - p.slot * 10));
        if (el.__csVis !== "visible") {
          el.__csVis = "visible";
          el.style.visibility = "visible";
        }
        el.style.setProperty(
          "--cs-shade",
          Math.min(0.24, Math.max(0, (p.slot - 2.5) * 0.025)).toFixed(3)
        );
      }
    };

    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)")?.matches;
    const mq =
      typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    reducedMotionRef.current = Boolean(mq?.matches);

    let isTicking = false;

    const stopTicker = () => {
      if (!isTicking) return;
      isTicking = false;
      gsap.ticker.remove(tick);
    };

    const startTicker = () => {
      if (isTicking || !isVisibleRef.current || document.hidden) return;
      isTicking = true;
      gsap.ticker.add(tick);
    };

    const tick = () => {
      if (!isVisibleRef.current || document.hidden) {
        stopTicker();
        return;
      }

      const reduced = reducedMotionRef.current;
      const ease = reduced ? 1 : isCoarsePointer ? 0.36 : 0.14;
      const prevRoll = st.roll;
      st.roll += (st.target - st.roll) * ease;
      if (Math.abs(st.target - st.roll) < 0.0004) st.roll = st.target;

      let liftsMoving = false;
      for (let k = 0; k < n; k++) {
        const goal = k === st.hover ? 1 : 0;
        const next =
          st.lifts[k] + (goal - st.lifts[k]) * (reduced ? 1 : 0.14);
        const settled = Math.abs(goal - next) < 0.001 ? goal : next;
        if (settled !== st.lifts[k]) liftsMoving = true;
        st.lifts[k] = settled;
      }

      const f = ((Math.round(st.roll) % n) + n) % n;
      if (f !== st.front) {
        st.front = f;
        setFront(f);
      }

      if (
        prevRoll !== st.roll ||
        liftsMoving ||
        st.lastRollRendered !== st.roll ||
        st.lastHoverRendered !== st.hover
      ) {
        st.lastRollRendered = st.roll;
        st.lastHoverRendered = st.hover;
        place();
      }

      if (
        Math.abs(st.target - st.roll) < 0.0004 &&
        !liftsMoving &&
        st.lastRollRendered === st.roll &&
        st.lastHoverRendered === st.hover
      ) {
        stopTicker();
      }
    };

    wakeRef.current = startTicker;

    const onMq = () => {
      reducedMotionRef.current = Boolean(mq?.matches);
      startTicker();
    };
    mq?.addEventListener("change", onMq);

    const observeTarget = trackRef.current || root;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((e) => e.isIntersecting);
              isVisibleRef.current = visible;
              if (visible) {
                startTicker();
              } else {
                stopTicker();
              }
            },
            { rootMargin: "160px" }
          )
        : null;
    if (io && observeTarget) io.observe(observeTarget);

    const onVisibility = () => {
      if (document.hidden) {
        stopTicker();
      } else {
        startTicker();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    size();
    place();
    const ro = new ResizeObserver(() => {
      size();
      place();
    });
    ro.observe(root);
    startTicker();

    return () => {
      wakeRef.current = null;
      mq?.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
      ro.disconnect();
      stopTicker();
    };
  }, [n, cards]);

  // Bind seamless vertical ScrollTrigger scrub when scrollSync is active
  useEffect(() => {
    if (!scrollSync || !n || !trackRef.current) return;
    const stData = state.current;
    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        stData.target = clamp(self.progress, 0, 1) * Math.max(0, n - 1);
        wakeRef.current?.();
      },
      onRefresh: (self) => {
        stData.target = clamp(self.progress, 0, 1) * Math.max(0, n - 1);
        wakeRef.current?.();
      },
    });
    triggerRef.current = st;
    stData.target = clamp(st.progress, 0, 1) * Math.max(0, n - 1);
    wakeRef.current?.();
    const detachCurtain = attachSectionCurtain({
      triggerEl: trackRef.current,
      targetEl: rootRef.current,
      reducedMotion: reducedMotionRef.current,
      entry: { start: "top bottom", end: "top 68%", insetPct: 1.4, radiusPx: 22, minScale: 0.985, topRoundOnly: true },
      exit: { start: "bottom bottom", end: "bottom top", shiftVh: 12, minScale: 0.95, minOpacity: 0.44, insetPct: 3.2, radiusPx: 24 },
    });
    return () => {
      detachCurtain();
      st.kill();
      triggerRef.current = null;
    };
  }, [n, scrollSync]);

  // Drag / swipe and horizontal trackpad wheel support (never traps vertical page scroll)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !n) return;
    const st = state.current;
    let snapTimer = 0;

    const onWheel = (e) => {
      // Only handle horizontal swipe gestures directly so vertical page scroll stays 100% untrapped
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2) {
        return;
      }
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaX * 32 : e.deltaX;
      const next = st.target + px / 420;
      st.target = scrollSync ? clamp(next, 0, n - 1) : next;
      wakeRef.current?.();
      clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        const rounded = Math.round(st.target);
        st.target = rounded;
        wakeRef.current?.();
        if (scrollSync && triggerRef.current) {
          const trig = triggerRef.current;
          const top =
            n > 1
              ? trig.start + ((trig.end - trig.start) * rounded) / (n - 1)
              : trig.start;
          window.scrollTo({
            top,
            behavior: reducedMotionRef.current ? "auto" : "smooth",
          });
        }
      }, 160);
    };

    let drag = null;
    const onDown = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("button, a")) return;
      drag = { id: e.pointerId, y: e.clientY, t: st.target, moved: false };
    };
    const onMove = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const d = drag.y - e.clientY;
      if (!drag.moved && Math.abs(d) > 6) {
        drag.moved = true;
        root.setPointerCapture(e.pointerId);
      }
      if (drag.moved) {
        const next = drag.t + d / (st.ch * 0.42);
        st.target = scrollSync ? clamp(next, 0, n - 1) : next;
        wakeRef.current?.();
      }
    };
    const onUp = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (drag.moved) {
        const rounded = scrollSync
          ? clamp(Math.round(st.target), 0, n - 1)
          : Math.round(st.target);
        st.target = rounded;
        wakeRef.current?.();
        if (scrollSync && triggerRef.current) {
          const trig = triggerRef.current;
          const top =
            n > 1
              ? trig.start + ((trig.end - trig.start) * rounded) / (n - 1)
              : trig.start;
          window.scrollTo({
            top,
            behavior: reducedMotionRef.current ? "auto" : "smooth",
          });
        }
        root.addEventListener("click", (c) => c.stopPropagation(), {
          capture: true,
          once: true,
        });
      }
      drag = null;
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      clearTimeout(snapTimer);
    };
  }, [n, scrollSync]);

  // Trailing cursor pill while a card is lifted
  useEffect(() => {
    const root = rootRef.current;
    const cur = cursorRef.current;
    if (!root || !cur) return;
    const x = gsap.quickTo(cur, "x", {
      duration: reducedMotionRef.current ? 0 : 0.35,
      ease: "power3.out",
    });
    const y = gsap.quickTo(cur, "y", {
      duration: reducedMotionRef.current ? 0 : 0.35,
      ease: "power3.out",
    });

    let rootRect = null;
    let rectDirty = true;
    const markDirty = () => {
      rectDirty = true;
    };
    const ro = new ResizeObserver(markDirty);
    ro.observe(root);
    window.addEventListener("scroll", markDirty, { passive: true });
    window.addEventListener("resize", markDirty, { passive: true });

    const onMove = (e) => {
      if (e.pointerType !== "mouse" || state.current.hover < 0) return;
      if (rectDirty || !rootRect) {
        rootRect = root.getBoundingClientRect();
        rectDirty = false;
      }
      x(e.clientX - rootRect.left);
      y(e.clientY - rootRect.top);
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", markDirty);
      window.removeEventListener("resize", markDirty);
      root.removeEventListener("pointermove", onMove);
    };
  }, []);

  const setLift = (k) => {
    state.current.hover = k;
    setHover(k);
    wakeRef.current?.();
  };

  const jumpToIndex = (index) => {
    const clampedIdx = clamp(index, 0, Math.max(0, n - 1));
    state.current.target = clampedIdx;
    wakeRef.current?.();
    if (scrollSync && triggerRef.current && n > 1) {
      const trig = triggerRef.current;
      const top = trig.start + ((trig.end - trig.start) * clampedIdx) / (n - 1);
      window.scrollTo({
        top,
        behavior: reducedMotionRef.current ? "auto" : "smooth",
      });
    }
  };

  const go = (delta) => {
    const base = Math.round(state.current.target);
    if (scrollSync) {
      jumpToIndex(base + delta);
    } else {
      state.current.target = base + delta;
      wakeRef.current?.();
    }
  };

  if (!n) return null;
  const shown = hover >= 0 ? hover : front;
  const card = cards[shown] || cards[0];
  const recordCount = cards.filter((c) => c.face !== "divider").length || n;
  const activeGroupId = card.groupId;

  const innerContent = (
    <div
      ref={rootRef}
      className={
        "cs-root" +
        (hover >= 0 ? " cs-lifting" : "") +
        (scrollSync ? " cs-sticky" : "") +
        (className ? " " + className : "")
      }
      style={{ "--cs-h": height }}
      tabIndex={0}
      aria-label="Patents, achievements, and credentials stack"
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "PageDown") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault();
          go(-1);
        }
      }}
    >
      <style>{CSS}</style>

      {groups.length > 0 && (
        <div
          className="cs-group-tabs"
          role="tablist"
          aria-label="Segregate by folder section"
        >
          {groups.map((grp) => {
            const isActive = activeGroupId === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={"cs-group-tab" + (isActive ? " cs-group-tab-on" : "")}
                onClick={() => jumpToIndex(grp.startIndex)}
              >
                <span className="cs-group-code">{grp.code}</span>
                <span>{grp.label}</span>
                <span className="cs-group-cnt">{grp.count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="cs-stage">
        {cards.map((c, k) => (
          <button
            key={c.id || c.title + k}
            ref={(el) => {
              cardRefs.current[k] = el;
            }}
            type="button"
            className={
              "cs-card" +
              (k === hover ? " cs-on" : "") +
              (c.face === "divider" ? " cs-card-divider" : "")
            }
            aria-label={`${c.title}, ${c.category}`}
            tabIndex={k === front ? 0 : -1}
            onPointerEnter={(e) => e.pointerType === "mouse" && setLift(k)}
            onPointerLeave={(e) =>
              e.pointerType === "mouse" &&
              state.current.hover === k &&
              setLift(-1)
            }
            onFocus={() => setLift(k)}
            onBlur={() => setLift(-1)}
            onClick={() => {
              if (hover !== k && "ontouchstart" in window) {
                setLift(k);
                return;
              }
              if (c.face === "divider") {
                jumpToIndex(Math.min(n - 1, k + 1));
                return;
              }
              if (onSelectRef.current) {
                onSelectRef.current(c, k);
              } else if (k !== front) {
                jumpToIndex(k);
              } else if (c.href) {
                window.location.href = c.href;
              }
            }}
          >
            <span className="cs-card-in">
              {c.image ? (
                <img src={c.image} alt="" draggable={false} />
              ) : (
                <CredentialFace card={c} />
              )}
            </span>
          </button>
        ))}
      </div>

      <div className="cs-label cs-left" aria-live="polite">
        <span className="cs-mono">
          {hover >= 0
            ? card.category
            : `${shown + 1} / ${n}${card.date ? " · " + card.date : ""}`}
        </span>
        <span className="cs-big">{card.title}</span>
      </div>

      <div className="cs-label cs-right">
        <span className="cs-mono">
          {card.groupLabel || "Patents & Credentials"}
        </span>
        <span className="cs-big">
          {recordCount} {countLabel}
        </span>
      </div>

      <div className="cs-mono cs-tag">
        {tagline[0]}
        <br />
        {tagline[1]}
      </div>

      <div className="cs-actions">
        <div className="cs-steppers" role="group" aria-label="Step through cards">
          <button
            type="button"
            className="cs-step-btn"
            aria-label="Previous credential card"
            disabled={scrollSync && shown <= 0}
            onClick={() => go(-1)}
          >
            <ChevronUp size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="cs-step-btn"
            aria-label="Next credential card"
            disabled={scrollSync && shown >= n - 1}
            onClick={() => go(1)}
          >
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="cs-mono cs-cta"
          onClick={() => {
            if (card.face === "divider") {
              jumpToIndex(Math.min(n - 1, shown + 1));
            } else {
              onSelectRef.current?.(card, shown);
            }
          }}
        >
          <span aria-hidden="true">↳</span>{" "}
          {card.face === "divider" ? "Open folder" : ctaLabel}
        </button>
      </div>

      <div ref={cursorRef} className="cs-cursor" aria-hidden="true">
        <span>
          {cursorLabel}
          <svg viewBox="0 0 12 12" width="12" height="12">
            <path d="M2 1l9 5-4 1-2 4z" fill="currentColor" />
          </svg>
        </span>
      </div>
    </div>
  );

  if (!scrollSync) return innerContent;

  return (
    <div
      ref={trackRef}
      className="cs-track"
      style={{
        height: `calc(${height} * ${1 + Math.max(0, n - 1) * scrollPerCard})`,
      }}
    >
      {innerContent}
    </div>
  );
}

const CSS = `
.cs-track{position:relative;isolation:isolate;width:100%}
@media (min-width: 641px){.cs-track{box-shadow:0 -24px 60px -18px rgba(0,0,0,.28)}}
.cs-root{position:relative;height:var(--cs-h);min-height:520px;width:100%;overflow:hidden;background:var(--color-background,#FAFAFA);color:var(--color-foreground,#141416);font-family:var(--font-sans,"Schibsted Grotesk",ui-sans-serif,system-ui,sans-serif);container:cs/inline-size;user-select:none;-webkit-user-select:none;outline:none}
.cs-root.cs-sticky{position:sticky;top:0}
.cs-root img{max-width:none}
.cs-stage{position:absolute;inset:0;top:98px;perspective:1100px;perspective-origin:50% 0%;touch-action:pan-y}
.cs-group-tabs{position:absolute;top:76px;left:50%;transform:translateX(-50%);z-index:25;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 32px)}
.cs-group-tab{min-height:44px;display:inline-flex;align-items:center;gap:8px;padding:0 14px;border-radius:9999px;border:1px solid var(--color-border,rgba(0,0,0,.12));background:var(--color-surface,#F2F1EE);color:var(--color-foreground,#141416);font-family:var(--font-mono,"Fragment Mono",monospace);font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;transition:background-color .2s,color .2s,border-color .2s}
.cs-group-tab:hover{background:color-mix(in srgb,var(--color-foreground) 8%,var(--color-surface))}
.cs-group-tab-on{background:var(--color-accent,#1D4ED8);border-color:var(--color-accent,#1D4ED8);color:var(--color-accent-contrast,#fff)}
.cs-group-tab-on:hover{background:var(--color-accent,#1D4ED8)}
.cs-group-code,.cs-group-cnt{opacity:.78;font-size:10px}
.cs-card{position:absolute;left:50%;top:88%;width:var(--cs-cw);height:var(--cs-ch);margin-top:calc(var(--cs-ch) / -2);padding:0;border:1px solid color-mix(in srgb,var(--color-foreground,#141416) 14%,transparent);border-radius:10px;background:#111;cursor:pointer;transform-origin:50% 50%;backface-visibility:hidden;will-change:transform;contain:layout style paint;outline:none;overflow:hidden;box-shadow:0 -1px 0 rgb(0 0 0 / .08),0 18px 42px -20px rgb(0 0 0 / .42)}
.cs-card::after{content:"";position:absolute;inset:0;background:#000;opacity:var(--cs-shade,0);pointer-events:none}
.cs-card:focus-visible{outline:2px solid var(--color-accent,#1D4ED8);outline-offset:4px}
.cs-card-in{position:absolute;inset:0;overflow:hidden;display:block}
.cs-card-in img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.cs-root.cs-lifting .cs-card.cs-on{cursor:none}
.cs-label{position:absolute;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:.35rem;pointer-events:none;z-index:20;max-width:22vw}
.cs-left{left:clamp(16px,2.4cqw,36px)}
.cs-right{right:clamp(16px,2.4cqw,36px);text-align:right;align-items:flex-end}
.cs-big{font-size:clamp(15px,1.35cqw,22px);font-weight:600;letter-spacing:-.015em;line-height:1.15;color:var(--color-foreground)}
.cs-mono{font-family:var(--font-mono,"Fragment Mono",ui-monospace,monospace);font-size:clamp(11px,.74cqw,12px);letter-spacing:.05em;text-transform:uppercase;line-height:1.45;color:var(--color-muted)}
.cs-tag{position:absolute;left:clamp(16px,2.4cqw,36px);bottom:clamp(18px,2.6cqw,32px);z-index:20;pointer-events:none}
.cs-actions{position:absolute;right:clamp(16px,2.4cqw,36px);bottom:clamp(16px,2.4cqw,30px);z-index:20;display:flex;align-items:center;gap:8px}
.cs-steppers{display:inline-flex;align-items:center;gap:6px}
.cs-step-btn{width:44px;height:44px;border-radius:8px;border:1px solid var(--color-border,rgba(0,0,0,.12));background:var(--color-surface,#F2F1EE);color:var(--color-foreground,#141416);display:grid;place-items:center;cursor:pointer;transition:background-color .2s,opacity .2s}
.cs-step-btn:hover:not(:disabled){background:color-mix(in srgb,var(--color-foreground) 10%,var(--color-surface))}
.cs-step-btn:disabled{opacity:.38;cursor:not-allowed}
.cs-cta{min-height:44px;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--color-border,rgba(0,0,0,.12));color:var(--color-foreground);padding:0 14px;background:var(--color-surface,#F2F1EE);border-radius:8px;cursor:pointer;transition:background-color .2s}
.cs-cta:hover{background:color-mix(in srgb,var(--color-foreground) 10%,var(--color-surface))}
.cs-cursor{position:absolute;left:0;top:0;z-index:30;pointer-events:none;width:0;height:0}
.cs-cursor span{position:absolute;left:-40px;top:-40px;width:80px;height:80px;border-radius:50%;background:var(--color-accent,#1D4ED8);color:var(--color-accent-contrast,#fff);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-family:var(--font-mono,"Fragment Mono",ui-monospace,monospace);font-size:10px;letter-spacing:.06em;text-transform:uppercase;text-align:center;line-height:1.2;padding:0 12px;transform:scale(0);transition:transform .35s cubic-bezier(.2,.8,.2,1);box-shadow:0 10px 30px -10px rgb(29 78 216 / .65)}
.cs-root.cs-lifting .cs-cursor span{transform:scale(1)}
@media (hover: none){.cs-cursor{display:none}}

/* Scaled 1280x800 mini-page card faces */
.cs-face{position:absolute;left:0;top:0;width:1280px;height:800px;transform:scale(var(--cs-k,.4));transform-origin:0 0;overflow:hidden;text-align:left;font-family:var(--font-sans,"Schibsted Grotesk",ui-sans-serif,system-ui,sans-serif);color:#0d0d0d;background:#fff}
.cs-face b{font-weight:600}
.cs-nav{position:absolute;left:0;right:0;top:0;height:66px;display:flex;align-items:center;gap:40px;padding:0 40px;font-size:17px;border-bottom:1px solid rgb(0 0 0 / .08);background:inherit;z-index:2}
.cs-nav-dark{color:#f2f2f2;border-color:rgb(255 255 255 / .12)}
.cs-nav-logo{font-weight:700;font-size:21px;letter-spacing:-.02em;display:flex;align-items:center}
.cs-nav-links{display:flex;gap:28px;margin:0 auto;opacity:.8}
.cs-nav-cta{padding:10px 18px;border-radius:6px;background:#1D4ED8;color:#fff;font-size:15px;font-weight:600}
.cs-nav-dark .cs-nav-cta{background:#fff;color:#0d0d0d}

.cs-f-terminal{background:#B91C1C;padding:18px}
.cs-f-terminal .cs-nav{position:relative;background:#0d0d0d;font-family:var(--font-mono,monospace);font-size:14px;text-transform:uppercase;letter-spacing:.06em}
.cs-f-terminal-in{position:absolute;left:18px;right:18px;top:84px;bottom:18px;display:grid;grid-template-columns:.85fr 1.15fr;background:#B91C1C}
.cs-f-terminal-eye{display:flex;align-items:center;justify-content:center;background:#DC2626;color:#0d0d0d;padding:40px}
.cs-f-terminal-seal{display:flex;flex-direction:column;align-items:center;gap:24px;text-align:center}
.cs-f-terminal-seal span{font-family:var(--font-mono,monospace);font-size:22px;font-weight:700;letter-spacing:.06em;background:#0d0d0d;color:#fff;padding:10px 18px;border-radius:6px}
.cs-f-terminal-copy{background:#0d0d0d;color:#f3f3f3;padding:48px 46px;font-family:var(--font-mono,monospace);display:flex;flex-direction:column}
.cs-f-terminal-copy b{display:block;font-size:48px;line-height:1.05;font-weight:700;letter-spacing:-.01em}
.cs-f-terminal-copy p{font-size:18px;line-height:1.5;color:#D4D4D8;margin:24px 0 28px;max-width:520px;font-family:var(--font-sans,sans-serif)}
.cs-f-terminal-copy ul{list-style:none;margin:auto 0 0;padding:0;font-size:16px;text-transform:uppercase;letter-spacing:.04em}
.cs-f-terminal-copy li{border-top:1px solid rgb(255 255 255 / .18);padding:14px 0;display:flex;gap:24px;align-items:center}
.cs-f-terminal-copy i{font-style:normal;color:#F87171;font-weight:700}

.cs-f-mesh{background:#091512;color:#ECFDF5}
.cs-f-mesh .cs-nav i{color:#34D399;font-style:normal}
.cs-f-mesh .cs-nav-cta{background:#10B981;color:#052E16}
.cs-f-mesh-grid{position:absolute;inset:66px 0 0;background:linear-gradient(rgb(52 211 153 / .08) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,rgb(52 211 153 / .08) 1px,transparent 1px) 0 0/48px 48px}
.cs-f-mesh-badge{position:absolute;left:48px;top:128px;display:inline-flex;align-items:center;gap:12px;padding:10px 18px;border-radius:9999px;background:rgba(16,185,129,.14);border:1px solid rgba(52,211,153,.4);color:#6EE7B7;font-family:var(--font-mono,monospace);font-size:18px;font-weight:600;z-index:1}
.cs-f-mesh-h{position:absolute;left:48px;top:210px;right:60px;font-family:var(--font-mono,monospace);font-weight:600;font-size:66px;line-height:1.06;letter-spacing:-.03em;z-index:1}
.cs-caret{display:inline-block;width:.42em;height:.82em;background:#34D399;margin-left:.18em;vertical-align:-.06em}
.cs-f-mesh-sub{position:absolute;left:48px;right:120px;bottom:160px;font-size:24px;line-height:1.45;color:#D1FAE5;z-index:1;margin:0}
.cs-f-mesh-chips{position:absolute;left:48px;right:48px;bottom:56px;display:flex;gap:16px;flex-wrap:wrap;z-index:1}
.cs-f-mesh-chips span{padding:12px 20px;border-radius:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);font-family:var(--font-mono,monospace);font-size:16px;color:#ECFDF5}

.cs-f-poster{background:#fff}
.cs-f-poster .cs-nav-cta{background:#0d0d0d;color:#fff}
.cs-f-poster-band{position:absolute;left:0;right:0;top:66px;height:490px;background:#EA580C;padding:56px 48px;display:flex;align-items:center}
.cs-f-poster-band b{display:block;font-size:94px;line-height:.96;font-weight:700;letter-spacing:-.04em;color:#0d0d0d}
.cs-dot{display:inline-block;width:52px;height:52px;border-radius:50%;background:#0d0d0d;margin-right:26px;vertical-align:.04em}
.cs-f-poster-foot{position:absolute;left:48px;right:48px;bottom:52px;display:flex;align-items:center;justify-content:space-between;gap:32px}
.cs-f-poster-sub{margin:0;font-size:26px;line-height:1.35;color:#141416;max-width:740px}
.cs-f-poster-pill{font-family:var(--font-mono,monospace);font-size:18px;font-weight:700;padding:14px 22px;border-radius:8px;background:#0d0d0d;color:#fff;white-space:nowrap}

.cs-f-serif{background:#F8FAFC;color:#0F172A}
.cs-f-serif-h{position:absolute;left:48px;right:48px;top:116px;text-align:center;font-size:66px;line-height:1.05;letter-spacing:-.035em}
.cs-f-serif-h em{font-style:italic;color:#1D4ED8}
.cs-f-serif-panel{position:absolute;left:120px;right:120px;top:310px;bottom:48px;background:#0F172A;color:#F8FAFC;border-radius:20px;padding:44px 52px;display:flex;flex-direction:column;justify-content:space-between}
.cs-f-serif-meta{display:flex;align-items:center;gap:18px;font-family:var(--font-mono,monospace);font-size:20px;color:#93C5FD}
.cs-f-serif-panel p{font-size:26px;line-height:1.42;color:#E2E8F0;margin:0}
.cs-f-serif-tags{display:flex;gap:14px;flex-wrap:wrap}
.cs-f-serif-tags span{font-family:var(--font-mono,monospace);font-size:16px;padding:10px 18px;border-radius:8px;background:rgba(255,255,255,.1);color:#fff}

.cs-f-foundry{background:#fff}
.cs-f-foundry-top{position:absolute;left:0;right:0;top:0;height:280px;display:grid;grid-template-columns:auto 1fr 1.35fr;gap:36px;align-items:center;padding:0 48px;border-bottom:2px solid #E2E8F0}
.cs-f-foundry-logo{position:relative;font-size:96px;font-weight:700;letter-spacing:-.05em;display:flex;align-items:center;color:#0F172A}
.cs-f-foundry-logo i{position:absolute;left:-10px;right:-10px;height:4px;background:#1D4ED8;top:44%}
.cs-f-foundry-logo i+i{top:62%}
.cs-f-foundry-name{font-size:21px;line-height:1.25;font-family:var(--font-mono,monospace);color:#475569}
.cs-f-foundry-top b{font-size:48px;line-height:1.05;letter-spacing:-.03em;color:#0F172A}
.cs-f-foundry-body{position:absolute;left:48px;right:48px;top:320px;bottom:48px;display:flex;flex-direction:column;justify-content:space-between}
.cs-f-foundry-body p{font-size:26px;line-height:1.45;color:#334155;margin:0;max-width:960px}
.cs-f-foundry-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.cs-f-foundry-cell{padding:28px;border-radius:14px;background:#F1F5F9;border:1px solid #CBD5E1;display:flex;flex-direction:column;gap:14px;font-size:20px;font-weight:600;color:#0F172A}

.cs-f-audio{background:radial-gradient(120% 90% at 20% 20%,#2E1D56,#120D1E 70%);color:#fff}
.cs-f-audio .cs-nav{background:transparent}
.cs-f-audio .cs-nav-cta{background:#7C3AED;color:#fff}
.cs-f-audio-logo{color:#C4B5FD}
.cs-f-audio-h{position:absolute;left:48px;top:148px;right:120px;font-size:74px;line-height:1.02;letter-spacing:-.04em;font-weight:700}
.cs-f-audio-sub{position:absolute;left:48px;top:370px;font-size:25px;max-width:700px;line-height:1.4;color:#DDD6FE;margin:0}
.cs-f-audio-card{position:absolute;left:48px;bottom:52px;display:flex;gap:20px;align-items:center;background:#fff;color:#0d0d0d;padding:18px 30px;border-radius:12px;font-size:20px;font-weight:600;line-height:1.3}

.cs-f-clinic{background:#ECFDF5;color:#064E3B}
.cs-f-clinic .cs-nav{background:#ECFDF5}
.cs-ring{width:30px;height:30px;border-radius:50%;border:5px solid #064E3B;border-right-color:transparent}
.cs-f-clinic-h{position:absolute;left:48px;right:48px;top:110px;font-size:108px;line-height:.98;letter-spacing:-.045em;font-weight:700;color:#064E3B}
.cs-f-clinic-row{position:absolute;left:48px;right:48px;bottom:48px;height:330px;display:grid;grid-template-columns:1fr 1.15fr;gap:44px;align-items:stretch}
.cs-f-clinic-row p{font-size:27px;line-height:1.38;margin:0;align-self:center;color:#065F46}
.cs-f-clinic-card{background:#064E3B;color:#ECFDF5;border-radius:20px;padding:34px 38px;display:flex;flex-direction:column;justify-content:space-between}
.cs-f-clinic-card-top{display:flex;align-items:center;justify-content:space-between;font-family:var(--font-mono,monospace);font-size:20px;color:#6EE7B7}
.cs-f-clinic-card ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:14px;font-size:22px}

.cs-f-sponsor{background:#F4F4F2;color:#141416}
.cs-f-sponsor .cs-nav{background:#fff}
.cs-f-sponsor .cs-nav-cta{background:#1D4ED8;color:#fff}
.cs-f-sponsor-row{position:absolute;left:48px;right:48px;top:120px;bottom:48px;display:grid;grid-template-columns:1.25fr .95fr;gap:44px;align-items:center}
.cs-f-sponsor-badge{display:inline-block;margin-bottom:20px;font-family:var(--font-mono,monospace);font-size:18px;font-weight:700;padding:8px 16px;border-radius:9999px;background:#1D4ED8;color:#fff}
.cs-f-sponsor-row b{display:block;font-size:66px;line-height:1.02;letter-spacing:-.035em;margin-bottom:24px}
.cs-f-sponsor-desc{font-size:24px;line-height:1.45;color:#3F3F46;margin:0}
.cs-f-sponsor-panel{height:100%;border-radius:20px;background:#141416;color:#FAFAFA;padding:42px;display:flex;flex-direction:column;justify-content:space-between}
.cs-f-sponsor-list{display:flex;flex-direction:column;gap:14px;font-family:var(--font-mono,monospace);font-size:20px}
.cs-f-sponsor-list span{padding:12px 18px;border-radius:8px;background:rgba(255,255,255,.08)}

.cs-f-divider{background:var(--cs-div-bg,#1E293B);color:#F8FAFC;display:flex;flex-direction:column}
.cs-f-divider-top{height:68px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;background:rgba(0,0,0,.28);border-bottom:2px solid var(--cs-div-tab,#1D4ED8)}
.cs-f-divider-tab{padding:8px 18px;border-radius:6px;background:var(--cs-div-tab,#1D4ED8);color:#FFFFFF;font-family:var(--font-mono,monospace);font-size:17px;font-weight:700;letter-spacing:.08em}
.cs-f-divider-title{font-family:var(--font-mono,monospace);font-size:21px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#FFFFFF}
.cs-f-divider-count{font-family:var(--font-mono,monospace);font-size:16px;color:#E2E8F0}
.cs-f-divider-body{flex:1;padding:64px 56px;display:flex;flex-direction:column;justify-content:center;gap:22px}
.cs-f-divider-kicker{font-family:var(--font-mono,monospace);font-size:18px;letter-spacing:.12em;text-transform:uppercase;color:#CBD5E1}
.cs-f-divider-body b{font-size:74px;line-height:1.02;letter-spacing:-.035em;color:#FFFFFF}
.cs-f-divider-body p{margin:0;font-size:26px;line-height:1.45;color:#E2E8F0;max-width:860px}
.cs-f-divider-items{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px}
.cs-f-divider-items span{display:inline-flex;align-items:center;gap:12px;padding:12px 20px;border-radius:10px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);font-family:var(--font-mono,monospace);font-size:18px;color:#FFFFFF}
.cs-f-divider-items i{font-style:normal;color:#93C5FD;font-weight:700}

@container cs (max-width: 720px){
  .cs-group-tabs{top:72px;left:12px;right:12px;transform:none;max-width:none;gap:5px;flex-wrap:wrap;justify-content:center}
  .cs-group-tab{min-height:44px;padding:0 10px;font-size:9.5px;gap:4px;white-space:nowrap}
  .cs-stage{top:164px;bottom:84px;overflow:hidden}
  .cs-card{top:80%;box-shadow:0 8px 18px -10px rgb(0 0 0 / .32)}
  .cs-label{top:128px;transform:none;max-width:45vw}
  .cs-big{font-size:clamp(13px,3.5vw,15px)}
  .cs-tag{display:none}
}
@container cs (max-width: 440px){
  .cs-group-tabs{gap:4px}
  .cs-group-tab{padding:0 9px;font-size:9.5px;gap:5px}
  .cs-group-code{display:none}
}
@media (prefers-reduced-motion: reduce){
  .cs-cursor span,.cs-cta,.cs-step-btn{transition:none}
}
`;
