// Scratch helper, like run.mjs, but the exit code is also written into the log
// (this tool shell often loses console output).
//   node .verify/runx.mjs <label> <command...>
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [label, ...cmd] = process.argv.slice(2)
const r = spawnSync(cmd.join(' '), { shell: true, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }, maxBuffer: 1 << 28 })
const out = `${r.stdout ?? ''}${r.stderr ?? ''}\n${label.toUpperCase()}-EXIT=${String(r.status)}\n`
writeFileSync(join(import.meta.dirname, `${label}.log`), out)
console.log(out.split(/\r?\n/).slice(-3).join('\n'))
