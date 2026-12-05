import { execFile } from 'node:child_process'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { promisify } from 'node:util'
import ts from 'typescript'
import vm from 'node:vm'

const run = promisify(execFile)

// ---- load the course vocabulary -------------------------------------------
const compile = async path => ts.transpileModule(await readFile(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const load = (code, requireFn) => { const ctx = { module: { exports: {} }, exports: {}, require: requireFn }; ctx.exports = ctx.module.exports; vm.runInNewContext(code, ctx); return ctx.module.exports }
const extra = load(await compile('src/extra-lessons.ts'))
const discovery = load(await compile('src/discovery-lessons.ts'))
const kid = load(await compile('src/kid-lessons.ts'))
const visuals = load(await compile('src/picture-visuals.ts'))
const data = load(await compile('src/data.ts'), id => id === './extra-lessons' ? extra : id === './discovery-lessons' ? discovery : id === './kid-lessons' ? kid : visuals)
const words = data.allWords

// ---- which words can honestly be drawn ------------------------------------
const compoundNouns = new Set([
  'ice cream', 't-shirt', 'polar bear', 'roller skates', 'fire truck', 'christmas tree', 'traffic light',
  'stop sign', 'bus stop', 'teddy bear', 'guinea pig', 'chicken soup', 'fish soup', 'living room',
  'traffic sign', 'desk lamp', 'board game', 'toy car', 'toy train', 'coloring book', 'snow globe',
  'greeting card', 'sleeping bag', 'room key', 'police officer', 'pencil case', 'school bag',
])
const skipPrefixes = /^(i |my |you |we |he |she |it |they |the |a |an |one |two |three |four |five |thank |good |hello|bye|in front|next to|how |nice |see you|have a|here you|let us|this |that )/i

const clean = text => text.toLowerCase().replace(/[.!?…,]+$/g, '').replace(/\s+/g, ' ').trim()
const irregular = { feet: 'foot', teeth: 'tooth', mice: 'mouse', children: 'child', people: 'person', men: 'man', women: 'woman', geese: 'goose' }
const singular = w => irregular[w] || (w.endsWith('ies') && w.length > 4 ? w.slice(0, -3) + 'y' : w.endsWith('ses') || w.endsWith('xes') || w.endsWith('ches') || w.endsWith('shes') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)

const targets = []
for (const word of words) {
  const text = clean(word.en)
  if (!text) continue
  if (text.includes(' ')) {
    if (!compoundNouns.has(text)) continue
  } else if (skipPrefixes.test(text)) continue
  const term = text.includes(' ') ? text : singular(text)
  targets.push({ id: word.id, en: word.en, ru: word.ru, term })
}

// ---- ARASAAC lookup (curl -4: the plain fetch client hangs) ---------------
const cachePath = 'scripts/pictogram-map.json'
let cache = {}
try { cache = JSON.parse(await readFile(cachePath, 'utf8')) } catch {}
const timeout = 25000
async function curlJson(url) {
  const { stdout } = await run('curl.exe', ['-4', '-s', '--max-time', String(timeout / 1000), url], { maxBuffer: 8 * 1024 * 1024, windowsHide: true })
  const text = stdout.trim()
  if (!text) return null
  try { return JSON.parse(text) } catch { return null }
}

const keywordMatches = (term, keywords) => {
  const target = term.replace(/\s+/g, ' ')
  return keywords.some(k => {
    const kk = clean(k)
    if (kk === target) return true
    const parts = kk.split(' ')
    if (parts.length === 1 && singular(parts[0]) === singular(target.split(' ').at(-1)) && !target.includes(' ')) return true
    return false
  })
}

const result = { ...cache }
let index = 0
for (const item of targets) {
  index++
  const old = result[item.id]
  if (old && old.term === item.term) continue
  let found = null
  try { found = await curlJson(`https://api.arasaac.org/api/pictograms/en/bestsearch/${encodeURIComponent(item.term)}`) } catch { found = null }
  const list = Array.isArray(found) ? found : []
  const verified = list.find(p => keywordMatches(item.term, (p.keywords || []).map(k => k.keyword)))
  const pick = verified || null
  result[item.id] = {
    en: item.en, ru: item.ru, term: item.term,
    id: pick?._id ?? null,
    keywords: pick?.keywords?.map(k => k.keyword) ?? [],
    candidates: list.length,
  }
  if (index % 25 === 0) {
    await writeFile(cachePath, JSON.stringify(result, null, 1))
    const mapped = Object.values(result).filter(x => x.id).length
    console.log(`${index}/${targets.length} checked, ${mapped} with pictogram`)
  }
}
await writeFile(cachePath, JSON.stringify(result, null, 1))
const all = Object.values(result)
console.log(JSON.stringify({ targets: targets.length, mapped: all.filter(x => x.id).length, missing: all.filter(x => !x.id).length }))
