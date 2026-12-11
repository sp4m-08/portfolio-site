import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  motionArtifacts,
  navLinks,
  profile,
  projects,
  skills,
} from "../src/data/content.js";
import { buildSegregatedDeck } from "../src/data/credentials.js";
import { cn } from "../src/lib/utils.js";
import {
  EASE_OUT,
  createSpring,
  interactionIcon,
  rubberBand,
} from "../src/components/ui/ui-interaction-motion.js";
import { curtainExitStyle, portalEntryStyle } from "../src/lib/section-curtain.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT_DIR, "src");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");

const EXPECTED_SECTION_IDS = [
  "#gf-top",
  "#work",
  "#experience",
  "#patents",
  "#stack",
  "#contact",
];

function collectFiles(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

describe("src/data/content.js", () => {
  it("projects have unique ids/indices and non-empty code snippets", () => {
    assert.ok(Array.isArray(projects) && projects.length > 0);

    const ids = new Set();
    const indices = new Set();

    for (const project of projects) {
      assert.equal(typeof project.id, "string");
      assert.ok(project.id.trim().length > 0);
      assert.ok(!ids.has(project.id), `Duplicate project id: ${project.id}`);
      ids.add(project.id);

      assert.equal(typeof project.index, "string");
      assert.ok(project.index.trim().length > 0);
      assert.ok(!indices.has(project.index), `Duplicate project index: ${project.index}`);
      indices.add(project.index);

      assert.ok(Array.isArray(project.code) && project.code.length > 0, `${project.id} missing code snippet`);
      const nonEmptyLines = project.code.filter(
        (line) => Array.isArray(line) && typeof line[0] === "string" && line[0].trim().length > 0
      );
      assert.ok(nonEmptyLines.length > 0, `${project.id} has no non-empty code lines`);
    }
  });

  it("motionArtifacts reference valid projectIds or section targetHrefs", () => {
    assert.ok(Array.isArray(motionArtifacts) && motionArtifacts.length > 0);

    const projectIds = new Set(projects.map((p) => p.id));
    const sectionHrefs = new Set(EXPECTED_SECTION_IDS);
    const artifactIds = new Set();

    for (const artifact of motionArtifacts) {
      assert.ok(!artifactIds.has(artifact.id), `Duplicate artifact id: ${artifact.id}`);
      artifactIds.add(artifact.id);

      const hasProject = typeof artifact.projectId === "string";
      const hasHref = typeof artifact.targetHref === "string";
      assert.ok(hasProject || hasHref, `${artifact.id} must have projectId or targetHref`);

      if (hasProject) {
        assert.ok(
          projectIds.has(artifact.projectId),
          `${artifact.id} references unknown projectId: ${artifact.projectId}`
        );
      }
      if (hasHref) {
        assert.ok(
          sectionHrefs.has(artifact.targetHref),
          `${artifact.id} references unknown targetHref: ${artifact.targetHref}`
        );
      }
    }
  });

  it("navLinks match expected section ids and exist in src components", () => {
    assert.deepEqual(
      navLinks.map((l) => l.href),
      EXPECTED_SECTION_IDS
    );

    const srcContents = collectFiles(SRC_DIR, [".js", ".jsx"])
      .map((file) => fs.readFileSync(file, "utf8"))
      .join("\n");

    for (const href of EXPECTED_SECTION_IDS) {
      const id = href.slice(1);
      assert.ok(
        srcContents.includes(`id="${id}"`),
        `Expected section id="${id}" to exist in src/`
      );
    }
  });

  it("skills have unique non-empty categories and non-empty items", () => {
    assert.ok(Array.isArray(skills) && skills.length > 0);
    const categories = new Set();

    for (const group of skills) {
      assert.equal(typeof group.category, "string");
      assert.ok(group.category.trim().length > 0);
      assert.ok(!categories.has(group.category), `Duplicate skill category: ${group.category}`);
      categories.add(group.category);

      assert.ok(Array.isArray(group.items) && group.items.length > 0);
      for (const item of group.items) {
        assert.equal(typeof item, "string");
        assert.ok(item.trim().length > 0);
      }
    }
  });

  it("referenced local files in public/ exist on disk", () => {
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
    assert.ok(indexHtml.includes('href="/alien.png"'), "index.html should reference /alien.png");

    const publicRefs = [profile.resume, profile.resumeCs, "/alien.png"];
    for (const rawRef of publicRefs) {
      assert.equal(typeof rawRef, "string");
      const decodedRel = decodeURIComponent(rawRef).replace(/^\/+/, "");
      const diskPath = path.join(PUBLIC_DIR, decodedRel);
      assert.ok(fs.existsSync(diskPath), `Missing public asset: ${diskPath}`);
      assert.ok(fs.statSync(diskPath).isFile(), `Expected file for public asset: ${diskPath}`);
    }
  });
});

describe("src/data/credentials.js", () => {
  it("buildSegregatedDeck returns non-empty cards/groups with valid bounds and boundary dividers", () => {
    const { cards, groups } = buildSegregatedDeck();

    assert.ok(Array.isArray(cards) && cards.length > 0);
    assert.ok(Array.isArray(groups) && groups.length > 0);

    let expectedStart = 0;
    for (const group of groups) {
      assert.equal(group.startIndex, expectedStart);
      assert.ok(group.startIndex >= 0 && group.startIndex < cards.length);
      assert.ok(group.count > 0);
      assert.ok(group.startIndex + group.count < cards.length);

      const divider = cards[group.startIndex];
      assert.equal(divider.face, "divider");
      assert.equal(divider.groupId, group.id);

      for (let i = 1; i <= group.count; i += 1) {
        const card = cards[group.startIndex + i];
        assert.ok(card, `Missing card at index ${group.startIndex + i}`);
        assert.notEqual(card.face, "divider");
        assert.equal(card.groupId, group.id);
      }

      expectedStart += 1 + group.count;
    }

    assert.equal(expectedStart, cards.length);
  });
});

describe("src/lib/utils.js", () => {
  it("cn merges conditional classes and deduplicates conflicting Tailwind utilities", () => {
    const isHidden = false;
    assert.equal(cn("px-2", isHidden && "hidden", ["py-1", null], { block: true }), "px-2 py-1 block");
    assert.equal(cn("px-2 py-1", "px-4"), "py-1 px-4");
    assert.equal(cn("text-sm bg-red-500", "text-lg bg-blue-500"), "text-lg bg-blue-500");
  });
});

describe("src/components/ui/ui-interaction-motion.js", () => {
  it("rubberBand is monotonic, antisymmetric, and bounded by dimension", () => {
    assert.equal(rubberBand(0), 0);

    const dimension = 200;
    const samples = [10, 40, 120, 500, 10000];
    let prev = 0;
    for (const overshoot of samples) {
      const value = rubberBand(overshoot, dimension);
      assert.ok(value > prev, `Expected rubberBand(${overshoot}) > ${prev}, got ${value}`);
      assert.ok(value < dimension, `Expected rubberBand(${overshoot}) < ${dimension}, got ${value}`);
      assert.equal(rubberBand(-overshoot, dimension), -value);
      prev = value;
    }
  });

  it("interactionIcon returns expected styles for on/off and reduced motion", () => {
    const visible = interactionIcon(true, false);
    assert.equal(visible.opacity, 1);
    assert.equal(visible.transform, "none");
    assert.equal(visible.filter, "blur(0px)");
    assert.ok(visible.transition.includes(EASE_OUT));

    const hidden = interactionIcon(false, false);
    assert.equal(hidden.opacity, 0);
    assert.equal(hidden.transform, "scale(0.6)");
    assert.equal(hidden.filter, "blur(3px)");
    assert.ok(hidden.transition.includes(EASE_OUT));

    const reducedOn = interactionIcon(true, true);
    const reducedOff = interactionIcon(false, true);
    assert.equal(reducedOn.transition, "none");
    assert.equal(reducedOff.transition, "none");
  });

  it("createSpring handles jump, set, configure, and stop cleanly", (t) => {
    const origRaf = globalThis.requestAnimationFrame;
    const origCaf = globalThis.cancelAnimationFrame;

    let nextId = 1;
    let now = 0;
    const queue = new Map();

    globalThis.requestAnimationFrame = (cb) => {
      const id = nextId++;
      queue.set(id, cb);
      return id;
    };
    globalThis.cancelAnimationFrame = (id) => {
      queue.delete(id);
    };

    t.after(() => {
      globalThis.requestAnimationFrame = origRaf;
      globalThis.cancelAnimationFrame = origCaf;
    });

    const flushFrame = (dtMs = 16) => {
      now += dtMs;
      const pending = [...queue.values()];
      queue.clear();
      for (const cb of pending) cb(now);
    };

    let frames = 0;
    const spring = createSpring(0, { stiffness: 180, damping: 24, mass: 1 }, () => {
      frames += 1;
    });

    spring.jump(10);
    assert.equal(spring.get(), 10);
    assert.equal(spring.getTarget(), 10);
    assert.equal(spring.getVelocity(), 0);
    assert.equal(frames, 1);

    spring.set(100);
    assert.equal(spring.getTarget(), 100);
    flushFrame(16);
    const softStep = spring.get();
    assert.ok(softStep > 10 && softStep < 100, `Expected spring value between 10 and 100, got ${softStep}`);

    spring.jump(0);
    spring.configure({ stiffness: 500, damping: 24, mass: 1 });
    spring.set(100);
    flushFrame(16);
    const stiffStep = spring.get();
    assert.ok(stiffStep > softStep - 10, `Expected configured stiffer spring to move faster (${stiffStep} vs ${softStep - 10})`);

    spring.stop();
    const stoppedVal = spring.get();
    flushFrame(16);
    assert.equal(spring.get(), stoppedVal);
  });
});

describe("src/lib/section-curtain.js", () => {
  it("portalEntryStyle and curtainExitStyle reset cleanly at resting boundaries", () => {
    assert.deepEqual(portalEntryStyle(1), {
      transform: "none",
      clipPath: "none",
      opacity: "1",
    });
    const entryStart = portalEntryStyle(0, { insetPct: 4.5, radiusPx: 28, minScale: 0.95 });
    assert.equal(entryStart.transform, "scale(0.9500)");
    assert.equal(entryStart.clipPath, "inset(0% 4.50% 0% 4.50% round 28.0px)");

    assert.deepEqual(curtainExitStyle(0), {
      transform: "none",
      clipPath: "none",
      opacity: "1",
    });
    const exitEnd = curtainExitStyle(1, { shiftVh: 14, minScale: 0.945, minOpacity: 0.38, insetPct: 3.8, radiusPx: 26 });
    assert.equal(exitEnd.transform, "translate3d(0,14.00svh,0) scale(0.9450)");
    assert.equal(exitEnd.clipPath, "inset(0% 3.80% 0% 3.80% round 26.0px)");
    assert.equal(exitEnd.opacity, "0.380");

    const mobileEntry = portalEntryStyle(0, { minScale: 0.95, coarse: true });
    assert.equal(mobileEntry.clipPath, "none");
    assert.equal(mobileEntry.transform, "scale(0.9500)");

    const mobileExit = curtainExitStyle(1, { minScale: 0.95, minOpacity: 0.42, coarse: true });
    assert.equal(mobileExit.clipPath, "none");
    assert.equal(mobileExit.transform, "scale(0.9500)");
    assert.equal(mobileExit.opacity, "0.420");
  });
});
