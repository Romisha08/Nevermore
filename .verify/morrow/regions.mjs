// Temporary: find background-like regions in the original (read-only) and sample key details.
import { readFileSync } from 'node:fs'
import { decodePng } from './png.mjs'

const { width: W, height: H, rgba } = decodePng(readFileSync('src/assets/characters/morrow.png'))
const at = (x, y) => { const i = (y * W + x) * 4; return [rgba[i], rgba[i + 1], rgba[i + 2]] }
const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')

// Background candidate: near-neutral and bright.
const NEUTRAL = 8, MIN_LIGHT = 185
const isBg = (x, y) => { const [r, g, b] = at(x, y); return Math.max(r, g, b) - Math.min(r, g, b) <= NEUTRAL && Math.min(r, g, b) >= MIN_LIGHT }

const label = new Int32Array(W * H).fill(-1)
const comps = []
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (label[y * W + x] !== -1 || !isBg(x, y)) continue
  const id = comps.length
  const stack = [[x, y]]; label[y * W + x] = id
  let n = 0, minX = x, maxX = x, minY = y, maxY = y, border = false
  while (stack.length) {
    const [cx, cy] = stack.pop(); n++
    if (cx === 0 || cy === 0 || cx === W - 1 || cy === H - 1) border = true
    minX = Math.min(minX, cx); maxX = Math.max(maxX, cx); minY = Math.min(minY, cy); maxY = Math.max(maxY, cy)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
      const k = ny * W + nx
      if (label[k] === -1 && isBg(nx, ny)) { label[k] = id; stack.push([nx, ny]) }
    }
  }
  comps.push({ id, n, minX, maxX, minY, maxY, border })
}
const borderPx = comps.filter((c) => c.border).reduce((s, c) => s + c.n, 0)
console.log(`background candidates: ${comps.length} regions; border-connected pixels ${borderPx} (${((borderPx / (W * H)) * 100).toFixed(1)}%)`)
const enclosed = comps.filter((c) => !c.border && c.n >= 4).sort((a, b) => b.n - a.n)
console.log(`enclosed regions (>=4 px): ${enclosed.length}`)
for (const c of enclosed.slice(0, 40)) console.log(`  ${c.n} px  x ${c.minX}-${c.maxX}  y ${c.minY}-${c.maxY}`)
const tiny = comps.filter((c) => !c.border && c.n < 4).length
console.log(`enclosed regions <4 px: ${tiny}`)

// Sample key details
const samples = {
  'eye highlight L': [520, 548], 'eye highlight R': [765, 550],
  'moon charm (hat tip)': [365, 190], 'moon charm (band)': [470, 375], 'star charm': [512, 380],
  'cheek': [470, 620], 'fang': [608, 630],
  'hat brim edge': [230, 440], 'body rim L': [262, 640], 'arm rim R': [985, 640],
  'lace hem': [600, 1140], 'lace hem 2': [900, 1080],
}
for (const [name, [x, y]] of Object.entries(samples)) {
  const c = at(x, y)
  console.log(`${name.padEnd(22)} (${x},${y}) ${hex(c)}  bg-like: ${isBg(x, y)}  label ${label[y * W + x]}`)
}

// Horizontal profile across the left body edge at y=700, to see how soft the edge is.
const row = []
for (let x = 225; x < 275; x++) row.push(hex(at(x, 700)))
console.log('edge profile y=700 x225-274:', row.join(' '))
const row2 = []
for (let y = 1130; y < 1185; y++) row2.push(hex(at(640, y)))
console.log('hem profile x=640 y1130-1184:', row2.join(' '))
