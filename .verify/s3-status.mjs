import { readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const roots = [
  'src/scenes/Atlas',
  'src/core/routing',
  'src/assets/scenes/atlas',
  'public/audio/atlas',
  'public/audio/sfx/ui',
  'scripts',
  '.kiro/specs/03-enchanted-atlas',
  '.verify/atlas-audio-pending',
]
const rows = []
function walk(dir) {
  if (!existsSync(dir)) { rows.push(['MISSING', '', dir]); return }
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const s = statSync(p)
    if (s.isDirectory()) walk(p)
    else rows.push([s.mtime.toISOString(), String(s.size), p])
  }
}
roots.forEach(walk)
rows.sort((a, b) => a[0].localeCompare(b[0]))
for (const r of rows) console.log(r.join('  '))
