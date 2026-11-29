import { validateProgress, type Progress } from './engine'
export type CloudOperation={id:string;payload:{mode:'baseline'|'delta';progress:Progress;delta:Record<string,number>;errors:Record<string,number>}}
export type CloudQueue={owner:string;last:Progress;operations:CloudOperation[]}
export function operation(id:string,current:Progress,previous?:Progress):CloudOperation{
 const progress=validateProgress(current),delta:Record<string,number>={},errors:Record<string,number>={}
 for(const key of ['xp','totalCorrect','reviewRuns'] as const)delta[key]=previous?Math.max(0,progress[key]-previous[key]):0
 for(const [key,count] of Object.entries(progress.errorCounts))errors[key]=previous?Math.max(0,count-(previous.errorCounts[key]||0)):0
 return {id,payload:{mode:previous?'delta':'baseline',progress,delta,errors}}
}
export function enqueue(queue:CloudQueue,current:Progress,id:string):CloudQueue{
 const progress=validateProgress(current)
 if(JSON.stringify(progress)===JSON.stringify(queue.last))return queue
 return {...queue,last:progress,operations:[...queue.operations,operation(id,progress,queue.last)]}
}
export function acknowledge(queue:CloudQueue,id:string):CloudQueue{return {...queue,operations:queue.operations.filter(op=>op.id!==id)}}
