// node .verify/s3-summary.mjs <tag>  — exit codes for a standard check plus test failures and lint problems
import { existsSync, readFileSync } from 'node:fs'
const tag = process.argv[2]
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, '')
const read = (f) => (existsSync(f) ? strip(readFileSync(f, 'utf8')) : '')
for (const step of ['test', 'lint', 'tsc', 'protected']) {
  const base = `.verify/run/${tag}-${step}`
  console.log(`== ${step}: exit ${read(base + '.code').trim() || '?'}`)
  const out = read(base + '.out')
  const err = read(base + '.err')
  if (step === 'test') {
    for (const l of out.split(/\r?\n/)) if (/Test Files|Tests\s|FAIL|×/.test(l)) console.log('  ' + l.trim())
    const fails = err.split(/\r?\n/).filter((l) => /FAIL|Error|expected|❯ src/.test(l)).slice(0, 60)
    for (const l of fails) console.log('  ' + l.trim())
  } else {
    const text = (out + '\n' + err).trim()
    if (text) console.log(text.split(/\r?\n/).slice(0, 60).map((l) => '  ' + l).join('\n'))
  }
}
