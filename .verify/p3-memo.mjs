// Scratch: swap the layer components in WildsEnvironment.tsx's JSX for their memoised names.
import { readFileSync, writeFileSync } from 'node:fs'

const file = 'src/realms/WhisperingWilds/components/WildsEnvironment.tsx'
let src = readFileSync(file, 'utf8')
const [head, body] = src.split('export function WildsEnvironment')
const swaps = [
  ['<TreeLayer', '<Tree'],
  ['<FarForest', '<Far'],
  ['<MidLayer', '<Mid'],
  ['<StoneTrail', '<Trail'],
  ['<Lanterns', '<Trunks'],
  ['<Foreground />', '<Front />'],
  ['<ActivityLocation', '<Location'],
]
let out = body
for (const [a, b] of swaps) {
  if (!out.includes(a)) throw new Error(`missing ${a}`)
  out = out.replaceAll(a, b)
}
src = `${head}export function WildsEnvironment${out}`
writeFileSync(file, src)
console.log('ok')
