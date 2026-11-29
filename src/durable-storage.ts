import { mergeProgress, validateProgress, type Progress } from './engine'

// Separate browser storage engine, not merely a second key in localStorage.
// Each write reads and merges inside the same IndexedDB transaction.
const DATABASE='world-explorer-academy', STORE='saves', RECORD='progress'
export type DurableResult={progress?:Progress;okay:boolean}
function database():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DATABASE,1)
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE)}
  request.onerror=()=>reject(request.error)
  request.onblocked=()=>reject(Error('Хранилище занято другой версией'))
  request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(request.result)}
 })
}
export async function readDurable():Promise<DurableResult>{
 let db:IDBDatabase|undefined
 try{db=await database();return await new Promise<DurableResult>((resolve)=>{
  const tx=db!.transaction(STORE,'readonly'),request=tx.objectStore(STORE).get(RECORD)
  let progress:Progress|undefined,valid=true
  request.onsuccess=()=>{if(request.result!==undefined)try{progress=validateProgress(request.result)}catch{valid=false}}
  tx.oncomplete=()=>resolve({progress,okay:valid});tx.onabort=tx.onerror=()=>resolve({okay:false})
 })}catch{return {okay:false}}finally{db?.close()}
}
export async function writeDurable(progress:Progress):Promise<DurableResult>{
 let db:IDBDatabase|undefined
 try{const incoming=validateProgress(progress);db=await database();return await new Promise<DurableResult>((resolve)=>{
  const tx=db!.transaction(STORE,'readwrite'),store=tx.objectStore(STORE),request=store.get(RECORD)
  let merged=incoming
  request.onsuccess=()=>{
   if(request.result!==undefined){
    // Do not overwrite a record from an incompatible future application.
    if((request.result.schemaVersion||1)>incoming.schemaVersion){tx.abort();return}
    try{merged=mergeProgress(validateProgress(request.result),incoming)}catch{/* Repair a malformed old record */}
   }
   store.put(merged,RECORD)
  }
  tx.oncomplete=()=>resolve({progress:merged,okay:true});tx.onabort=tx.onerror=()=>resolve({okay:false})
 })}catch{return {okay:false}}finally{db?.close()}
}
