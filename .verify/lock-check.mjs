// node .verify/lock-check.mjs [hashes-out.json]
// Confirms node_modules matches package-lock.json: every non-optional package the lockfile
// lists for this platform is installed at exactly the locked version. Also prints SHA-256 of
// package.json and package-lock.json so a before/after comparison shows they were not changed.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex')
const hashes = { 'package.json': sha('package.json'), 'package-lock.json': sha('package-lock.json') }
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
let checked = 0
let skipped = 0
const problems = []
for (const [path, meta] of Object.entries(lock.packages)) {
  if (path === '' || meta.link) continue
  // Optional platform packages (other OS/CPU builds) are legitimately absent.
  const pkgJson = join(path, 'package.json')
  if (!existsSync(pkgJson)) {
    if (meta.optional || meta.devOptional === undefined && meta.os) skipped++
    else problems.push(`missing ${path} (locked ${meta.version})`)
    continue
  }
  const installed = JSON.parse(readFileSync(pkgJson, 'utf8')).version
  checked++
  if (installed !== meta.version) problems.push(`${path}: installed ${installed}, locked ${meta.version}`)
}
console.log(`lockfile v${lock.lockfileVersion}: ${checked} packages match, ${skipped} optional platform packages not installed`)
console.log(`sha256 package.json      ${hashes['package.json']}`)
console.log(`sha256 package-lock.json ${hashes['package-lock.json']}`)
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(hashes, null, 1))
if (problems.length) {
  console.log(`MISMATCH (${problems.length}):`)
  for (const p of problems.slice(0, 40)) console.log('  ' + p)
  process.exit(1)
}
console.log('installed packages match the lockfile')
