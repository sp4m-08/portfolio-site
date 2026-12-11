/* global document, window */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;

function findChromiumExecutable() {
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const msPlaywrightDir = path.join(localAppData, "ms-playwright");
    if (fs.existsSync(msPlaywrightDir)) {
      const entries = fs.readdirSync(msPlaywrightDir).sort().reverse();
      for (const entry of entries) {
        if (entry.startsWith("chromium_headless_shell-")) {
          const candidate = path.join(
            msPlaywrightDir,
            entry,
            "chrome-headless-shell-win64",
            "chrome-headless-shell.exe"
          );
          if (fs.existsSync(candidate)) return candidate;
        }
        if (entry.startsWith("chromium-")) {
          const candidate = path.join(
            msPlaywrightDir,
            entry,
            "chrome-win64",
            "chrome.exe"
          );
          if (fs.existsSync(candidate)) return candidate;
        }
      }
    }
  }

  const systemChrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  if (fs.existsSync(systemChrome)) return systemChrome;
  return undefined;
}

async function waitForServer(url, child, timeoutMs = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) {
      throw new Error(`vite preview exited early with code ${child.exitCode}`);
    }
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry until preview server is listening
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startPreviewServer() {
  const viteBin = path.join(ROOT_DIR, "node_modules", "vite", "bin", "vite.js");
  return spawn(
    process.execPath,
    [viteBin, "preview", "--port", String(PREVIEW_PORT), "--strictPort", "--host", "localhost"],
    {
      cwd: ROOT_DIR,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    }
  );
}

async function stopPreviewServer(child) {
  if (!child || child.exitCode !== null) return;
  child.kill();
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]);
  if (child.exitCode === null) {
    child.kill("SIGKILL");
  }
}

function attachErrorCollectors(page, label) {
  const pageErrors = [];
  const consoleErrors = [];
  const failedLocalRequests = [];

  page.on("pageerror", (err) => {
    pageErrors.push(`[${label}] pageerror: ${err.message}`);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(`[${label}] console.error: ${msg.text()}`);
    }
  });
  page.on("response", (res) => {
    const url = res.url();
    if (url.startsWith(PREVIEW_URL) && res.status() >= 400) {
      failedLocalRequests.push(`[${label}] HTTP ${res.status()} ${url}`);
    }
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (url.startsWith(PREVIEW_URL)) {
      failedLocalRequests.push(
        `[${label}] requestfailed (${req.failure()?.errorText || "unknown"}): ${url}`
      );
    }
  });

  return { pageErrors, consoleErrors, failedLocalRequests };
}

function createRunner() {
  const results = [];
  async function check(name, fn) {
    try {
      const detail = await fn();
      results.push({ name, ok: true, detail });
      console.log(`PASS | ${name}${detail ? ` (${detail})` : ""}`);
    } catch (err) {
      results.push({ name, ok: false, error: err });
      console.error(`FAIL | ${name}: ${err.message}`);
    }
  }
  return { results, check };
}

async function runDesktopChecks(browser, check) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const collectors = attachErrorCollectors(page, "desktop");

  try {
    const response = await page.goto(PREVIEW_URL, { waitUntil: "load" });
    await page.locator("#gf-top").waitFor({ state: "visible" });
    await page.waitForTimeout(300);

    await check("desktop: HTTP 200 on entry load", async () => {
      assert.ok(response, "Expected navigation response");
      assert.equal(response.status(), 200);
      return `status=${response.status()}`;
    });

    await check("desktop: initial resource graph avoids gsap & three before scroll/hover", async () => {
      const initialResources = await page.evaluate(() =>
        performance.getEntriesByType("resource").map((entry) => entry.name)
      );
      const heavyInitial = initialResources.filter((name) =>
        /(gsap|three|vendor-motion|vendor-three-core|vendor-r3f)/i.test(name)
      );
      assert.deepEqual(
        heavyInitial,
        [],
        `Expected no gsap/three chunks on initial load before scrolling, got: ${heavyInitial.join(", ")}`
      );
      return `initialResources=${initialResources.length}`;
    });

    await check("desktop: InteractiveGrid SVG <rect> count <= 45 at initial load", async () => {
      const count = await page.locator('svg[data-slot="interactive-grid"] rect').count();
      assert.ok(count > 0, "Expected at least one InteractiveGrid <rect>");
      assert.ok(count <= 45, `Expected <= 45 <rect> elements, got ${count}`);
      return `rects=${count}`;
    });

    await check("desktop: LampToggle toggles html.dark, localStorage['sr-theme'], and persists across reload", async () => {
      const initialDark = await page.evaluate(() =>
        document.documentElement.classList.contains("dark")
      );
      const lampButton = page.locator('header button[aria-label*="Turn lamp"]').first();
      await lampButton.click();

      const expectedTheme = initialDark ? "light" : "dark";
      await page.waitForFunction(
        (darkExpected) => document.documentElement.classList.contains("dark") === darkExpected,
        !initialDark
      );
      assert.equal(
        await page.evaluate(() => localStorage.getItem("sr-theme")),
        expectedTheme
      );

      await page.reload({ waitUntil: "load" });
      await page.locator("#gf-top").waitFor({ state: "visible" });
      assert.equal(
        await page.evaluate(() => document.documentElement.classList.contains("dark")),
        !initialDark
      );
      assert.equal(
        await page.evaluate(() => localStorage.getItem("sr-theme")),
        expectedTheme
      );
      return `persisted=${expectedTheme}`;
    });

    await check("desktop: RadialOrbitalTimeline expands node, LiquidTabs switches Orbital -> Index, ProjectModal opens/closes", async () => {
      const workSection = page.locator("#work");
      await workSection.scrollIntoViewIfNeeded();
      const orbitalTab = workSection.locator('[role="tab"][data-liquid-tab="orbital"]');
      const indexTab = workSection.locator('[role="tab"][data-liquid-tab="index"]');
      await orbitalTab.waitFor({ state: "visible" });
      assert.equal(await orbitalTab.getAttribute("aria-selected"), "true");

      const firstNode = workSection.locator('button[data-orbital-node="1"]');
      await firstNode.waitFor({ state: "visible" });
      await firstNode.focus();
      await firstNode.click();
      assert.equal(await firstNode.getAttribute("aria-expanded"), "true");

      const inspectCodeBtn = workSection.locator('button:has-text("Inspect Code")');
      await inspectCodeBtn.waitFor({ state: "visible" });
      await inspectCodeBtn.click();

      const orbitalModal = page.locator('[role="dialog"]').filter({
        has: page.locator("#project-modal-title"),
      });
      await orbitalModal.waitFor({ state: "visible" });
      await page.keyboard.press("Escape");
      await orbitalModal.waitFor({ state: "detached" });

      await indexTab.click();
      assert.equal(await indexTab.getAttribute("aria-selected"), "true");

      const inspectBtn = workSection.locator('button:has-text("Inspect details")').first();
      await inspectBtn.waitFor({ state: "visible" });
      await inspectBtn.click();

      const projectDialog = page.locator('[role="dialog"]').filter({
        has: page.locator("#project-modal-title"),
      });
      await projectDialog.waitFor({ state: "visible" });
      await page.keyboard.press("Escape");
      await projectDialog.waitFor({ state: "detached" });
      return "orbital node expanded & modal opened/closed";
    });

    await check("desktop: InteractiveGrid SVG <rect> count <= 45 across full scrolled DOM", async () => {
      await page.locator("#contact").scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const count = await page.locator('svg[data-slot="interactive-grid"] rect').count();
      assert.ok(count > 0, "Expected InteractiveGrid <rect> elements after scroll");
      assert.ok(count <= 45, `Expected <= 45 <rect> elements, got ${count}`);
      return `rects=${count}`;
    });

    await check("desktop: Ctrl+K opens CliTerminal, runs help + projects, closes on Escape", async () => {
      await page.keyboard.press("Control+k");
      const cliDialog = page.locator('[role="dialog"]').filter({
        has: page.locator("#cli-modal-title"),
      });
      await cliDialog.waitFor({ state: "visible" });

      const cliInput = page.locator("#cli-input-field");
      await cliInput.waitFor({ state: "visible" });
      await cliInput.fill("help");
      await cliInput.press("Enter");
      await cliDialog.getByText("AVAILABLE COMMANDS:").waitFor({ state: "visible" });

      await cliInput.fill("projects");
      await cliInput.press("Enter");
      await cliDialog.getByText(/Booklease/i).first().waitFor({ state: "visible" });

      await page.keyboard.press("Escape");
      await cliDialog.waitFor({ state: "detached" });
      return "help + projects verified";
    });

    await check("desktop: zero pageerror, console.error, and failed local requests", async () => {
      assert.deepEqual(collectors.pageErrors, []);
      assert.deepEqual(collectors.consoleErrors, []);
      assert.deepEqual(collectors.failedLocalRequests, []);
      return "0 errors";
    });
  } finally {
    await context.close();
  }
}

async function runMobileChecks(browser, check) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const collectors = attachErrorCollectors(page, "mobile");

  try {
    const response = await page.goto(PREVIEW_URL, { waitUntil: "load" });
    await page.locator("#gf-top").waitFor({ state: "visible" });

    await check("mobile: HTTP 200, drawer opens, and zero horizontal overflow", async () => {
      assert.ok(response, "Expected mobile navigation response");
      assert.equal(response.status(), 200);

      const menuButton = page.locator('button[aria-controls="mobile-nav-drawer"]');
      await menuButton.waitFor({ state: "visible" });
      await menuButton.click();

      const drawer = page.locator("#mobile-nav-drawer");
      await drawer.waitFor({ state: "visible" });

      const overflow = await page.evaluate(() => {
        const headerOverflow = [...document.querySelectorAll("header button, header a")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          })
          .some((el) => el.getBoundingClientRect().right > window.innerWidth);
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          headerOverflow,
        };
      });
      assert.ok(
        overflow.scrollWidth <= overflow.innerWidth && !overflow.headerOverflow,
        `Mobile horizontal overflow: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth} or headerOverflow=${overflow.headerOverflow}`
      );
      await menuButton.click();
      await page.locator("#patents").scrollIntoViewIfNeeded();
      await page.locator("#patents .cs-group-tabs").waitFor({ state: "visible" });
      const patOverlap = await page.evaluate(() => {
        const tabs = document.querySelector("#patents .cs-group-tabs")?.getBoundingClientRect();
        const label = document.querySelector("#patents .cs-left")?.getBoundingClientRect();
        return tabs && label ? tabs.bottom > label.top : false;
      });
      assert.equal(patOverlap, false, "Patents group tabs overlap label on mobile");
      return `scrollWidth=${overflow.scrollWidth} <= innerWidth=${overflow.innerWidth}, headerFits=true, patentsClear=true`;
    });

    await check("mobile: zero pageerror, console.error, and failed local requests", async () => {
      assert.deepEqual(collectors.pageErrors, []);
      assert.deepEqual(collectors.consoleErrors, []);
      assert.deepEqual(collectors.failedLocalRequests, []);
      return "0 errors";
    });
  } finally {
    await context.close();
  }
}

async function main() {
  const previewChild = startPreviewServer();
  let browser;
  const { results, check } = createRunner();
  try {
    await waitForServer(PREVIEW_URL, previewChild);
    const executablePath = findChromiumExecutable();
    browser = await chromium.launch({
      headless: true,
      executablePath,
    });

    await runDesktopChecks(browser, check);
    await runMobileChecks(browser, check);
  } finally {
    await browser?.close();
    await stopPreviewServer(previewChild);
  }

  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n[e2e summary] total=${results.length} passed=${passed} failed=${failed}`);
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
