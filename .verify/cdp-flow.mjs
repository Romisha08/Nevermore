// Atlas interaction check in headless Edge through the DevTools protocol (Node built-ins only).
// For each viewport: screenshot idle, click a kingdom (real mouse events), screenshot the panel,
// press Enter, and record where the app navigates. On phones also open the kingdom picker.
// node .verify/cdp-flow.mjs <outDir> <name:WxH> ...
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const [outDir, ...specs] = process.argv.slice(2)
const PORT = 9335
const profile = resolve('.verify/edge-cdp-flow')
mkdirSync(outDir, { recursive: true })
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })

let ws
const report = []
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
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value
  const shot = async (file) => writeFileSync(join(outDir, file), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))
  const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }) }
  const centre = (sel) => evaluate(`(() => { const r = document.querySelector(${JSON.stringify(sel)})?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2, r.width] : null })()`)

  for (const spec of specs) {
    const [name, size] = spec.split(':')
    const [width, height] = size.split('x').map(Number)
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    // A fresh child each time: clear saved progress, then load the Atlas.
    await send('Page.navigate', { url: 'http://localhost:4173/atlas' })
    await sleep(800)
    await evaluate('localStorage.clear()')
    await send('Page.navigate', { url: 'http://localhost:4173/atlas' })
    for (let i = 0; i < 60; i++) {
      await sleep(250)
      const ok = await evaluate(`(() => { const imgs = [...document.querySelectorAll('[data-atlas-world] img')]; return imgs.length > 40 && imgs.every((i) => i.complete && i.naturalWidth > 0) && !document.querySelector('[data-layer="emblem"]') })()`)
      if (ok) break
    }
    await sleep(2600)
    await shot(`${name}-1-welcome.png`)
    const welcome = await evaluate(`document.querySelector('[data-morrow-dialogue] p + p')?.textContent ?? ''`)

    const target = '[data-marker="clockwork-crypt"] button'
    const [cx, cy, hit] = await centre(target)
    await click(cx, cy)
    await sleep(700)
    await shot(`${name}-2-selected.png`)
    const panel = await evaluate(`(() => { const p = document.getElementById('atlas-panel'); return p ? { heading: p.querySelector('h2')?.textContent, status: p.querySelector('[data-panel-status]')?.textContent, buttons: [...p.querySelectorAll('button')].map((b) => [b.textContent, Math.round(b.getBoundingClientRect().height)]) } : null })()`)
    const expanded = await evaluate(`document.querySelector(${JSON.stringify(target)}).getAttribute('aria-expanded')`)
    const visitedBefore = await evaluate(`JSON.parse(localStorage.getItem('nevermore-progress') ?? '{}')?.state?.realms?.['clockwork-crypt']?.visited ?? false`)

    let picker = null
    if (width < 700) {
      const kb = await centre('button[aria-label="Kingdoms"]')
      if (kb) {
        await click(kb[0], kb[1])
        await sleep(400)
        await shot(`${name}-3-picker.png`)
        picker = await evaluate(`[...document.querySelectorAll('[data-pick]')].map((b) => b.getAttribute('data-pick'))`)
        await click(kb[0], kb[1])
        await sleep(300)
      }
    }

    const enter = await evaluate(`(() => { const b = [...document.querySelectorAll('#atlas-panel button')].find((x) => x.textContent === 'Enter'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })()`)
    let path = null
    let visitedAfter = null
    if (enter) {
      await click(enter[0], enter[1])
      await sleep(250)
      await shot(`${name}-4-travelling.png`)
      await sleep(900)
      path = await evaluate('location.pathname')
      visitedAfter = await evaluate(`JSON.parse(localStorage.getItem('nevermore-progress') ?? '{}')?.state?.realms?.['clockwork-crypt']?.visited ?? false`)
    }
    report.push(JSON.stringify({ name, width, height, welcome, hitPx: Math.round(hit), expanded, panel, visitedBeforeEnter: visitedBefore, picker, pathAfterEnter: path, visitedAfterEnter: visitedAfter }))
  }
} finally {
  ws?.close()
  edge.kill()
  await sleep(1500)
  rmSync(profile, { recursive: true, force: true })
}
console.log(report.join('\n'))
