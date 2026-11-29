import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'
import vm from 'node:vm'

const source=await readFile('src/data.ts','utf8')
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
const extra=ts.transpileModule(await readFile('src/extra-lessons.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
const extraContext={module:{exports:{}},exports:{}}
extraContext.exports=extraContext.module.exports
vm.runInNewContext(extra,extraContext)
const discoveryContext={module:{exports:{}},exports:{}}
discoveryContext.exports=discoveryContext.module.exports
vm.runInNewContext(ts.transpileModule(await readFile('src/discovery-lessons.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,discoveryContext)
const engineContext={module:{exports:{}},exports:{}}
engineContext.exports=engineContext.module.exports
vm.runInNewContext(ts.transpileModule(await readFile('src/engine.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,engineContext)
const context={module:{exports:{}},exports:{},require:id=>id==='./extra-lessons'?extraContext.module.exports:discoveryContext.module.exports}
context.exports=context.module.exports
vm.runInNewContext(code,context)
const {lessons,allWords,sentences}=context.module.exports
test('200 lessons have unique IDs and picture for every word',()=>{assert.equal(lessons.length,200);assert.equal(new Set(lessons.map(l=>l.id)).size,200);assert.equal(new Set(allWords.map(w=>w.id)).size,allWords.length);assert.ok(lessons.every(l=>l.words.length>=4&&l.words.every(w=>w.en&&w.ru&&w.picture&&w.id)));assert.ok(allWords.length>=850)})
test('table and hat are explicitly illustrated rather than mistaken for chair and cap',()=>{const table=allWords.find(w=>w.en==='Table'),hat=allWords.find(w=>w.en==='Hat');assert.equal(table.ru,'Стол');assert.equal(hat.ru,'Шапка');assert.notEqual(table.picture,allWords.find(w=>w.en==='Chair').picture);assert.notEqual(hat.picture,'🧢')})
test('sentence exercise contains ten distinct prompts with answers',()=>{assert.equal(sentences.length,10);assert.equal(new Set(sentences.map(s=>s.id)).size,10);assert.ok(sentences.every(s=>s.answer&&s.ru&&s.picture))})
test('new lessons occupy 1051–1150 without replacing old lessons or repeating prompts inside a lesson',()=>{assert.equal(lessons[49].id,1050);assert.equal(lessons[50].id,1051);assert.equal(lessons[149].id,1150);for(const l of lessons.slice(50)){assert.equal(l.words.length,4);assert.equal(new Set(l.words.map(w=>w.en.toLowerCase())).size,4)}})
test('50 discovery lessons each have a child-friendly explanation and a three-step diagram',()=>{assert.equal(lessons[150].id,1151);assert.equal(lessons[199].id,1200);for(const l of lessons.slice(150)){assert.ok(l.guide.tip.length>40);assert.equal(l.guide.steps.length,3)}})
const {quizOptions,reviewQuestions,uniqueWords,wordKey}=engineContext.module.exports
test('correct answer reaches all four slots without left/right alternation',()=>{const target=allWords[0],positions=[0,0,0,0];let last=-1,repeats=0;for(let i=0;i<12000;i++){const slot=quizOptions(target,allWords).findIndex(w=>w.id===target.id);positions[slot]++;if(slot===last)repeats++;last=slot}for(const n of positions)assert.ok(n>2500&&n<3500,JSON.stringify(positions));assert.ok(repeats>2000,'Random positions can repeat; must not alternate');console.log('Correct-answer positions, 12000 rounds:',positions)})
test('screenshot regression: Elephant from two lessons must never be a wrong answer to Elephant',()=>{const elephants=allWords.filter(w=>w.en==='Elephant');assert.ok(elephants.length>=2);for(let i=0;i<100;i++){const options=quizOptions(elephants[0],allWords);assert.equal(options.filter(w=>w.en==='Elephant').length,1);assert.equal(new Set(options.map(w=>w.ru.toLowerCase())).size,options.length);assert.equal(new Set(options.map(w=>w.picture)).size,options.length)}})
test('every question has one target and no duplicate words, translations or pictures across the entire course',()=>{for(const target of allWords){const options=quizOptions(target,allWords);assert.equal(options.length,4);assert.equal(options.filter(w=>w.id===target.id).length,1);assert.equal(new Set(options.map(w=>wordKey(0,w.en))).size,4);assert.equal(new Set(options.map(w=>w.ru.trim().toLowerCase())).size,4);assert.equal(new Set(options.map(w=>w.picture)).size,4)}})
test('review is finite, unique for large pools, and works with zero, one or repeated words',()=>{assert.equal(reviewQuestions([]).length,0);assert.equal(reviewQuestions([allWords[0]]).length,20);const questions=reviewQuestions(allWords);assert.equal(questions.length,20);assert.equal(new Set(questions.map(w=>wordKey(0,w.en))).size,20);const repeated=[allWords[0],{...allWords[0],id:'another'},allWords[1]];assert.equal(uniqueWords(repeated).length,2);const small=reviewQuestions(repeated);for(let i=1;i<small.length;i++)assert.notEqual(small[i].en,small[i-1].en)})
