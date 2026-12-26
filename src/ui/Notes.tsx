import { useState } from 'react';
import { NotebookPen } from 'lucide-react';
import type { WorkspaceProps } from './App';

export function Notes({route,state,update}:WorkspaceProps){
  const saved=state.journal[route]??'';
  const [draft,setDraft]=useState<string|null>(null);
  const [status,setStatus]=useState('');
  return <div className="notes">
    <div className="side-title"><NotebookPen size={16}/><h2>我的笔记</h2></div>
    <textarea aria-label="我的笔记" rows={4} placeholder="写下疑问、推导或反例…" value={draft??saved} onChange={event=>{setDraft(event.target.value);setStatus('');}}/>
    <div className="actions"><button className="btn secondary" disabled={draft===null||draft===saved} onClick={async()=>{
      if(draft!==null&&await update(current=>({...current,journal:{...current.journal,[route]:draft}}))){setDraft(null);setStatus('已保存');}
    }}>保存笔记</button><span className="muted" role="status">{status}</span></div>
  </div>;
}
