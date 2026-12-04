// Temporary: describe the baked-in checkerboard in the original Morrow PNG (read-only).
import { readFileSync } from 'node:fs'
import { decodePng } from './png.mjs'

const SRC = 'src/assets/characters/morrow.png'
const { width, height, rgba } = decodePng(readFileSync(SRC))
const px = (x, y) => { const i = (y * width + x) * 4; return [rgba[i], rgba[i + 1], rgba[i + 2]] }
const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')

console.log(`size ${width}x${height}`)

// Colour histogram of the top-left 200x200 corner (pure background there).
const hist = new Map()
for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) {
  const c = px(x, y); const k = hex(c)
  hist.set(k, (hist.get(k) ?? 0) + 1)
}
const top = [...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
console.log('corner colours (top 12):', top.map(([k, n]) => `${k}:${n}`).join('  '))

// Square size: walk row 5 and record runs of light vs dark.
function runs(y) {
  const out = []; let last = null; let len = 0
  for (let x = 0; x < 400; x++) {
    const v = px(x, y)[0] > 230 ? 'L' : 'D'
    if (v === last) len++
    else { if (last) out.push(`${last}${len}`); last = v; len = 1 }
  }
  out.push(`${last}${len}`)
  return out.join(' ')
}
console.log('row 5 runs:', runs(5))
console.log('row 60 runs:', runs(60))
// Column runs
const colRuns = []; { let last = null, len = 0
  for (let y = 0; y < 400; y++) { const v = px(5, y)[0] > 230 ? 'L' : 'D'; if (v === last) len++; else { if (last) colRuns.push(`${last}${len}`); last = v; len = 1 } }
  colRuns.push(`${last}${len}`) }
console.log('col 5 runs:', colRuns.join(' '))

// Sample the four corners and the middle of each edge.
for (const [x, y] of [[10, 10], [1243, 10], [10, 1243], [1243, 1243], [627, 3], [3, 627], [1250, 627], [627, 1250]]) {
  console.log(`(${x},${y}) ${hex(px(x, y))}`)
}
