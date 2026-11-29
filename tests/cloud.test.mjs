import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
const compile=p=>ts.transpileModule(readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
const engine={module:{exports:{}},exports:{}};engine.exports=engine.module.exports;vm.runInNewContext(compile('src/engine.ts'),engine)
const box={module:{exports:{}},exports:{},require:()=>engine.module.exports};box.exports=box.module.exports;vm.runInNewContext(compile('src/cloud-protocol.ts'),box)
const {operation,enqueue,acknowledge}=box.module.exports,{initial}=engine.module.exports
test('baseline import uses no additive XP delta',()=>{const op=operation('a',{...initial,xp:100,errorCounts:{cat:5}});assert.equal(op.payload.mode,'baseline');assert.equal(op.payload.delta.xp,0);assert.equal(op.payload.errors.cat,0)})
test('new answers queue only their positive difference',()=>{const op=operation('b',{...initial,xp:130,totalCorrect:3,errorCounts:{cat:5}},{...initial,xp:100,totalCorrect:1,errorCounts:{cat:4}});assert.equal(op.payload.delta.xp,30);assert.equal(op.payload.delta.totalCorrect,2);assert.equal(op.payload.errors.cat,1)})
test('no change does not queue another operation',()=>{const q={owner:'a',last:initial,operations:[]};assert.equal(enqueue(q,initial,'b'),q)})
test('ack removes only confirmed operation, preserving answers made during upload',()=>{let q={owner:'a',last:initial,operations:[operation('a',initial)]};q=enqueue(q,{...initial,xp:10},'b');q=acknowledge(q,'a');assert.equal(q.operations.length,1);assert.equal(q.operations[0].id,'b');assert.equal(q.last.xp,10)})
test('retry preserves stable operation ID and payload across reload',()=>{const q={owner:'a',last:initial,operations:[operation('stable',initial)]};const restored=JSON.parse(JSON.stringify(q));assert.equal(restored.operations[0].id,'stable');assert.equal(JSON.stringify(restored.operations[0].payload),JSON.stringify(q.operations[0].payload))})
test('lower imported counters cannot generate negative increments',()=>{const op=operation('c',initial,{...initial,xp:100,errorCounts:{cat:8}});assert.equal(op.payload.delta.xp,0)})
