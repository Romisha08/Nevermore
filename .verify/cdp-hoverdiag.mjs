// Diagnoses long frames on hover: per round of six hovers, how many frames exceed 50 ms,
// with the island outline filter on, then with it disabled by an injected style.
import { spawn } from 'node:child_process'
import { rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const PORT = 9340
const profile = resolve('.verify/edge-cdp-diag')
const IDS = ['whispering-wilds', 'midnight-athenaeum', 'clockwork-crypt', 'thornveil-conservatory', 'peculiar-atelier', 'hollow-hearth']
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
let ws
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  for (const variant of ['filter-on', 'filter-off', 'no-panel', 'filter-on-again']) {
    await send('Page.navigate', { url: 'about:blank' })
    await sleep(300)
    await send('Page.navigate', { url: 'http://localhost:4173/atlas' })
    await sleep(6000)
    if (variant === 'filter-off') await ev(`document.head.insertAdjacentHTML('beforeend', '<style>[data-layer=land]{filter:none!important}</style>')`)
    if (variant === 'no-panel') await ev(`document.head.insertAdjacentHTML('beforeend', '<style>[data-atlas-dock]{display:none!important}</style>')`)
    const rounds = []
    for (let r = 0; r < 3; r++) {
      await ev(`window.__d = []; window.__run = true; (() => { let last = performance.now(); const tick = (t) => { window.__d.push(t - last); last = t; if (window.__run) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })(); 1`)
      for (const id of IDS) {
        const [x, y] = await ev(`(() => { const b = document.querySelector('[data-marker="${id}"] button').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] })()`)
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
        await sleep(450)
      }
      const d = await ev('window.__run = false; window.__d')
      rounds.push({ over50: d.filter((x) => x > 50).length, max: Math.round(Math.max(...d)) })
    }
    console.log(variant, JSON.stringify(rounds))
  }
} finally {
  ws?.close()
  edge.kill()
  await sleep(1500)
  rmSync(profile, { recursive: true, force: true })
}
