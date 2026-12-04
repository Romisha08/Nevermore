// Summarises the G2 verification: exit code and key lines for each step.
import { existsSync, readFileSync, statSync } from 'node:fs'
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, '')
const read = (f) => (existsSync(f) ? strip(readFileSync(f, 'utf8')) : '')
const steps = ['g2-npm-ci', 'g2-lock', 'g2-test', 'g2-lint', 'g2b-tsc', 'g2-build', 'g2-audit', 'g2-budget', 'g2-protected']
for (const s of steps) {
  const base = `.verify/run/${s}`
  const when = existsSync(base + '.code') ? statSync(base + '.code').mtime.toISOString() : '?'
  console.log(`== ${s}: exit ${read(base + '.code').trim() || '?'}  (${when})`)
  const text = read(base + '.out') + '\n' + read(base + '.err')
  const keep = text.split(/\r?\n/).filter((l) => /Test Files|Tests\s|FAIL|error|warning|✖|vulnerabilit|found \d|severity|packages|match|check passed|CHECK FAILED|protected check|gzip|built in|kB|allowed existing/i.test(l))
  for (const l of keep.slice(0, 25)) console.log('  ' + l.trim())
}
