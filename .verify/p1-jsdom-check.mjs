// Scratch: is jsdom's installed copy complete? Compares the files on disk with its package.json version.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dir = join(root, 'node_modules/jsdom/lib/jsdom/browser/resources')
const pkg = JSON.parse(readFileSync(join(root, 'node_modules/jsdom/package.json'), 'utf8'))
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
const lines = [
  `installed jsdom ${pkg.version}, lockfile jsdom ${lock.packages['node_modules/jsdom']?.version}`,
  `no-op-resource-loader.js exists: ${String(existsSync(join(dir, 'no-op-resource-loader.js')))}`,
  `resources/: ${existsSync(dir) ? readdirSync(dir).join(', ') : 'missing'}`,
]
writeFileSync(join(import.meta.dirname, 'p1-jsdom.log'), lines.join('\n') + '\n')
