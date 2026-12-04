// Scratch: sample the entrance overlay's computed opacity in real time.
import { spawn } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const PORT = 9336
const profile = resolve('.verify/edge-cdp-probe')
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${String(PORT)}`, `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
let url
for (let i = 0; i < 60 && !url; i++) {
  try {
    url = (await (await fetch(`http://127.0.0.1:${String(PORT)}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl
  } catch {
    /* not up yet */
  }
  await sleep(250)
}
const ws = new WebSocket(url)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
  }
})
const send = (method, params = {}) =>
  new Promise((r) => {
    const id = ++seq
    pending.set(id, r)
    ws.send(JSON.stringify({ id, method, params }))
  })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: 'http://localhost:4173/realm/midnight-athenaeum' })
const out = []
const t0 = Date.now()
while (Date.now() - t0 < 4000) {
  const v = await evaluate(`JSON.stringify((() => {
    const root = document.querySelector('[data-book-opens]');
    if (!root) return { root: false, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
    const veil = root.firstElementChild; const book = document.querySelector('[data-entrance-book]');
    return { mode: root.getAttribute('data-book-opens'), veil: getComputedStyle(veil).opacity, book: getComputedStyle(book).opacity, bookInline: book.style.opacity, anims: document.getAnimations().length, perf: Math.round(performance.now()) };
  })())`)
  out.push(`${String(Date.now() - t0)} ${String(v)}`)
  await sleep(60)
}
writeFileSync('.verify/probe.txt', out.join('\n') + '\n')
ws.close()
edge.kill()
await sleep(1000)
rmSync(profile, { recursive: true, force: true })
