import { readFileSync, writeFileSync } from 'node:fs'

const tasksPath = '.kiro/specs/04-playable-realms/tasks.md'
let text = readFileSync(tasksPath, 'utf8')

const block = readFileSync('.verify/a8-phase4-block.md', 'utf8')
const estimate = readFileSync('.verify/a8-estimate.md', 'utf8')

const startMarker = '#### Phase 4, amendment A8 (awaiting your approval): Clockwork Crypt visual direction'
const endMarker = '### Phase 5 — Thornveil Conservatory (44 h)'
const s = text.indexOf(startMarker)
const e = text.indexOf(endMarker)
if (s < 0 || e < 0 || e < s) throw new Error('block markers not found')
text = text.slice(0, s) + block + text.slice(e)

const estMarker = '## Estimate review (v0.4): amendment A8, Clockwork Crypt'
const es = text.indexOf(estMarker)
if (es < 0) throw new Error('estimate marker not found')
text = text.slice(0, es) + estimate

writeFileSync(tasksPath, text, 'utf8')
console.log('spliced')
