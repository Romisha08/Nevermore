// Scratch: run one project check and save its output with the exit code.
//   node .verify/p2.mjs <label> test [paths...]   vitest run on the given paths (all if none)
//   node .verify/p2.mjs <label> lint | tsc | build
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const [label, kind, ...rest] = process.argv.slice(2)
const commands = {
  test: `npx vitest --run ${rest.join(' ')}`,
  lint: 'npm run lint',
  tsc: 'npx tsc -b',
  build: 'npm run build',
  budget: 'node scripts/check-realm-budget.mjs',
  protected: 'node .verify/spec04-protected-check.mjs',
}
const cmd = commands[kind]
const r = spawnSync(cmd, { cwd: resolve(import.meta.dirname, '..'), shell: true, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }, maxBuffer: 1 << 28 })
const out = `${r.stdout ?? ''}${r.stderr ?? ''}\n${label.toUpperCase()}-EXIT=${String(r.status)}\n`
writeFileSync(join(import.meta.dirname, `${label}.log`), out)
console.log(out.split(/\r?\n/).slice(-40).join('\n'))
