import { useRef, useState } from 'react';
import { DatabaseBackup, Download, FileText, Upload } from 'lucide-react';
import { exportBackup, localDate, parseBackup, type LabState } from '../domain/storage';
import { titleFor, type WorkspaceProps } from './App';
import { Modal, PageTitle } from './common';

function download(filename:string,content:string,mime:string){
  const url=URL.createObjectURL(new Blob([content],{type:mime}));
  const link=document.createElement('a');
  link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function BackupPage({state,update}:WorkspaceProps){
  const [incoming,setIncoming]=useState<LabState|null>(null);
  const [message,setMessage]=useState('');
  const [error,setError]=useState(false);
  const [restoring,setRestoring]=useState(false);
  const fileInput=useRef<HTMLInputElement>(null);
  const noteCount=Object.values(state.journal).filter(item=>item.trim()).length;
  return <>
    <PageTitle tag="工作区管理" title="数据与备份" description="观点版本、学习进度、笔记和收藏保存在此浏览器的 IndexedDB 中。"/>
    <div className="backup-layout">
      <section className="panel reading"><div className="side-title"><DatabaseBackup size={19}/><h2>完整备份</h2></div><p>导出 JSON 文件，用于迁移浏览器或恢复个人工作区。备份含 {state.entries.length} 条观点、{noteCount} 篇笔记和 {state.favorites.length} 条收藏。</p>
        {state.archive&&<p>完整备份含个人学习档案和原始作答，请妥善保管。</p>}
        <button className="btn primary" onClick={()=>{download('economic-lab-'+localDate()+'.json',exportBackup(state),'application/json;charset=utf-8');setError(false);setMessage('已生成完整备份。');}}><Download size={17}/> 导出 JSON</button>
      </section>
      <section className="panel reading"><div className="side-title"><Upload size={19}/><h2>从 JSON 恢复</h2></div><p>选择实验室导出的备份，检查内容后确认替换本地工作区。</p>
        <input className="sr-only" type="file" accept=".json,application/json" ref={fileInput} aria-label="选择工作区备份" onChange={async event=>{
          const file=event.currentTarget.files?.[0];event.currentTarget.value='';
          if(!file)return;
          try {setIncoming(parseBackup(await file.text()));setMessage('');setError(false);}
          catch(problem){setError(true);setMessage(problem instanceof Error?problem.message:'无法读取备份。');}
        }}/>
        <button className="btn secondary" onClick={()=>fileInput.current?.click()}><Upload size={17}/> 选择备份文件</button>
      </section>
      <section className="panel reading"><div className="side-title"><FileText size={19}/><h2>笔记导出</h2></div><p>将各学习页面的笔记汇总为 Markdown，可在 VSCode 或 Obsidian 中继续编辑。</p>
        <button className="btn secondary" disabled={!noteCount} onClick={()=>download('economic-lab-notes-'+localDate()+'.md','# Economic Lab 笔记\n\n'+Object.entries(state.journal).filter(([,note])=>note.trim()).map(([path,note])=>'## '+titleFor(path)+'\n\n'+note).join('\n\n'),'text/markdown;charset=utf-8')}><Download size={17}/> 导出 Markdown</button>
      </section>
    </div>
    {message&&<p className={error?'notice':'success'} role={error?'alert':'status'}>{message}</p>}
    {incoming&&<Modal title="恢复此备份" onClose={()=>{if(!restoring)setIncoming(null);}}><p>该备份包含 {incoming.entries.length} 条认知记录、{incoming.favorites.length} 条收藏和 {incoming.completed.length} 条完成记录。确认后会以备份内容替换此浏览器的本地工作区。</p>
      <div className="actions"><button className="btn secondary" onClick={()=>setIncoming(null)} disabled={restoring}>取消</button><button className="btn primary" disabled={restoring} onClick={async()=>{
        setRestoring(true);
        if(await update(()=>incoming)){setIncoming(null);setMessage('已恢复工作区。');}
        setRestoring(false);
      }}>确认恢复</button></div>
    </Modal>}
  </>;
}
