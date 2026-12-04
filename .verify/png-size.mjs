// Temporary: print the real pixel size of each screenshot from its PNG header.
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const dir = join(resolve(import.meta.dirname), 'shots')
for (const name of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
  const png = readFileSync(join(dir, name))
  console.log(`${name}: ${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}, ${(png.length / 1024).toFixed(0)} KB`)
}
