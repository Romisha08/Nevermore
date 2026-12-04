// node .verify/tail.mjs <file> [lines]  — prints the last lines with ANSI colour codes removed
import { readFileSync } from 'node:fs'
const [file, n = '25'] = process.argv.slice(2)
const text = readFileSync(file, 'utf8').replace(/\x1b\[[0-9;]*m/g, '')
console.log(text.split(/\r?\n/).slice(-Number(n)).join('\n'))
