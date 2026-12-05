import { mkdir, readFile, writeFile } from 'node:fs/promises'
import ts from 'typescript'
import vm from 'node:vm'

const compile = async (path) => ts.transpileModule(await readFile(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const run = (code, requireFn) => { const ctx = { module: { exports: {} }, exports: {}, require: requireFn }; ctx.exports = ctx.module.exports; vm.runInNewContext(code, ctx); return ctx.module.exports }

const extra = run(await compile('src/extra-lessons.ts'))
const discovery = run(await compile('src/discovery-lessons.ts'))
const kid = run(await compile('src/kid-lessons.ts'))
const visuals = run(await compile('src/picture-visuals.ts'))
const data = run(await compile('src/data.ts'), id => id === './extra-lessons' ? extra : id === './discovery-lessons' ? discovery : id === './kid-lessons' ? kid : visuals)
const { allWords, usesLiteralPicture } = data

const directPhrases = new Set([
  'thank you', 'my name is...', 'in front of', 'next to', 'living room', 'traffic light', 'traffic sign',
  'bench in park', 'desk lamp', 'board game', 'toy car', 'toy train', 'telescope toy', 'coloring book',
  'snow globe', 'greeting card', 'sleeping bag', 'room key', 'guinea pig', 'chicken soup', 'fish soup',
  'teddy bear', 'police officer', 'good morning', 'good afternoon', 'good evening', 'good night',
  'how are you?', 'nice to meet you', 'you are welcome', 'see you soon', 'have a nice day', 'here you are',
  'let us play', 'it is my turn', 'wake up', 'get up', 'brush my teeth', 'wash my face', 'get dressed',
  'eat breakfast', 'go to school', 'eat lunch', 'go home', 'play outside', 'do homework', 'eat dinner',
  'take a bath', 'read a story', 'go to bed'
])
const grammar = new Set('a an the i you he she it we they me my your his her our their this that these those is are am was were be been being do does did can could will would shall should may might must cannot not no yes in on under near at to of for with and or but here there have has had see likes like let us very please'.split(' '))
const irregular = { feet: 'foot', teeth: 'tooth', mice: 'mouse', children: 'child', people: 'person', men: 'man', women: 'woman' }
const clean = (text) => text.toLowerCase().replace(/[.!?…,]+$/g, '').replace(/\s+/g, ' ').trim()
const tokens = (text) => clean(text).replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean)
const singular = (word) => irregular[word] || (word.length > 3 && word.endsWith('ies') ? `${word.slice(0, -3)}y` : word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word)
const searchTerm = (en) => {
  const text = clean(en)
  if (!text.includes(' ')) return text
  if (directPhrases.has(text)) return text
  const content = tokens(text).filter(token => !grammar.has(token) && !/^\d+$/.test(token))
  return singular(content.at(-1) || tokens(text).at(-1) || text)
}

const cachePath = 'scripts/pictogram-map.json'
let previous = {}
try { previous = JSON.parse(await readFile(cachePath, 'utf8')) } catch {}
const words = allWords.filter(word => !usesLiteralPicture(word))
const result = {}
let done = 0
const queue = [...words]
const timeout = 20000
async function fetchJson(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    try {
      const response = await fetch(url, { signal: controller.signal })
      if (response.status === 404) return []
      if (!response.ok) throw Error(`HTTP ${response.status}`)
      return await response.json()
    } catch (error) {
      if (attempt === 2) throw error
      await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)))
    } finally {
      clearTimeout(timer)
    }
  }
}

async function worker() {
  while (queue.length) {
    const word = queue.shift()
    const term = searchTerm(word.en)
    const key = clean(word.en)
    const old = previous[key]
    if (old && old.term === term && old.id) { result[key] = old; done++; continue }
    try {
      const found = await fetchJson(`https://api.arasaac.org/api/pictograms/en/bestsearch/${encodeURIComponent(term)}`)
      const first = Array.isArray(found) ? found[0] : null
      result[key] = { en: word.en, ru: word.ru, term, id: first?._id ?? null, keywords: first?.keywords?.map(item => item.keyword) ?? [] }
    } catch (error) {
      result[key] = { en: word.en, ru: word.ru, term, id: null, error: String(error) }
    }
    done++
    if (done % 20 === 0) console.log(`${done}/${words.length}`)
  }
}

await Promise.all(Array.from({ length: 4 }, () => worker()))
const ordered = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)))
await writeFile(cachePath, JSON.stringify(ordered, null, 2))
const missing = Object.values(ordered).filter(item => !item.id)
console.log(JSON.stringify({ words: words.length, uniqueIds: new Set(Object.values(ordered).map(item => item.id).filter(Boolean)).size, missing: missing.length, missingWords: missing.map(item => ({ en: item.en, term: item.term, error: item.error })) }, null, 2))
