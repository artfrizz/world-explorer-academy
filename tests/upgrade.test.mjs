import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

const git=process.platform==='win32'?'C:\\Program Files\\Git\\cmd\\git.exe':'git'
const previousSource=execFileSync(git,['show','dcf785d:src/engine.ts'],{encoding:'utf8'})
const storage=new Map()
const load=source=>{const box={exports:{},module:{exports:{}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,console};box.exports=box.module.exports;vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,box);return box.module.exports}
const previous=load(previousSource),current=load(readFileSync('src/engine.ts','utf8'))

test('real published 150-lesson engine saves are readable by the 200-lesson engine',()=>{
 storage.clear()
 let p=previous.validateProgress({...previous.initial,words:{},completed:[1001,1050,1150],errorCounts:{},futureBadge:'preserved'})
 p=previous.reward(previous.markWord(p,0,'Elephant',true),10)
 p=previous.markWord(p,0,'Cat',false)
 p=previous.markSentenceError(p,'s1')
 p={...p,reviewRuns:9}
 assert.equal(previous.saveProgress(p),true)
 const next=current.loadProgress()
 assert.equal(next.xp,p.xp);assert.equal(next.reviewRuns,9)
 assert.deepEqual(Array.from(next.completed),[1001,1050,1150])
 assert.equal(next.words['word:elephant'].mastery,p.words['word:elephant'].mastery)
 assert.equal(next.errorCounts['word:cat'],1);assert.equal(next.errorCounts['sentence:s1'],1)
 assert.equal(next.futureBadge,'preserved')
 assert.equal(current.saveProgress(next),true)
 const reopened=previous.loadProgress()
 assert.equal(reopened.xp,next.xp);assert.equal(reopened.reviewRuns,9)
})
