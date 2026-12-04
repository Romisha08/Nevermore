// Spec 03 task G1: automated accessibility audit of the built Atlas in headless Edge.
// Reads Chromium's accessibility tree (what a screen reader is given), walks the Tab
// order, checks focus visibility, text sizes and panel contrast, reduced motion,
// forced colours, 200% zoom and touch-target sizes.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const outDir = ".verify/shots-atlas-a11y";
const PORT = 9339;
const profile = resolve(".verify/edge-cdp-a11y");
mkdirSync(outDir, { recursive: true });
const edge = spawn(
  EDGE,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const lines = [];
const fails = [];
const check = (ok, msg) => {
  lines.push(`${ok ? "PASS" : "FAIL"}  ${msg}`);
  if (!ok) fails.push(msg);
};
const note = (msg) => lines.push(`INFO  ${msg}`);

let ws;
try {
  let url;
  for (let i = 0; i < 60 && !url; i++) {
    try {
      url = (
        await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      ).find((t) => t.type === "page")?.webSocketDebuggerUrl;
    } catch {
      /* starting */
    }
    if (!url) await sleep(250);
  }
  ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let seq = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const id = ++seq;
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result
      ?.result?.value;
  const shot = async (f) =>
    writeFileSync(
      join(outDir, f),
      Buffer.from(
        (await send("Page.captureScreenshot", { format: "png" })).result.data,
        "base64",
      ),
    );
  const key = async (k, code, vk, shift = false) => {
    const text = k === "Enter" ? { text: "\r" } : {};
    await send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: k,
      code,
      windowsVirtualKeyCode: vk,
      modifiers: shift ? 8 : 0,
      ...text,
    });
    await send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: k,
      code,
      windowsVirtualKeyCode: vk,
      modifiers: shift ? 8 : 0,
    });
  };
  const load = async (w, h, { dsf = 1, mobile = false, media = [] } = {}) => {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: dsf,
      mobile,
    });
    await send("Emulation.setEmulatedMedia", { features: media });
    await send("Page.navigate", { url: "http://localhost:4173/atlas" });
    await sleep(700);
    await ev("localStorage.clear()");
    await send("Page.navigate", { url: "http://localhost:4173/atlas" });
    for (let i = 0; i < 60; i++) {
      await sleep(250);
      if (
        await ev(
          `[...document.querySelectorAll('[data-atlas-world] img')].length > 40`,
        )
      )
        break;
    }
    await sleep(3500);
  };
  await send("Accessibility.enable");

  // ── 1. Accessibility tree at 1920 × 1080 ──────────────────────────────────
  await load(1920, 1080);
  const tree = (await send("Accessibility.getFullAXTree")).result.nodes.filter(
    (n) => !n.ignored,
  );
  const val = (n, k) => n[k]?.value;
  const prop = (n, name) =>
    n.properties?.find((p) => p.name === name)?.value?.value;
  const byRole = (r) => tree.filter((n) => val(n, "role") === r);
  const h1 = byRole("heading").filter((n) => prop(n, "level") === 1);
  check(
    h1.length === 1 && val(h1[0], "name") === "The Enchanted Atlas",
    `screen reader: one h1 "${val(h1[0], "name")}"`,
  );
  const list = byRole("list").find(
    (n) => val(n, "name") === "The six kingdoms",
  );
  check(!!list, 'screen reader: a list named "The six kingdoms"');
  const items = list
    ? tree.filter(
        (n) => n.parentId === list.nodeId && val(n, "role") === "listitem",
      )
    : [];
  check(
    items.length === 6,
    `screen reader: the list has 6 items (${items.length})`,
  );
  const buttons = byRole("button").map((n) => val(n, "name"));
  note(`buttons exposed: ${buttons.join(" | ")}`);
  // getFullAXTree is not in reading order; a screen reader reads in DOM order, so check that.
  const domOrder = await ev(
    `[...document.querySelectorAll('[data-atlas] button')].map((b) => b.getAttribute('aria-label') || b.textContent.trim())`,
  );
  check(
    domOrder[0] === "The Curious Children's Society castle",
    `screen reader: in reading order the castle is the first button on the map (${domOrder.slice(0, 3).join(" | ")} …)`,
  );
  check(
    buttons.filter((b) => /, (not explored yet|visited)$/.test(b)).length === 6,
    "screen reader: six kingdom buttons, each with its status in the name",
  );
  check(
    !tree.some((n) => prop(n, "modal") === true),
    "screen reader: nothing is modal (no aria-modal)",
  );
  check(
    byRole("status").length >= 2,
    `screen reader: live regions present (${byRole("status").length}: Morrow's dialogue and the selection announcement)`,
  );
  const stage = tree.find(
    (n) => val(n, "name") === "Map of the Enchanted Atlas",
  );
  check(
    !!stage && /magical world/.test(val(stage, "description") ?? ""),
    `screen reader: the map region is described ("${val(stage, "description")}")`,
  );
  check(
    !tree.some((n) => val(n, "role") === "image" && !val(n, "name")),
    "screen reader: no unnamed images exposed (all art is hidden)",
  );

  // ── 2. Keyboard: Tab order, focus visible, details, no trap ───────────────
  await ev("document.activeElement?.blur()");
  const order = [];
  for (let i = 0; i < 16; i++) {
    await key("Tab", "Tab", 9);
    await sleep(120);
    const f = await ev(
      `(() => { const a = document.activeElement; if (!a || a === document.body) return null; const ring = a.querySelector('.group-focus-visible\\\\:block'); const cs = getComputedStyle(a); const ringVisible = ring ? getComputedStyle(ring).display !== 'none' : false; const own = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== 'rgba(0, 0, 0, 0)'; return { name: a.getAttribute('aria-label') || a.textContent.trim().slice(0, 40), visible: ringVisible || own || cs.boxShadow !== 'none', panel: document.getElementById('atlas-panel')?.dataset.kingdomPanel ?? null, marker: a.closest('[data-marker]')?.dataset.marker ?? null } })()`,
    );
    if (!f) break;
    order.push(f);
    if (/sound|audio|mute/i.test(f.name)) break;
  }
  note(`Tab order: ${order.map((o) => o.name).join(" → ")}`);
  check(
    order[0]?.name === "The Curious Children's Society castle",
    "keyboard: Tab starts at the castle",
  );
  const kingdomOrder = order.filter((o) => o.marker).map((o) => o.marker);
  check(
    JSON.stringify(kingdomOrder) ===
      JSON.stringify([
        "whispering-wilds",
        "midnight-athenaeum",
        "clockwork-crypt",
        "thornveil-conservatory",
        "peculiar-atelier",
        "hollow-hearth",
      ]),
    "keyboard: then the six kingdoms clockwise from the Whispering Wilds",
  );
  check(
    order.every((o) => o.visible),
    `keyboard: a visible focus indicator on every stop (${
      order
        .filter((o) => !o.visible)
        .map((o) => o.name)
        .join(", ") || "all"
    })`,
  );
  check(
    order.filter((o) => o.marker).every((o) => o.panel === o.marker),
    "keyboard: focusing each kingdom shows its own details",
  );
  check(
    /sound|audio|mute/i.test(order.at(-1)?.name ?? ""),
    `keyboard: the sound control is reached last (${order.at(-1)?.name})`,
  );
  await key("Tab", "Tab", 9);
  await sleep(150);
  await key("Tab", "Tab", 9, true);
  await sleep(150);
  check(
    /sound|audio|mute/i.test(
      (await ev(`document.activeElement?.getAttribute('aria-label') ?? ''`)) ??
        "",
    ),
    "keyboard: no trap (focus leaves the page and comes back with Shift+Tab)",
  );
  // Focus the first kingdom, screenshot the ring and the lifted island.
  await ev(
    `document.querySelector('[data-marker="whispering-wilds"] button').focus()`,
  );
  await key("Tab", "Tab", 9);
  await key("Tab", "Tab", 9, true);
  await sleep(600);
  await shot("keyboard-focus-1920.png");

  // ── 3. Readable text ──────────────────────────────────────────────────────
  await ev(
    `document.querySelector('[data-marker="clockwork-crypt"] button').focus()`,
  );
  await sleep(500);
  const text = await ev(
    `(() => { const out = []; const walk = (el) => { for (const c of el.children) walk(c); const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (own && el.offsetParent !== null && !el.closest('.sr-only')) out.push([el.textContent.trim().slice(0, 30), parseFloat(getComputedStyle(el).fontSize)]) }; walk(document.querySelector('[data-atlas]')); return out })()`,
  );
  const small = text.filter(([, s]) => s < 14);
  check(
    small.length === 0,
    `text: every visible text is 14 px or larger (smallest ${Math.min(...text.map((t) => t[1]))} px${small.length ? "; " + small.map((s) => s.join(" ")).join(", ") : ""})`,
  );
  const contrast = await ev(
    `(() => { const lum = (c) => { const [r, g, b] = c.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }; const p = document.getElementById('atlas-panel'); const bg = lum(getComputedStyle(p).backgroundColor); return [...p.querySelectorAll('h2, p, span')].filter((e) => e.textContent.trim()).map((e) => { const fg = lum(getComputedStyle(e).color); const r = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05); return [e.textContent.trim().slice(0, 24), +r.toFixed(1)] }) })()`,
  );
  check(
    contrast.every(([, r]) => r >= 4.5),
    `contrast: all panel text at least 4.5:1 (lowest ${Math.min(...contrast.map((c) => c[1]))}:1)`,
  );

  // ── 4. Reduced motion ─────────────────────────────────────────────────────
  await load(1920, 1080, {
    media: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  const rm = await ev(
    `({ infinite: document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === 'running').length, animClasses: document.querySelectorAll('[data-atlas-world] [class*="animate-"]').length, cam: getComputedStyle(document.querySelector('[data-atlas-stage]')).getPropertyValue('--cam-s') })`,
  );
  check(
    rm.infinite === 0 && rm.animClasses === 0,
    `reduced motion: no looping animation runs (${rm.infinite} running, ${rm.animClasses} classes)`,
  );
  const [rx, ry] = await ev(
    `(() => { const r = document.querySelector('[data-marker="hollow-hearth"] button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`,
  );
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: rx, y: ry });
  await sleep(500);
  const lift = await ev(
    `({ transform: getComputedStyle(document.querySelector('[data-kingdom="hollow-hearth"][data-lit] [data-island]')).transform, outline: getComputedStyle(document.querySelector('[data-kingdom="hollow-hearth"][data-lit] [data-layer="land"]')).filter })`,
  );
  check(
    lift.transform === "none" && lift.outline.includes("drop-shadow"),
    `reduced motion: hover shows the outline but the island does not move (${lift.transform})`,
  );
  await shot("reduced-motion-hover-1920.png");

  // ── 5. Forced colours (Windows high contrast) ─────────────────────────────
  await load(1920, 1080, {
    media: [{ name: "forced-colors", value: "active" }],
  });
  await ev(
    `document.querySelector('[data-marker="midnight-athenaeum"] button').focus()`,
  );
  await key("Tab", "Tab", 9);
  await key("Tab", "Tab", 9, true);
  await sleep(500);
  const fc = await ev(
    `(() => { const a = document.activeElement; const cs = getComputedStyle(a); return { outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, name: a.getAttribute('aria-label') } })()`,
  );
  note(
    `forced colours: focused "${fc.name}" outline ${fc.outlineStyle} ${fc.outlineWidth} ${fc.outlineColor}`,
  );
  check(
    fc.outlineStyle !== "none" && parseFloat(fc.outlineWidth) > 0,
    "forced colours: the focused kingdom keeps a visible system outline",
  );
  await shot("forced-colors-focus-1920.png");

  // ── 6. 200% browser zoom (a 1920 × 1080 screen at 200% is a 960 × 540 window) ──
  await load(960, 540, { dsf: 2 });
  const z = await ev(
    `(() => { const d = document.querySelector('[data-atlas-dock]'); return { tools: !!document.querySelector('[data-map-tools]'), dockScrolls: getComputedStyle(d).overflowY, overflowX: document.documentElement.scrollWidth > innerWidth } })()`,
  );
  check(
    z.tools && !z.overflowX && z.dockScrolls === "auto",
    `200% zoom: map tools offered, no sideways scrolling, dock scrolls if needed (${JSON.stringify(z)})`,
  );
  await shot("zoom-200-960x540.png");

  // ── 7. Touch targets on the smallest phone ────────────────────────────────
  await load(360, 640, { dsf: 2, mobile: true });
  const targets = await ev(
    `[...document.querySelectorAll('[data-atlas] button')].filter((b) => b.offsetParent !== null).map((b) => { const r = b.getBoundingClientRect(); return [b.getAttribute('aria-label') || b.textContent.trim(), Math.round(r.width), Math.round(r.height)] })`,
  );
  const tiny = targets.filter(([, w, h]) => w < 44 || h < 44);
  check(
    tiny.length === 0,
    `touch: every button on a 360 × 640 phone is at least 44 × 44 px (${targets.length} buttons${tiny.length ? "; too small: " + tiny.map((t) => t.join(" ")).join(", ") : ""})`,
  );
  await shot("phone-360x640.png");
} finally {
  ws?.close();
  edge.kill();
  await sleep(1500);
  rmSync(profile, { recursive: true, force: true });
}
console.log(lines.join("\n"));
console.log(fails.length ? `${fails.length} FAILED` : "ALL PASSED");
process.exitCode = fails.length ? 1 : 0;
