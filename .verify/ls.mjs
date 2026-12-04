// Scratch: list files under the given folders into a text file.
import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [output, ...dirs] = process.argv.slice(2)
const out = []
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n)
    if (statSync(p).isDirectory()) walk(p)
    else out.push(`${statSync(p).size}\t${p}`)
  }
}
for (const d of dirs) walk(d)
writeFileSync(output, out.join('\n') + '\n')
