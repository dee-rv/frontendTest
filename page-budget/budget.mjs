import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const LIMIT_KB = Number(process.env.LIMIT_KB || 14)
const roots = process.argv.slice(2)
if (!roots.length) {
  console.error('usage: node budget.mjs <dist dir>...   (LIMIT_KB=14 by default)')
  process.exit(2)
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

let failed = false
for (const root of roots) {
  for (const file of walk(root).filter((f) => f.endsWith('.html'))) {
    const html = readFileSync(file)
    const kb = gzipSync(html).length / 1024
    const scripts = (html.toString().match(/<script(?![^>]*type="(speculationrules|application\/ld\+json)")/g) || []).length
    const ok = kb <= LIMIT_KB && scripts === 0
    if (!ok) failed = true
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${file}  ${kb.toFixed(1)} KB gzip  ${scripts} js`)
  }
}
process.exit(failed ? 1 : 0)
