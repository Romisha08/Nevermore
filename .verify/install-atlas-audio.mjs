// Copies the five approved Atlas placeholder sounds into public/audio and verifies them byte for byte.
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const FILES = [
  'atlas/atlas-theme.wav',
  'atlas/sea-night.wav',
  'atlas/wind-chimes.wav',
  'sfx/ui/realm-select.wav',
  'sfx/ui/realm-enter.wav',
]
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex')
let failed = false
for (const rel of FILES) {
  const src = join('.verify/atlas-audio-pending', rel)
  const dst = join('public/audio', rel)
  mkdirSync(dirname(dst), { recursive: true })
  if (existsSync(dst) && sha(dst) !== sha(src)) {
    console.log('DIFFERENT FILE ALREADY AT', dst, '- not overwritten')
    failed = true
    continue
  }
  copyFileSync(src, dst)
  const ok = sha(src) === sha(dst)
  const buf = readFileSync(dst)
  const riff = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WAVE'
  console.log(ok && riff ? 'OK  ' : 'FAIL', dst, buf.length, 'bytes', sha(dst).slice(0, 16))
  if (!ok || !riff) failed = true
}
process.exit(failed ? 1 : 0)
