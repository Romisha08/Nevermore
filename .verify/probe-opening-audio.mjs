// Scratch: proves openingSequence.test.ts still fails on unexpected WAVs outside
// the designated Spec 04 folders. Each probe is created, tested, then removed.
import { spawnSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const probes = ['public/audio/sfx/ui/zz-probe.wav', 'public/audio/music/zz-not-a-realm.wav', 'public/audio/opening/zz-probe.wav']
const lines = []
for (const rel of probes) {
  const file = join(root, rel)
  if (existsSync(file)) throw new Error(`probe already exists: ${rel}`)
  writeFileSync(file, 'probe')
  try {
    const r = spawnSync('npx vitest --run src/scenes/Opening/openingSequence.test.ts', { cwd: root, shell: true, encoding: 'utf8' })
    lines.push(`${rel}: vitest exit ${String(r.status)} (expected non-zero)`)
  } finally {
    rmSync(file)
  }
  lines.push(`${rel}: removed=${String(!existsSync(file))}`)
}
writeFileSync(join(import.meta.dirname, 'probe-opening-audio.log'), lines.join('\n') + '\n')
