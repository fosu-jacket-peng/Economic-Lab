import { openDB, type DBSchema } from 'idb';
import { z } from 'zod';

export const domains = ['宏观经济','股票与估值','固定收益','国际金融','企业经营','经济历史','其他'] as const;
export const outcomes = {pending:'待验证',correct:'已证实',incorrect:'已证伪',inconclusive:'证据不足'} as const;
export const biases = ['确认偏差','过度自信','忽视基准率','近期偏差','事后偏差','因果倒置','其他'] as const;
const text = z.string();
const day = z.iso.date();
const timestamp = z.iso.datetime();
const identity = z.string().min(1);
const version = z.object({
  statement:text.min(1), domain:z.enum(domains), date:day, rationale:text,
  support:text, contrary:text, confidence:z.number().int().min(0).max(100), falsifier:text,
  metric:text, due:z.union([day,z.literal('')]), outcome:z.enum(['pending','correct','incorrect','inconclusive']),
  result:text, error:text, revision:text, bias:z.union([z.enum(biases),z.literal('')]), savedAt:timestamp,
}).refine(v=>v.outcome==='pending'||v.result.trim().length>0,{path:['result'],message:'已复盘的版本需要填写实际结果'});
export type EntryVersion = z.infer<typeof version>;
const record = z.object({id:identity, versions:z.array(version).min(1)});
export type Entry = z.infer<typeof record>;
const point = z.object({route:z.string().startsWith('/'), at:timestamp});
const question = z.object({id:identity, text:z.string().min(1), done:z.boolean(), route:z.string().startsWith('/')});
const attempt = z.object({text, revealed:z.boolean()});
export const archiveTitles = {
  ledger:'做题台账',guide:'做题本说明', 'accounting-05':'会-05 · 恒等式的经济含义',
  'accounting-06':'会-06 · 流动与非流动','accounting-07':'会-07 · 货币资金与受限资金',
  accounting:'会计与财报分析',index:'索引',macro:'宏观经济学',micro:'微观经济学',finance:'金融学基础',market:'市场实务',
};
const archiveSchema=z.object({
  format:z.literal('economic-lab-notes-v1'),
  files:z.record(z.enum(Object.keys(archiveTitles) as (keyof typeof archiveTitles)[]),z.string().min(1).max(500_000).refine(v=>v.trim().length>0)),
  mastered:z.array(z.enum(['accounting-05','accounting-06','accounting-07'])).max(3),
});
export type Archive=z.infer<typeof archiveSchema>;
const stateSchema = z.object({
  archive:archiveSchema.optional(),
  entries:z.array(record).refine(records=>new Set(records.map(r=>r.id)).size===records.length),
  journal:z.record(z.string(),text), favorites:z.array(text), completed:z.array(text),
  recent:z.array(point), resume:point.nullable(), questions:z.array(question),
  attempts:z.record(z.string(),attempt), theme:z.enum(['light','dark']),
});
export type LabState = z.infer<typeof stateSchema>;
export const emptyState:LabState = {
  entries:[], journal:{}, favorites:[], completed:[], recent:[], resume:null, questions:[], attempts:{}, theme:'light',
};
const backupSchema = z.object({format:z.literal('economic-lab'), version:z.literal(1), exportedAt:timestamp, state:stateSchema});
interface LabDB extends DBSchema { workspace:{key:string;value:LabState} }
let database:ReturnType<typeof openDB<LabDB>>|undefined;
function db() {
  database ??= openDB<LabDB>('economic-lab',1,{upgrade(database){database.createObjectStore('workspace');}});
  return database;
}

export async function loadState() {
  const persisted = await (await db()).get('workspace','state');
  return persisted ? stateSchema.parse(persisted) : emptyState;
}

export async function changeState(update:(state:LabState)=>LabState) {
  const tx = (await db()).transaction('workspace','readwrite');
  const current = await tx.store.get('state') ?? emptyState;
  const next = update(current);
  const checked = stateSchema.safeParse(next);
  if (!checked.success) {
    tx.abort();
    await tx.done.catch(()=>undefined);
    throw new Error('存储校验失败，请检查输入。');
  }
  await tx.store.put(checked.data,'state');
  await tx.done;
  return checked.data;
}

export function exportBackup(state:LabState) {
  return JSON.stringify({format:'economic-lab',version:1,exportedAt:new Date().toISOString(),state},null,2);
}
export function parseArchive(input:string):Archive{
  try {return archiveSchema.parse(JSON.parse(input));}
  catch {throw new Error('档案格式不符，请选择“金融笔记-个人学习档案.json”。当前数据已保留。');}
}
export function mergeArchive(state:LabState,archive:Archive):LabState{
  return {...state,archive,completed:[...new Set([...state.completed,...archive.mastered.map(id=>'/library/'+id)])]};
}
export function parseBackup(text:string) {
  let input:unknown;
  try {input=JSON.parse(text);} catch {throw new Error('文件不是有效的 JSON。');}
  const parsed = backupSchema.safeParse(input);
  if (!parsed.success) throw new Error('备份结构或版本无效，当前数据已保留。');
  return parsed.data.state;
}

export function calibration(entries:Entry[]) {
  const buckets = Array.from({length:5},(_,index)=>({low:index*20, label:index===4?'80–100':index*20+'–'+(index*20+19),count:0,confidence:0,hits:0}));
  const resolved = entries.filter(entry=>['correct','incorrect'].includes(entry.versions.at(-1)!.outcome));
  for (const entry of resolved) {
    const original = entry.versions[0].confidence;
    const bucket = buckets[Math.min(4,Math.floor(original/20))];
    bucket.count++;
    bucket.confidence += original;
    bucket.hits += Number(entry.versions.at(-1)!.outcome==='correct');
  }
  return {
    total:resolved.length, hits:buckets.reduce((sum,bucket)=>sum+bucket.hits,0),
    buckets:buckets.map(b=>({...b,mean:b.count?b.confidence/b.count:null,actual:b.count?100*b.hits/b.count:null})),
  };
}

export function localDate(date=new Date()) {
  return new Date(date.getTime()-date.getTimezoneOffset()*60_000).toISOString().slice(0,10);
}
