// Temporary: 3x crop of Morrow in the landscape hall preview (review only).
import { readFileSync, writeFileSync } from 'node:fs'
import { decodePng, encodePng } from './png.mjs'

const shot = decodePng(readFileSync('.verify/morrow/hall-landscape.png'))
const X = 170, Y = 240, CW = 220, CH = 270, S = 3
const out = Buffer.alloc(CW * S * CH * S * 4)
for (let y = 0; y < CH * S; y++) for (let x = 0; x < CW * S; x++) {
  const si = ((Y + Math.floor(y / S)) * shot.width + X + Math.floor(x / S)) * 4
  const di = (y * CW * S + x) * 4
  out[di] = shot.rgba[si]; out[di + 1] = shot.rgba[si + 1]; out[di + 2] = shot.rgba[si + 2]; out[di + 3] = 255
}
writeFileSync('.verify/morrow/hall-zoom.png', encodePng(CW * S, CH * S, out))
console.log('wrote .verify/morrow/hall-zoom.png')
