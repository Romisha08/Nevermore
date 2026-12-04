import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
const out = []
function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(tsx?|css)$/.test(n) && !/\.test\./.test(n)) out.push(`${String(readFileSync(p, 'utf8').split('\n').length).padStart(5)} ${p}`)
  }
}
for (const d of process.argv.slice(2)) walk(d)
console.log(out.join('\n'))
