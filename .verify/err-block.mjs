// node .verify/err-block.mjs <file> <needle> [lines]  — prints the lines after the first match, colour codes removed
import { readFileSync } from 'node:fs'
const [file, needle, n = '60'] = process.argv.slice(2)
const lines = readFileSync(file, 'utf8').replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/)
const i = lines.findIndex((l) => l.includes(needle))
console.log(i < 0 ? 'not found' : lines.slice(i, i + Number(n)).join('\n'))
