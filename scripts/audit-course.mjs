import { readFile } from 'node:fs/promises'
import ts from 'typescript'
import vm from 'node:vm'

const transpile = async (path) => ts.transpileModule(await readFile(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
const run = (code, requireFn) => { const ctx = { module: { exports: {} }, exports: {}, require: requireFn }; ctx.exports = ctx.module.exports; vm.runInNewContext(code, ctx); return ctx.module.exports }
const extra = run(await transpile('src/extra-lessons.ts'))
const discovery = run(await transpile('src/discovery-lessons.ts'))
const kid = run(await transpile('src/kid-lessons.ts'))
const visuals = run(await transpile('src/picture-visuals.ts'))
const engine = run(await transpile('src/engine.ts'))
const data = run(await transpile('src/data.ts'), id => id === './extra-lessons' ? extra : id === './discovery-lessons' ? discovery : id === './kid-lessons' ? kid : visuals)
const { lessons, allWords, practiceSentences, sentenceChoices, sentenceText, usesLiteralPicture } = data
const { quizOptions } = engine

const report = {}
report.lessons = lessons.length
report.words = allWords.length
report.nonLiteralWords = allWords.filter(w => !usesLiteralPicture(w)).length
report.literalWords = allWords.filter(w => usesLiteralPicture(w)).length

const phraseLessons = lessons.filter(l => l.words.every(w => w.en.trim().split(/\s+/).length > 1 && !w.en.includes('...')))
report.phraseLessons = phraseLessons.map(l => ({ id: l.id, title: l.title, words: l.words.map(w => w.en) }))

const fewOptions = []
for (const lesson of lessons) {
  for (const word of lesson.words) {
    const n = quizOptions(word, lesson.words).length
    if (n < 4) fewOptions.push({ lesson: lesson.id, title: lesson.title, word: word.en, options: n })
  }
}
report.lessonOptionsUnder4 = fewOptions
report.lessonOptionsUnder4Count = fewOptions.length
report.lessonOptionsUnder2 = fewOptions.filter(x => x.options < 2)

const duplicateEnglish = {}
for (const word of allWords) {
  const key = word.en.toLowerCase()
  ;(duplicateEnglish[key] ||= []).push({ lesson: lessons.find(l => l.words.includes(word)).id, en: word.en, ru: word.ru, picture: word.picture })
}
report.duplicateEnglish = Object.entries(duplicateEnglish).filter(([, list]) => list.length > 1).map(([key, list]) => ({ key, list }))

const allCompleted = lessons.map(l => l.id)
const available = practiceSentences(allWords, allCompleted)
const oneChoice = []
const badText = []
for (const s of available) {
  const choices = sentenceChoices(s, available)
  if (choices.length < 2) oneChoice.push({ id: s.id, text: sentenceText(s), ru: s.ru, choices })
  const text = sentenceText(s)
  if (/  |\s[.!?]|[.!?][^ ]/.test(text) || !s.answer || !s.before) badText.push({ id: s.id, text, ru: s.ru })
}
report.availableSentences = available.length
report.oneChoiceSentences = oneChoice
report.oneChoiceCount = oneChoice.length
report.badSentenceText = badText

report.mixedLessons = lessons.filter(l => {
  const lit = l.words.filter(usesLiteralPicture).length
  return lit > 0 && lit < l.words.length
}).map(l => ({ id: l.id, title: l.title, words: l.words.map(w => `${w.en}:${usesLiteralPicture(w) ? 'pic' : 'text'}`) }))

report.allTextLessons = lessons.filter(l => l.words.every(w => !usesLiteralPicture(w))).map(l => ({ id: l.id, title: l.title, words: l.words.map(w => w.en) }))

report.multiwordLiteral = ['ice cream', 'polar bear', 'roller skates', 'fire truck', 'christmas tree', 'greeting card', 'sleeping bag', 'living room', 'traffic light', 'stop sign', 'bus stop', 'toy car', 'toy train', 'board game', 'desk lamp', 'room key'].map(en => {
  const w = allWords.find(x => x.en.toLowerCase() === en)
  return { en, found: !!w, picture: w?.picture, literal: w ? usesLiteralPicture(w) : null }
})

console.log(JSON.stringify(report, null, 2))
