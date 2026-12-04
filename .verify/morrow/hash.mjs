// Temporary: SHA-256 and size of the original Morrow PNG (read-only).
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'

const SRC = 'src/assets/characters/morrow.png'
const buf = readFileSync(SRC)
console.log(`${SRC}  ${statSync(SRC).size} bytes  mtime ${statSync(SRC).mtime.toISOString()}`)
console.log(`sha256 ${createHash('sha256').update(buf).digest('hex')}`)
