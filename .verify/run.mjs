// Scratch helper: run a command, save its full output, print the tail and the exit code.
//   node .verify/run.mjs <label> <tailLines> <command...>
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [label, tail, ...cmd] = process.argv.slice(2)
const r = spawnSync(cmd.join(' '), { shell: true, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }, maxBuffer: 1 << 28 })
const out = `${r.stdout ?? ''}${r.stderr ?? ''}`
writeFileSync(join(import.meta.dirname, `${label}.log`), out)
const lines = out.split(/\r?\n/)
console.log(lines.slice(-Number(tail)).join('\n'))
console.log(`${label.toUpperCase()}-EXIT=${r.status}`)
