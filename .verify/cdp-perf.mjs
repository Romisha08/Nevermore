// Spec 03 task F2: Atlas performance in headless Edge (DevTools protocol, Node built-ins only).
// node .verify/cdp-perf.mjs <out.json> [--no-webgl]
// Measures, per mode: first contentful paint, time until all art is drawn, frame times over
// 10 s of idle and 10 s of hovering, hover-to-details latency, DOM nodes, running animations,
// which sea is drawn, and (once) heap growth over 60 s of use.
import { spawn } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const [outFile, ...flags] = process.argv.slice(2)
const noWebgl = flags.includes('--no-webgl')
const PORT = noWebgl ? 9338 : 9337
const profile = resolve(`.verify/edge-cdp-perf${noWebgl ? '-nogl' : ''}`)
const IDS = ['whispering-wilds', 'midnight-athenaeum', 'clockwork-crypt', 'thornveil-conservatory', 'peculiar-atelier', 'hollow-hearth']
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', ...(noWebgl ? ['--disable-webgl', '--disable-3d-apis'] : []), 'about:blank'], { stdio: 'ignore' })

const MODES = noWebgl
  ? [{ name: 'webgl-off', throttle: 1 }, { name: 'webgl-off-cpu4x', throttle: 4 }]
  : [
      { name: 'full', throttle: 1 },
      { name: 'full-1280x720', throttle: 1, size: [1280, 720] },
      { name: 'full-cpu4x', throttle: 4 },
      { name: 'full-cpu6x', throttle: 6, longIdle: true },
      { name: 'lite', throttle: 1, query: 'atlasDetail=lite' },
      { name: 'lite-cpu6x', throttle: 6, query: 'atlasDetail=lite' },
      { name: 'reduced-motion', throttle: 1, reduced: true },
    ]

let ws
const results = { browser: null, renderer: null, modes: [], heap: null }
try {
  let url
  for (let i = 0; i < 60 && !url; i++) {
    try { url = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl } catch { /* starting */ }
    if (!url) await sleep(250)
  }
  ws = new WebSocket(url)
  await new Promise((r) => ws.addEventListener('open', r, { once: true }))
  let seq = 0
  const pending = new Map()
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } })
  const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })) })
  const ev = async (expression, awaitPromise = false) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise })).result?.result?.value

  results.browser = (await send('Browser.getVersion')).result?.product
  // Which GPU path this browser offers (a throwaway canvas on a blank page, released on navigation).
  results.renderer = await ev(`(() => { const gl = document.createElement('canvas').getContext('webgl'); if (!gl) return 'no WebGL'; const i = gl.getExtension('WEBGL_debug_renderer_info'); const r = i ? gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : 'unknown'; gl.getExtension('WEBGL_lose_context')?.loseContext(); return r })()`)

  const FRAMES = (ms) => `new Promise((done) => { const d = []; let last = performance.now(); const end = last + ${ms}; const tick = (t) => { d.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else done(d) }; requestAnimationFrame(tick) })`
  const stats = (d) => {
    const s = [...d].sort((a, b) => a - b)
    const q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]
    return { frames: d.length, medianMs: +q(0.5).toFixed(2), p95Ms: +q(0.95).toFixed(2), maxMs: +s[s.length - 1].toFixed(1), over50ms: d.filter((x) => x > 50).length, fps: +(1000 / q(0.5)).toFixed(1) }
  }
  const centre = (id) => ev(`(() => { const r = document.querySelector('[data-marker="${id}"] button').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`)
  const state = () => ev(`({ sea: document.querySelector('[data-sea]')?.dataset.sea, canvas: !!document.querySelector('[data-sea-canvas]'), nodes: document.querySelectorAll('[data-atlas] *').length, imgs: document.querySelectorAll('[data-atlas-world] img').length, infiniteAnimations: document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === 'running').length, allAnimations: document.getAnimations().length, camS: getComputedStyle(document.querySelector('[data-atlas-stage]')).getPropertyValue('--cam-s') })`)

  for (const mode of MODES) {
    const [w, h] = mode.size ?? [1920, 1080]
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: mode.reduced ? 'reduce' : 'no-preference' }] })
    await send('Emulation.setCPUThrottlingRate', { rate: mode.throttle })
    await send('Page.navigate', { url: 'about:blank' })
    await sleep(300)
    const t0 = Date.now()
    await send('Page.navigate', { url: `http://localhost:4173/atlas${mode.query ? '?' + mode.query : ''}` })
    let artMs = null
    for (let i = 0; i < 240; i++) {
      await sleep(100)
      if (await ev(`(() => { const imgs = [...document.querySelectorAll('[data-atlas-world] img')]; return imgs.length > 40 && imgs.every((i) => i.complete && i.naturalWidth > 0) && !document.querySelector('[data-layer="emblem"]') })()`)) { artMs = Date.now() - t0; break }
    }
    const paint = await ev(`Object.fromEntries(performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]))`)
    const controlsMs = await ev(`(() => { const n = performance.getEntriesByType('navigation')[0]; return Math.round(performance.now()) })()`)
    void controlsMs
    await sleep(mode.longIdle ? 3000 : 2500)
    const idle = stats(await ev(FRAMES(10_000), true))
    // Hover: move between kingdoms while sampling; time from each move to the details being in the DOM and painted.
    const latencies = []
    const hoverFrames = ev(FRAMES(10_000), true)
    for (let round = 0; round < 3; round++) {
      for (const id of IDS) {
        const [x, y] = await centre(id)
        await ev(`window.__t = performance.now(); window.__lat = new Promise((done) => { const check = () => { if (document.querySelector('#atlas-panel[data-kingdom-panel="${id}"]')) requestAnimationFrame(() => done(performance.now() - window.__t)); else requestAnimationFrame(check) }; check() }); 1`)
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
        latencies.push(await ev('window.__lat', true))
        await sleep(450)
      }
    }
    const hover = stats(await hoverFrames)
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: w - 20, y: h / 2 })
    if (mode.longIdle) await sleep(12_000)
    const s = await state()
    const sortedLat = [...latencies].sort((a, b) => a - b)
    results.modes.push({ mode: mode.name, viewport: `${w}x${h}`, cpuThrottle: mode.throttle, reducedMotion: !!mode.reduced, firstContentfulPaintMs: paint['first-contentful-paint'] ?? null, allArtDrawnMs: artMs, idle, hover, hoverToDetailsMs: { median: +sortedLat[Math.floor(sortedLat.length / 2)].toFixed(1), max: +sortedLat[sortedLat.length - 1].toFixed(1) }, end: s })
    console.log(JSON.stringify(results.modes.at(-1)))
  }

  if (!noWebgl) {
    // Heap: 60 s of normal use (hovering across kingdoms), garbage collected before and after.
    await send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url: 'http://localhost:4173/atlas' })
    await sleep(6000)
    await send('HeapProfiler.enable')
    const heap = async () => { await send('HeapProfiler.collectGarbage'); await sleep(300); return (await ev('performance.memory?.usedJSHeapSize ?? 0')) }
    const before = await heap()
    const end = Date.now() + 60_000
    let i = 0
    while (Date.now() < end) {
      const [x, y] = await centre(IDS[i++ % 6])
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await sleep(400)
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1900, y: 540 })
      await sleep(300)
    }
    const after = await heap()
    results.heap = { usedBeforeMB: +(before / 1048576).toFixed(2), usedAfter60sMB: +(after / 1048576).toFixed(2), hovers: i }
    console.log(JSON.stringify(results.heap))
  }
} finally {
  ws?.close()
  edge.kill()
  await sleep(1500)
  rmSync(profile, { recursive: true, force: true })
}
writeFileSync(outFile, JSON.stringify(results, null, 1))
