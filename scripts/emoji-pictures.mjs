// Builds picture cards for words that have no ARASAAC pictogram by composing
// the word's emoji into a single square image. Twemoji (CC-BY 4.0) is used so
// the result looks the same on every device.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import sharp from 'sharp'
import ts from 'typescript'
import vm from 'node:vm'

const run = promisify(execFile)
const compile = (s) => ts.transpileModule(s, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText

const extraContext = { module: { exports: {} }, exports: {} }
extraContext.exports = extraContext.module.exports
vm.runInNewContext(compile(await readFile('src/extra-lessons.ts', 'utf8')), extraContext)
const discoveryContext = { module: { exports: {} }, exports: {} }
discoveryContext.exports = discoveryContext.module.exports
vm.runInNewContext(compile(await readFile('src/discovery-lessons.ts', 'utf8')), discoveryContext)
const kidContext = { module: { exports: {} }, exports: {} }
kidContext.exports = kidContext.module.exports
vm.runInNewContext(compile(await readFile('src/kid-lessons.ts', 'utf8')), kidContext)
const visualsContext = { module: { exports: {} }, exports: {} }
visualsContext.exports = visualsContext.module.exports
vm.runInNewContext(compile(await readFile('src/picture-visuals.ts', 'utf8')), visualsContext)
const context = { module: { exports: {} }, exports: {}, require: (id) => (id === './extra-lessons' ? extraContext.module.exports : id === './discovery-lessons' ? discoveryContext.module.exports : id === './kid-lessons' ? kidContext.module.exports : visualsContext.module.exports) }
context.exports = context.module.exports
vm.runInNewContext(compile(await readFile('src/data.ts', 'utf8')), context)
const { lessons } = context.module.exports

const files = new Set(readdirSync('src/pictograms').filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)))
const custom = new Set(
  JSON.parse(existsSync('scripts/custom-pictures.json') ? readFileSync('scripts/custom-pictures.json', 'utf8') : '{}').__slugs || [],
)
const missing = []
const seen = new Set()
for (const lesson of lessons) {
  for (const w of lesson.words) {
    if (files.has(w.id) || seen.has(w.id) || custom.has(w.id)) continue
    seen.add(w.id)
    missing.push({ id: w.id, en: w.en, picture: w.picture })
  }
}

const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' })
const clusters = (emoji) => [...segmenter.segment(emoji)].map((s) => s.segment).filter((s) => s.trim())
const code = (cluster) =>
  [...cluster]
    .map((ch) => ch.codePointAt(0).toString(16))
    .filter((cp) => cp !== 'fe0f' && cp !== 'fe0e')
    .join('-')

const dry = process.argv.includes('--dry')
const report = { cards: 0, failed: [] }
const assetDir = 'tmp-twemoji'
if (!dry) mkdirSync(assetDir, { recursive: true })
if (!dry) mkdirSync('src/pictograms', { recursive: true })

async function asset(cluster) {
  const file = `${assetDir}/${code(cluster)}.svg`
  if (existsSync(file)) return file
  const url = `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${code(cluster)}.svg`
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await run('curl.exe', ['-4', '-sS', '--max-time', '25', '-o', file, url], { windowsHide: true })
      if (existsSync(file) && readFileSync(file).length > 100) return file
    } catch {}
  }
  return null
}

function layout(n) {
  if (n <= 1) return { size: 186, gap: 0 }
  if (n === 2) return { size: 104, gap: 8 }
  if (n === 3) return { size: 68, gap: 7 }
  return { size: 52, gap: 6 }
}

for (const word of missing) {
  const parts = clusters(word.picture)
  if (!parts.length) { report.failed.push({ ...word, reason: 'no emoji' }); continue }
  const files2 = []
  let ok = true
  for (const part of parts) {
    if (dry) continue
    const file = await asset(part)
    if (!file) { ok = false; report.failed.push({ ...word, part, reason: 'no asset' }) }
    else files2.push(file)
  }
  if (dry) { report.cards++; continue }
  if (!ok) continue
  const { size, gap } = layout(parts.length)
  const total = parts.length * size + (parts.length - 1) * gap
  const startX = Math.round((224 - total) / 2)
  const y = Math.round((224 - size) / 2)
  const composites = []
  for (let i = 0; i < files2.length; i++) {
    const buf = await sharp(files2[i]).resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
    composites.push({ input: buf, left: startX + i * (size + gap), top: y })
  }
  await sharp({ create: { width: 224, height: 224, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(composites)
    .webp({ quality: 88, alphaQuality: 95, effort: 4 })
    .toFile(`src/pictograms/${word.id}.webp`)
  report.cards++
  if (report.cards % 25 === 0) console.log(`${report.cards}/${missing.length}`)
}

console.log(JSON.stringify({ total: missing.length, cards: report.cards, failed: report.failed }, null, 1))
