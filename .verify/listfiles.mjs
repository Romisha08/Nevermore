// Scratch: list each test file in a vitest JSON report with its pass count.
import { readFileSync, writeFileSync } from 'node:fs'

const [input, output, filter = ''] = process.argv.slice(2)
const r = JSON.parse(readFileSync(input, 'utf8'))
const lines = r.testResults
  .filter((f) => f.name.includes(filter))
  .map((f) => `${f.status} ${f.assertionResults.filter((t) => t.status === 'passed').length}/${f.assertionResults.length} ${f.name.split('nevermore/')[1] ?? f.name}`)
writeFileSync(output, lines.join('\n') + '\n')
