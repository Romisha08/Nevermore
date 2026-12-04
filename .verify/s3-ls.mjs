// node .verify/s3-ls.mjs <dir...>  — recursive file list with sizes
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n)
    const s = statSync(p)
    if (s.isDirectory()) walk(p)
    else console.log(String(s.size).padStart(7), p)
  }
}
for (const d of process.argv.slice(2)) walk(d)
