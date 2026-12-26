import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Boxes, ChevronRight, DatabaseBackup, FlaskConical, GitBranch, History, LayoutGrid, Menu, Moon, NotebookPen, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react';
import { concepts, conceptById } from '../content/graph';
import { lessons, lessonById } from '../content/lessons';
import { ChartSpline, FileSpreadsheet, Library } from 'lucide-react';
import { byId, libraryTitle, libraryIndex } from '../content/library';
import { events } from '../content/gold';
import { reports, reportFor } from '../content/reports';
import { experiments } from '../content/experiments';
import { changeState, emptyState, loadState, type LabState } from '../domain/storage';
import { Dashboard } from './Dashboard';
import { Modal } from './common';
const GraphPage = lazy(()=>import('./GraphPage'));
const LessonPage = lazy(()=>import('./LessonPage'));
const ExperimentsPage = lazy(()=>import('./ExperimentsPage'));
const HistoryPage = lazy(()=>import('./HistoryPage'));
const JournalPage = lazy(()=>import('./JournalPage'));
const BackupPage = lazy(()=>import('./BackupPage'));
const GoldPage = lazy(()=>import('./GoldPage'));
const ReportsPage = lazy(()=>import('./ReportsPage'));
const LibraryPage = lazy(()=>import('./LibraryPage'));

export const navigation = [
  {link:'/',label:'学习工作台',icon:LayoutGrid},
  {link:'/graph',label:'知识图谱',icon:GitBranch},
  {link:'/lessons',label:'知识讲解',icon:BookOpen},
  {link:'/library',label:'金融笔记',icon:Library},
  {link:'/experiments',label:'交互实验室',icon:FlaskConical},
  {link:'/history',label:'历史时光机',icon:History},
  {link:'/gold',label:'黄金历史回溯',icon:ChartSpline},
  {link:'/reports',label:'财报解读',icon:FileSpreadsheet},
  {link:'/journal',label:'认知记录',icon:NotebookPen},
  {link:'/backup',label:'数据与备份',icon:DatabaseBackup},
];
export type WorkspaceProps={state:LabState; update: (callback:(current:LabState)=>LabState)=>Promise<boolean>; route:string; id?:string};
export const go = (route:string) => {window.location.hash=route;};
export const bookmark = (route:string) => (state:LabState):LabState =>
  ({...state,favorites:state.favorites.includes(route)?state.favorites.filter(path=>path!==route):[route,...state.favorites]});
export const complete = (route:string) => (state:LabState):LabState =>
  ({...state,completed:state.completed.includes(route)?state.completed:[route,...state.completed]});
export function titleFor(route:string) {
  const [,section,id]=route.split('/');
  if (section==='graph'&&id) return conceptById[id]?.name ?? '知识图谱';
  if (section==='lessons'&&id) return lessonById[id]?.title ?? '知识讲解';
  if (section==='experiments'&&id) return experiments.find(item=>item.id===id)?.title ?? '交互实验室';
  if (section==='history'&&id) return '2008 年全球金融危机';
  if (section==='gold'&&id) return '黄金 · '+(events.find(item=>item.date.startsWith(id))?.title??'历史回溯');
  if (section==='reports'&&id) return (reportFor(id)?.name??id)+' · 财报解读';
  if (section==='library'&&id) return libraryTitle(id);
  return navigation.find(item=>item.link===route)?.label ?? '学习工作台';
}
function readRoute() {
  const path=window.location.hash.slice(1);
  return path.startsWith('/')?path:'/';
}
const searchable = [
  ...reports.map(r=>({name:r.name+' · '+r.title,sub:'财报解读',path:'/reports/'+r.ticker,terms:r.ticker+' '+r.sector+' 财报'})),
  ...events.map(item=>({name:item.title,sub:'黄金回溯',path:'/gold/'+item.date.slice(0,7),terms:item.date+' 黄金 '+item.fact})),
  ...navigation.slice(1).map(item=>({name:item.label,sub:'导航',path:item.link,terms:item.label})),
  ...concepts.map(node=>({name:node.name,sub:'知识节点',path:'/graph/'+node.id,terms:node.symbol+' '+node.intro})),
  ...lessons.map(lesson=>({name:lesson.title,sub:'深度讲解',path:'/lessons/'+lesson.id,terms:lesson.id+' '+lesson.hook})),
  ...experiments.map(item=>({name:item.title,sub:'交互实验',path:'/experiments/'+item.id,terms:item.question})),
  {name:'2008 年全球金融危机',sub:'历史案例',path:'/history/2008',terms:'雷曼 次贷 大衰退'},
  ...libraryIndex,
];

export function App() {
  const [route,setRoute]=useState(readRoute);
  const [state,setState]=useState(emptyState);
  const [ready,setReady]=useState(false);
  const [notice,setNotice]=useState('');
  const [storageError,setStorageError]=useState(false);
  const [collapsed,setCollapsed]=useState(false);
  const [mobile,setMobile]=useState(false);
  const [search,setSearch]=useState(false);
  const [query,setQuery]=useState('');
  const channel=useRef<BroadcastChannel|null>(null);
  const [,section,id] = route.split('/');
  const active=navigation.find(item=>item.link===(section?'/'+section:'/'));
  const studyRoute=section==='gold'||!!id&&(
    (section==='library'&&!!byId(id))||
    (section==='reports'&&!!reportFor(id))||
    (section==='graph'&&!!conceptById[id])||
    (section==='lessons'&&!!lessonById[id])||
    (section==='experiments'&&experiments.some(item=>item.id===id))||
    (section==='history'&&id==='2008')
  );

  useEffect(()=>{
    const refresh=()=>void loadState().then(setState).catch(()=>{setNotice('无法读取本地数据。');setStorageError(true);});
    void loadState().then(next=>{setState(next);setReady(true);}).catch(()=>{setNotice('浏览器无法读取本地存储，个人数据未载入。');setStorageError(true);setReady(true);});
    if ('BroadcastChannel' in window) {
      const listener=new BroadcastChannel('economic-lab-workspace');
      channel.current=listener;
      listener.onmessage=refresh;
      return ()=>{listener.close();channel.current=null;};
    }
  },[]);
  const update=useCallback<WorkspaceProps['update']>(async callback=>{
    try {setState(await changeState(callback));channel.current?.postMessage('changed');return true;}
    catch(error){setNotice(error instanceof Error?error.message:'保存失败，请检查浏览器存储。');return false;}
  },[]);
  useEffect(()=>{
    const onRoute=()=>{setRoute(readRoute());setMobile(false);window.scrollTo(0,0);};
    const onKey=(event:KeyboardEvent)=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();setQuery('');setSearch(value=>!value);}};
    window.addEventListener('hashchange',onRoute);
    window.addEventListener('keydown',onKey);
    return ()=>{window.removeEventListener('hashchange',onRoute);window.removeEventListener('keydown',onKey);};
  },[]);
  useEffect(()=>{document.documentElement.dataset.theme=state.theme;},[state.theme]);
  useEffect(()=>{
    if(!ready||storageError||!studyRoute)return;
    const point={route,at:new Date().toISOString()};
    void update(current=>({...current,resume:point,recent:[point,...current.recent.filter(item=>item.route!==route)].slice(0,12)}));
  },[route,ready,storageError,update,studyRoute]);
  const props={state,update,route,id};
  let page:ReactNode;
  switch(section){
    case 'library':page=<LibraryPage key={route} {...props}/>;break;
    case 'gold':page=<GoldPage {...props}/>;break;
    case 'reports':page=<ReportsPage {...props}/>;break;
    case 'graph':page=<GraphPage {...props}/>;break;
    case 'lessons':page=<LessonPage {...props}/>;break;
    case 'experiments':page=<ExperimentsPage {...props}/>;break;
    case 'history':page=<HistoryPage {...props}/>;break;
    case 'journal':page=<JournalPage {...props}/>;break;
    case 'backup':page=<BackupPage {...props}/>;break;
    default:page=<Dashboard {...props}/>;
  }
  const normalized=query.trim().toLowerCase();
  const results=[
    ...searchable,
    ...state.entries.map(entry=>({name:entry.versions.at(-1)!.statement,sub:'认知记录',path:'/journal/'+entry.id,terms:entry.versions.at(-1)!.rationale})),
  ].filter(item=>normalized?(item.name+' '+item.terms).toLowerCase().includes(normalized):item.sub!=='导航')
    .sort((a,b)=>Number(b.name.toLowerCase().includes(normalized))-Number(a.name.toLowerCase().includes(normalized))).slice(0,12);
  const shortcut=/Mac/.test(navigator.platform)?'⌘ K':'Ctrl K';
  return <div className={'app '+(collapsed?'is-collapsed':'')}>
    {mobile&&<button aria-label="关闭侧栏" className="scrim" onClick={()=>setMobile(false)}/>}
    <aside className={'sidebar '+(mobile?'open':'')}>
      <a className="brand" href="#/" aria-label="Economic Lab 首页"><div className="brand-mark"><Boxes size={22} strokeWidth={1.8}/></div><div className="brand-text"><strong>Economic Lab</strong><span>个人经济认知实验室</span></div></a>
      <div className="nav-block"><div className="nav-label">学习空间</div>
      <nav aria-label="主导航">{navigation.slice(0,-1).map(item=><a key={item.link} href={'#'+item.link} title={item.label} aria-current={active===item?'page':undefined} className={active===item?'active':''}><item.icon size={18}/><span>{item.label}</span></a>)}</nav></div>
      <div className="nav-block system-nav"><div className="nav-label">工作区</div><nav aria-label="工作区导航">{navigation.slice(-1).map(item=><a key={item.link} href={'#'+item.link} title={item.label} aria-current={active===item?'page':undefined} className={active===item?'active':''}><item.icon size={18}/><span>{item.label}</span></a>)}</nav></div>
      <div className="sidebar-foot"><div className="local-status"><span className="status-dot"/><div><strong>{storageError?'存储异常':'本地工作区'}</strong><small>{ready&&!storageError?'个人数据保存在此浏览器':'请检查数据与备份'}</small></div></div>
      <button className="icon-btn desktop-toggle" onClick={()=>setCollapsed(value=>!value)} title={collapsed?'展开侧栏':'折叠侧栏'} aria-label={collapsed?'展开侧栏':'折叠侧栏'}>{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="crumb"><button className="icon-btn mobile-toggle" aria-label="打开导航" onClick={()=>setMobile(true)}><Menu size={21}/></button><span className="crumb-home">个人工作区</span><ChevronRight size={14}/><strong>{active?.label??'学习工作台'}</strong></div>
      <div className="top-actions"><button className="search-trigger" aria-label="搜索知识、实验或记录" onClick={()=>{setQuery('');setSearch(true);}}><Search size={16}/><span>搜索知识、实验或记录</span><kbd>{shortcut}</kbd></button><button className="icon-btn theme-toggle" aria-label={state.theme==='light'?'切换深色模式':'切换浅色模式'} onClick={()=>void update(current=>({...current,theme:current.theme==='light'?'dark':'light'}))}>{state.theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button></div></header>
      <main className="page-content">{notice&&<div className="notice" role="alert">{notice}<button className="icon-btn" aria-label="关闭提示" onClick={()=>setNotice('')}><X size={16}/></button></div>}
      {ready?<Suspense fallback={<div className="empty">正在打开工作区…</div>}>{page}</Suspense>:<div className="empty">正在读取本地工作区…</div>}</main>
    </div>
    {search&&<Modal title="全局搜索" onClose={()=>setSearch(false)}>
      <div className="search-box"><Search size={19}/><input autoFocus placeholder="输入 GDP、债券、危机或观点…" value={query} onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&results[0]){go(results[0].path);setSearch(false);}}}/></div>
      <div className="search-results">{results.length?results.map(item=><button key={item.path} onClick={()=>{go(item.path);setSearch(false);}}><div><strong>{item.name}</strong><small>{item.sub}</small></div><ArrowRight size={16}/></button>):<div className="empty">没有匹配的内容。</div>}</div>
    </Modal>}
  </div>;
}
