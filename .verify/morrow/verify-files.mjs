// Temporary: confirm the integrated copy equals the approved staging file and the original is untouched.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'

const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex')
const ORIGINAL = 'src/assets/characters/morrow.png'
const STAGED = '.verify/morrow/morrow-transparent.png'
const COPY = 'src/assets/characters/morrow-transparent.png'
const ORIGINAL_SHA = '951b4ca90f6343788dd55b19085b925a9bbe3370271651df78349219560aacc6'

let failures = 0
const check = (label, ok, detail = '') => {
  if (!ok) failures++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`)
}

check('original morrow.png unchanged (sha256)', sha(ORIGINAL) === ORIGINAL_SHA, sha(ORIGINAL).slice(0, 16))
check('original morrow.png size unchanged', statSync(ORIGINAL).size === 1639506, `${statSync(ORIGINAL).size} bytes`)
check('morrow-transparent.png exists', existsSync(COPY))
if (existsSync(COPY)) {
  check('copy is byte-identical to the approved staging file', sha(COPY) === sha(STAGED), sha(COPY).slice(0, 16))
  const png = readFileSync(COPY)
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), depth = png[24], type = png[25]
  check('copy is 8-bit RGBA (real transparency)', depth === 8 && type === 6, `depth ${depth}, colour type ${type}`)
  check('copy keeps the original 1254×1254 canvas', w === 1254 && h === 1254, `${w}×${h}`)
  console.log(`      ${(statSync(COPY).size / 1024).toFixed(1)} KB`)
}
console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`)
process.exit(failures === 0 ? 0 : 1)
