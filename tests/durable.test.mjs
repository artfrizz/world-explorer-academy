import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { IDBFactory } from 'fake-indexeddb'

function api(){
 const indexedDB=new IDBFactory(),engineBox={exports:{},module:{exports:{}}}
 engineBox.exports=engineBox.module.exports
 const compile=path=>ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
 vm.runInNewContext(compile('src/engine.ts'),engineBox)
 const box={exports:{},module:{exports:{}},indexedDB,require:()=>engineBox.module.exports}
 box.exports=box.module.exports;vm.runInNewContext(compile('src/durable-storage.ts'),box)
 return {...box.module.exports,...engineBox.module.exports,indexedDB}
}
test('IndexedDB: fresh storage, write, read and restoration without localStorage',async()=>{const a=api();assert.equal((await a.readDurable()).progress,undefined);const p=a.validateProgress({...a.initial,xp:50,completed:[1001]});assert.equal((await a.writeDurable(p)).okay,true);const restored=await a.readDurable();assert.equal(restored.progress.xp,50);assert.ok(restored.progress.completed.includes(1001))})
test('IndexedDB: stale and overlapping writes preserve both completed lessons',async()=>{const a=api();const first={...a.initial,xp:100,completed:[1001]},second={...a.initial,xp:50,completed:[1002]};await Promise.all([a.writeDurable(first),a.writeDurable(second)]);const p=(await a.readDurable()).progress;assert.equal(p.xp,100);assert.deepEqual(Array.from(p.completed).sort(),[1001,1002]);await a.writeDurable(a.initial);assert.equal((await a.readDurable()).progress.xp,100)})
test('IndexedDB: timestamped latest answer wins regardless of write order',async()=>{const a=api();const before=a.markWord(a.initial,0,'cat',true),after=a.markWord(before,0,'cat',false);await a.writeDurable(after);await a.writeDurable(before);const p=(await a.readDurable()).progress;assert.equal(p.words['word:cat'].mastery,0);assert.equal(p.words['word:cat'].mistakes,1);assert.equal(p.errorCounts['word:cat'],1)})
test('IndexedDB: repeated imports do not multiply XP or error counters',async()=>{const a=api();const p={...a.initial,xp:200,errorCounts:{'word:cat':4},reviewRuns:3};for(let i=0;i<5;i++)await a.writeDurable(p);const r=(await a.readDurable()).progress;assert.equal(r.xp,200);assert.equal(r.errorCounts['word:cat'],4);assert.equal(r.reviewRuns,3)})
async function rawRecord(a,value){const db=await new Promise((resolve,reject)=>{const r=a.indexedDB.open('world-explorer-academy',1);r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result)});await new Promise((resolve,reject)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').put(value,'progress');tx.oncomplete=resolve;tx.onerror=reject});db.close()}
test('IndexedDB: corrupt record is detected and repaired from good local progress',async()=>{const a=api();await a.writeDurable(a.initial);await rawRecord(a,{broken:true});assert.equal((await a.readDurable()).okay,false);assert.equal((await a.writeDurable({...a.initial,xp:70})).okay,true);assert.equal((await a.readDurable()).progress.xp,70)})
test('IndexedDB: future schema is neither loaded nor overwritten',async()=>{const a=api();await a.writeDurable(a.initial);await rawRecord(a,{...a.initial,schemaVersion:99,xp:5000});assert.equal((await a.readDurable()).okay,false);assert.equal((await a.writeDurable(a.initial)).okay,false)})
