// Scratch: Whispering Wilds review screenshots through the DevTools protocol.
//   node .verify/cdp-wilds.mjs <outDir> <name>:<W>x<H>[:<activity-id>|:focus-start] ...
// Needs `npm run preview` on port 4173. Writes <outDir>/report.txt as well.
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const [outDir, ...shots] = process.argv.slice(2)
const PORT = 9334
const profile = resolve('.verify/edge-wilds')
mkdirSync(outDir, { recursive: true })
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })

async function target() {
  for (let i = 0; i < 80; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch {
      /* not up yet */
    }
    await sleep(250)
  }
  throw new Error('Edge did not start')
}

const ws = new WebSocket(await target())
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg)
    pending.delete(msg.id)
  }
})
const send = (method, params = {}) =>
  new Promise((r) => {
    const id = ++seq
    pending.set(id, r)
    ws.send(JSON.stringify({ id, method, params }))
  })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value

const CLIP = `JSON.stringify((() => {
  const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
  const inside = (b) => b && b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight
  const parts = { back: box('[data-back-to-atlas]'), toolbar: box('[data-realm-toolbar]'), lanterns: box('[data-lanterns]'), tray: box('nav[aria-label="Things to do here"]'), board: box('[data-wilds-board]'), bar: box('[data-activity-bar]') }
  return { viewport: [innerWidth, innerHeight], clipped: Object.entries(parts).filter(([, b]) => b && !inside(b)).map(([k]) => k), parts }
})())`

const report = []
for (const spec of shots) {
  const [name, size, action = ''] = spec.split(':')
  const [width, height] = size.split('x').map(Number)
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: 'http://localhost:4173/realm/whispering-wilds' })
  for (let i = 0; i < 80 && !(await evaluate(`!!document.querySelector('[data-realm="whispering-wilds"]')`)); i++) await sleep(250)
  await sleep(500)
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))`)
  await sleep(2400)
  if (action === 'focus-start') {
    await evaluate(`document.querySelector('[data-hotspot="lost-forest-paths"]').focus()`)
    await sleep(500)
  } else if (action) {
    await evaluate(`document.querySelector('[data-tray="${action}"]').click()`)
    for (let i = 0; i < 40 && !(await evaluate(`!!document.querySelector('[data-activity-view]')`)); i++) await sleep(250)
    await sleep(1600)
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(shot.result.data, 'base64'))
  report.push(`${name} ${size} ${action} ${await evaluate(CLIP)}`)
}
writeFileSync(join(outDir, 'report.txt'), report.join('\n') + '\n')
ws.close()
edge.kill()
await sleep(1500)
rmSync(profile, { recursive: true, force: true })
console.log(report.join('\n'))
