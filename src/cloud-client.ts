import { createClient } from '@supabase/supabase-js'
import { CLOUD_KEY,CLOUD_URL } from './cloud-config'
import { acknowledge,enqueue,operation,type CloudQueue } from './cloud-protocol'
import { validateProgress,type Progress } from './engine'

export const cloud=CLOUD_KEY?createClient(CLOUD_URL,CLOUD_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null
const storageKey=(owner:string)=>`academy-cloud-queue:${owner}`
const bindingKey='academy-cloud-bound-owner'
export function ownerAllowed(owner:string){const bound=localStorage.getItem(bindingKey);return !bound||bound===owner}
export async function fetchCloudProgress(owner:string):Promise<Progress>{
 if(!ownerAllowed(owner))throw Error('Этот браузер привязан к другому аккаунту')
 if(!cloud)throw Error('Облако не настроено')
 const {data,error}=await cloud.from('academy_profiles').select('progress').eq('owner',owner).maybeSingle()
 if(error)throw error;if(!data)throw Error('В облаке пока нет прогресса')
 return validateProgress(data.progress)
}
export function readQueue(owner:string):CloudQueue|undefined{
 const raw=localStorage.getItem(storageKey(owner));if(!raw)return
 const q=JSON.parse(raw) as CloudQueue
 if(q.owner!==owner||!Array.isArray(q.operations))throw Error('Повреждена очередь облака. Сначала скачай прогресс.')
 validateProgress(q.last);return q
}
export function persistQueue(queue:CloudQueue){const data=JSON.stringify(queue);localStorage.setItem(storageKey(queue.owner),data);if(localStorage.getItem(storageKey(queue.owner))!==data)throw Error('Не удалось сохранить очередь на устройстве')}
export function attachCloud(owner:string,progress:Progress){if(!ownerAllowed(owner))throw Error('Этот браузер привязан к другому аккаунту. Используй отдельный профиль браузера.');localStorage.setItem(bindingKey,owner);const old=readQueue(owner);if(old)return old;const q={owner,last:progress,operations:[operation(crypto.randomUUID(),progress)]};persistQueue(q);return q}
export function queueImport(owner:string,progress:Progress){const q=readQueue(owner);if(!q)return;const next={...q,last:progress,operations:[...q.operations,operation(crypto.randomUUID(),progress)]};persistQueue(next)}
export function queueProgress(owner:string,progress:Progress){if(!ownerAllowed(owner))throw Error('Другой аккаунт: запись заблокирована');const q=readQueue(owner);if(!q)throw Error('Сначала подключи этот прогресс к облаку');const next=enqueue(q,progress,crypto.randomUUID());persistQueue(next);return next}
export async function flushCloud(owner:string):Promise<{progress:Progress;pending:number}>{
 if(typeof navigator!=='undefined'&&navigator.locks)return navigator.locks.request(`academy-cloud:${owner}`,()=>flushUnlocked(owner))
 return flushUnlocked(owner)
}
async function flushUnlocked(owner:string):Promise<{progress:Progress;pending:number}>{
 if(!ownerAllowed(owner))throw Error('Другой аккаунт: синхронизация заблокирована')
 if(!cloud)throw Error('Облако не настроено')
 const {data:{user}}=await cloud.auth.getUser();if(user?.id!==owner)throw Error('Нужно войти в тот же аккаунт')
 let q=readQueue(owner);if(!q)throw Error('Нет подключённого профиля')
 let result:Progress|undefined
 for(const op of [...q.operations]){
  const {data,error}=await cloud.rpc('academy_sync',{op_id:op.id,payload:op.payload});if(error)throw error
  result=validateProgress(data.progress)
  // Read again: answers made during the request must stay queued.
  q=readQueue(owner)!;persistQueue(acknowledge(q,op.id))
 }
 q=readQueue(owner)!
 if(!result){const {data,error}=await cloud.from('academy_profiles').select('progress').eq('owner',owner).maybeSingle();if(error)throw error;if(data)result=validateProgress(data.progress)}
 if(!result)throw Error('Облачный профиль ещё не создан')
 return {progress:result,pending:q.operations.length}
}
