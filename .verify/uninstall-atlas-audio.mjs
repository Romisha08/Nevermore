// Removes the five Atlas sounds from public/audio, only where they are byte-identical to the pending originals.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

const FILES = ['atlas/atlas-theme.wav', 'atlas/sea-night.wav', 'atlas/wind-chimes.wav', 'sfx/ui/realm-select.wav', 'sfx/ui/realm-enter.wav']
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex')
let failed = false
for (const rel of FILES) {
  const src = join('.verify/atlas-audio-pending', rel)
  const dst = join('public/audio', rel)
  if (!existsSync(dst)) { console.log('absent  ', dst); continue }
  if (!existsSync(src) || sha(src) !== sha(dst)) { console.log('KEPT (no identical original)', dst); failed = true; continue }
  unlinkSync(dst)
  console.log('removed ', dst, '(original kept in .verify/atlas-audio-pending)')
}
if (existsSync('public/audio/atlas') && readdirSync('public/audio/atlas').length === 0) rmdirSync('public/audio/atlas')
process.exit(failed ? 1 : 0)
