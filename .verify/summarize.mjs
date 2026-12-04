// Scratch: summarise a vitest JSON report into a text file.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const [input, output] = process.argv.slice(2)
let o = ''
if (!existsSync(input)) o = `MISSING ${input}\n`
else {
  const r = JSON.parse(readFileSync(input, 'utf8'))
  o += `suites ${r.numTotalTestSuites} tests ${r.numTotalTests} passed ${r.numPassedTests} failed ${r.numFailedTests}\n`
  for (const f of r.testResults) {
    if (f.status !== 'passed') o += `FILE ${f.name}\n${(f.message || '').slice(0, 1500)}\n`
    for (const t of f.assertionResults)
      if (t.status !== 'passed') o += `  ${t.fullName}\n    ${(t.failureMessages[0] || '').split('\n').slice(0, 6).join('\n    ')}\n`
  }
}
writeFileSync(output, o)
