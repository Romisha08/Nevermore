// Temporary: close-up comparison sheet of the background removal (review only).
// Each row: original crop | processed over the hall wall (#241D42) | processed over bright green.
import { readFileSync, writeFileSync } from 'node:fs'
import { decodePng, encodePng } from './png.mjs'

const orig = decodePng(readFileSync('src/assets/characters/morrow.png'))
const proc = decodePng(readFileSync('.verify/morrow/morrow-transparent.png'))
const W = orig.width

const ROWS = [
  { name: 'lace hem (left)', x: 230, y: 980, w: 260, h: 200, scale: 3 },
  { name: 'lace hem (right)', x: 760, y: 960, w: 260, h: 200, scale: 3 },
  { name: 'hat-tip moon and star charm', x: 330, y: 120, w: 130, h: 130, scale: 4 },
  { name: 'hat band charm', x: 440, y: 290, w: 110, h: 130, scale: 4 },
  { name: 'left arm and purple rim', x: 225, y: 580, w: 130, h: 150, scale: 4 },
  { name: 'right arm and hat brim', x: 880, y: 420, w: 160, h: 200, scale: 3 },
]
const GAP = 12
const BACKS = [null, [0x24, 0x1d, 0x42], [0x40, 0xd0, 0x40]]

const sheetW = Math.max(...ROWS.map((r) => r.w * r.scale)) * 3 + GAP * 4
const sheetH = ROWS.reduce((s, r) => s + r.h * r.scale + GAP, GAP)
const sheet = Buffer.alloc(sheetW * sheetH * 4)
for (let i = 0; i < sheetW * sheetH; i++) { sheet[i * 4] = 13; sheet[i * 4 + 1] = 10; sheet[i * 4 + 2] = 26; sheet[i * 4 + 3] = 255 }

let top = GAP
for (const row of ROWS) {
  const cw = row.w * row.scale, ch = row.h * row.scale
  BACKS.forEach((back, col) => {
    const left = GAP + col * (cw + GAP)
    for (let sy = 0; sy < ch; sy++) for (let sx = 0; sx < cw; sx++) {
      const ox = row.x + Math.floor(sx / row.scale), oy = row.y + Math.floor(sy / row.scale)
      const si = (oy * W + ox) * 4
      const di = ((top + sy) * sheetW + left + sx) * 4
      if (back === null) {
        sheet[di] = orig.rgba[si]; sheet[di + 1] = orig.rgba[si + 1]; sheet[di + 2] = orig.rgba[si + 2]
      } else {
        const a = proc.rgba[si + 3] / 255
        for (let k = 0; k < 3; k++) sheet[di + k] = Math.round(proc.rgba[si + k] * a + back[k] * (1 - a))
      }
    }
  })
  top += ch + GAP
}
writeFileSync('.verify/morrow/closeups.png', encodePng(sheetW, sheetH, sheet))
console.log(`wrote .verify/morrow/closeups.png ${sheetW}x${sheetH}`)
console.log(ROWS.map((r) => r.name).join(' | '))

// A whole-character view over bright green at half size, to show any leftover background anywhere.
const half = Math.floor(W / 2)
const full = Buffer.alloc(half * half * 4)
for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
  let rr = 0, gg = 0, bb = 0
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const si = ((y * 2 + dy) * W + x * 2 + dx) * 4
    const a = proc.rgba[si + 3] / 255
    rr += proc.rgba[si] * a + 0x40 * (1 - a); gg += proc.rgba[si + 1] * a + 0xd0 * (1 - a); bb += proc.rgba[si + 2] * a + 0x40 * (1 - a)
  }
  const di = (y * half + x) * 4
  full[di] = Math.round(rr / 4); full[di + 1] = Math.round(gg / 4); full[di + 2] = Math.round(bb / 4); full[di + 3] = 255
}
writeFileSync('.verify/morrow/full-on-green.png', encodePng(half, half, full))
console.log('wrote .verify/morrow/full-on-green.png')
