// Temporary: read a PNG's header (size, colour type) and whether it has real transparency.
import { readFileSync, statSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

const path = process.argv[2]
const png = readFileSync(path)
const sig = png.subarray(0, 8).toString('hex')
console.log(`file: ${path}  ${(statSync(path).size / 1024).toFixed(1)} KB`)
console.log(`signature ok: ${sig === '89504e470d0a1a0a'}`)
const width = png.readUInt32BE(16)
const height = png.readUInt32BE(20)
const bitDepth = png[24]
const colourType = png[25]
const interlace = png[28]
console.log(`size: ${width} x ${height}  ratio ${(width / height).toFixed(4)}  bitDepth ${bitDepth}  colourType ${colourType}  interlace ${interlace}`)

// Walk chunks; collect IDAT and note tRNS.
let offset = 8
const idat = []
let hasTrns = false
while (offset < png.length) {
  const len = png.readUInt32BE(offset)
  const type = png.subarray(offset + 4, offset + 8).toString('ascii')
  if (type === 'IDAT') idat.push(png.subarray(offset + 8, offset + 8 + len))
  if (type === 'tRNS') hasTrns = true
  offset += 12 + len
}
console.log(`tRNS chunk: ${hasTrns}`)

if (colourType === 6 && bitDepth === 8 && interlace === 0) {
  // Decode RGBA rows (with PNG filters) and measure alpha.
  const raw = inflateSync(Buffer.concat(idat))
  const bpp = 4
  const stride = width * bpp
  const out = Buffer.alloc(height * stride)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0
      const b = y > 0 ? out[(y - 1) * stride + x] : 0
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0
      let v = src[x]
      if (filter === 1) v += a
      else if (filter === 2) v += b
      else if (filter === 3) v += (a + b) >> 1
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      out[y * stride + x] = v & 0xff
    }
  }
  let transparent = 0
  let minX = width, maxX = -1, minY = height, maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = out[y * stride + x * 4 + 3]
      if (alpha === 0) transparent++
      if (alpha > 16) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  const corners = [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]].map(([x, y]) => out[y * stride + x * 4 + 3])
  console.log(`fully transparent pixels: ${((transparent / (width * height)) * 100).toFixed(1)}%`)
  console.log(`corner alphas: ${corners.join(', ')}`)
  console.log(`visible character box: x ${minX}-${maxX}, y ${minY}-${maxY}  (${maxX - minX + 1} x ${maxY - minY + 1})`)
} else {
  console.log('alpha decode skipped (not 8-bit RGBA, non-interlaced)')
}
