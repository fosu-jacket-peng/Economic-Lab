import { useRef, useState, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpenCheck, Check, CheckCircle2, ChevronRight, LockKeyhole, Search, Upload } from 'lucide-react';
import { accounting, byCode, byId, chapters, confusions, dictionary, entries, libraryIndex, modules, readings, review, routeFor, sections, studyQuestions, type Reading } from '../content/library';
import { archiveTitles, mergeArchive, parseArchive, type Archive, type LabState } from '../domain/storage';
import { bookmark, complete, titleFor, type WorkspaceProps } from './App';
import { BookmarkButton, PageTitle } from './common';
import { Notes } from './Notes';
import './library.css';

type DocName=keyof typeof archiveTitles;
const studyLink=(code:string)=>'#'+routeFor(code);
const isDone=(state:LabState,item:Reading)=>state.completed.includes('/library/'+item.id);
const worksheets=accounting.filter(t=>t.practice);
const sourceNote='摘自 2026 年 10–11 月的日报笔记。“当前”指记录当时。未注明出处的数字仅作读法示例，市场解释需结合原始数据和其他假设核查。';

function RichText({text,original=false}:{text:string;original?:boolean}){
  const markdown=original?text:text.replace(/([宏微金市会]-\d\d)/g,code=>byCode(code)?'['+code+']('+studyLink(code)+')':code);
  return <div className="nb-prose">
    <Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
      a:({href,children})=>!original&&href?.startsWith('#/library/')?<a href={href}>{children}</a>:
        href&&/^https?:\/\//i.test(href)?<a href={href} target="_blank" rel="noopener noreferrer">{children}</a>:<span>{children}</span>,
      img:()=>null,
      table:({children})=><div className="nb-scroll"><table>{children}</table></div>,
      h1:({children})=><h2>{children}</h2>,
      pre:({children})=><div className="nb-pre">{children}</div>,
      code:({children})=>typeof children==='string'&&children.includes('\n   ↓')?
        <ol className="nb-flow">{children.trim().split(/\s*↓\s*/).map((line,i)=><li key={i}>{i>0&&<ArrowDown size={17}/>}<span>{line}</span></li>)}</ol>
        :<code>{children}</code>,
    }}>{markdown}</Markdown>
  </div>;
}

function Filter({query,setQuery,placeholder}:{query:string;setQuery:(q:string)=>void;placeholder:string}){
  return <label className="nb-filter"><Search size={17}/><input type="search" placeholder={placeholder} aria-label={placeholder} value={query} onChange={e=>setQuery(e.target.value)}/></label>;
}
function Panel({children,heading}:{children:ReactNode;heading:string}){
  return <section className="panel nb-panel"><h2>{heading}</h2>{children}</section>;
}
function EntryRow({item,state,showType=false}:{item:Reading;state:LabState;showType?:boolean}){
  return <a className="nb-row" href={studyLink(item.code)}>
    <span className="nb-code">{item.code}</span><span>{item.title}</span>
    {showType&&<small className={item.practice?'nb-practical':''}>{item.kind}</small>}
    {isDone(state,item)?<CheckCircle2 className="nb-done" aria-label="已学习" size={16}/>:<ChevronRight size={15}/>}
  </a>;
}
function EntryLink({code,short}:{code:string;short?:string}){
  const item=byCode(code)!;
  return <a className="side-row" href={studyLink(code)}><span>{code} · {short??item.title}</span><ArrowRight size={14}/></a>;
}
function Progress({items,state}:{items:Reading[];state:LabState}){
  const count=items.filter(item=>isDone(state,item)).length;
  const next=items.find(item=>!isDone(state,item));
  return <div className="nb-progress">
    <div><strong>{items===readings?'概念笔记':'会计案例'}</strong><span>{count} / {items.length} 已学习</span></div>
    <progress max={items.length} value={count} aria-label="学习进度"/>
    {next?<a href={studyLink(next.code)}>下一篇 · {next.code} {next.title}<ArrowRight size={15}/></a>:<span>全部学完，可以回到收藏复习。</span>}
  </div>;
}

function Directory({state,id}:WorkspaceProps){
  const [query,setQuery]=useState('');
  const ledger=id==='accounting';
  const [only,setOnly]=useState(false);
  const [series,setSeries]=useState('');
  const q=query.trim().toLowerCase();
  const filtered=entries.filter((item,i)=>{
    const index=libraryIndex[i];
    return (index.name+' '+index.terms+' '+(state.journal['/library/'+item.id]??'')).toLowerCase().includes(q);
  });
  const matches=(item:Reading)=>!only||!isDone(state,item);
  const groups=ledger?modules.map(m=>({name:m.name,aim:m.aim,label:m.letter,items:accounting.filter(n=>n.group===m.name&&matches(n))})):
    chapters.map((m,i)=>({name:m.name,aim:m.aim,label:'0'+(i+1),items:readings.filter(n=>n.group===m.name&&matches(n)&&n.code.startsWith(series))}));
  return <div className="reading-layout">
    <div className="nb-stack">
      <div className="nb-tools">
        <Filter query={query} setQuery={setQuery} placeholder="搜索两条路线的编号、标题、正文或随笔"/>
        {!q&&<>{!ledger&&<select value={series} onChange={e=>setSeries(e.target.value)} aria-label="按原分类筛选">
          <option value="">全部分类</option>{['微观经济学','宏观经济学','金融学基础','市场实务'].map(s=><option key={s} value={s[0]}>{s}</option>)}
        </select>}
        <label><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/> 未学</label></>}
      </div>
      {q?<Panel heading={'跨路线检索 · '+filtered.length+' 条'}>
        {filtered.map(n=><EntryRow key={n.id} item={n} state={state} showType/>)}
        {!filtered.length&&<p>没有匹配的笔记。可换一个关键词，或到<a href="#/library/terms">术语速查</a>查找。</p>}
      </Panel>:<>
        {ledger&&<Panel heading="康源药业 · 连续案例">
          <p>从一笔赊销开始，追踪利润、回款和可动用资金。三组共 12 题，金额单位为万元，全部为模拟案例。</p>
          {worksheets.filter(matches).map(n=><EntryRow key={n.code} item={n} state={state} showType/>)}
          {worksheets.every(t=>!matches(t))&&<p>案例均已学习，可取消“未学”筛选后复习。</p>}
        </Panel>}
        {groups.map(g=>g.items.length>0&&<section className="panel nb-chapter" key={g.label}>
          <header><span>{g.label}</span><div><h2>{g.name}</h2><p>{g.aim}</p></div></header>
          {g.items.map(n=><EntryRow key={n.code} item={n} state={state} showType={ledger}/>)}
        </section>)}
        {!groups.some(g=>g.items.length)&&<p className="empty">本分类已学完，取消筛选可查看全部。</p>}
      </>}
    </div>
    <aside className="nb-stack">
      <Progress items={ledger?worksheets:readings} state={state}/>
      {!ledger?<><Panel heading="专题阅读 · 黄金为什么涨跌">
        <p>先拆解持有黄金的机会成本，再检查利率和美元走势是否支持你的解释。</p>
        <EntryLink code="微-03" short="机会成本"/><EntryLink code="金-01" short="利率"/><EntryLink code="金-05" short="美债收益率"/><EntryLink code="金-03" short="汇率"/>
        <a className="text-link" href="#/gold">对照黄金历史走势 <ArrowUpRight size={14}/></a>
      </Panel>
      <Panel heading="读日报时遇到生词">
        <p>按原编号查找概念。日报和央行专题的 {dictionary.length} 条释义都能跳到对应笔记。</p>
        <a href="#/library/terms" className="text-link">查术语 <ArrowRight size={14}/></a>
      </Panel></>:<>
      <Panel heading="从练习到真实财报"><p>八个模块共 46 讲。标为“学习提纲”的条目保留原计划和问题，可以边读公司报表边补充笔记。</p>
        <a className="text-link" href="#/reports">打开财报解读 <ArrowRight size={14}/></a>
      </Panel>
      <Panel heading="八个易混点"><RichText text={confusions.map(line=>'- '+line).join('\n')}/></Panel></>}
      <a className="nb-private" href="#/library/archive"><LockKeyhole size={14}/>{state.archive?'查看原始笔记与批改':'导入个人学习档案'} <ChevronRight size={14}/></a>
    </aside>
  </div>;
}

function Dictionary(){
  const [query,setQuery]=useState('');
  const [group,setGroup]=useState('');
  const rows=dictionary.filter(d=>(!group||group===d.group)&&(d.name+d.meaning+d.code).toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="nb-stack">
    <div className="nb-tools">
      <Filter query={query} setQuery={setQuery} placeholder="查术语、释义或编号，例如 DR001"/>
      <select aria-label="术语来源" value={group} onChange={e=>setGroup(e.target.value)}><option value="">全部来源</option><option value="日报">日报用语</option><option value="央行">央行专题</option></select>
    </div>
    <Panel heading={'术语与读法 · '+rows.length+' 条'}><p>{sourceNote}</p>
      {rows.map(d=><a key={d.group+d.name} className="nb-term" href={studyLink(d.code)}><strong><small>{d.group}</small>{d.name}</strong><span>{d.meaning}</span><span className="nb-code">{d.code} ↗</span></a>)}
      {!rows.length&&<p>没有找到，尝试缩短关键词或切换到全部来源。</p>}
    </Panel>
  </div>;
}

function Questions(props:WorkspaceProps){
  const {state,update}=props;
  return <div className="reading-layout">
    <Panel heading="从日报延伸的六个问题">
      {studyQuestions.map(([text,route],index)=>{
        const id='library-q-'+index;
        const saved=state.questions.find(item=>item.id===id);
        return <div className="nb-research" key={id}>
          <div><strong>{text}</strong>{route!==props.route&&<a href={'#'+route}>参考 · {titleFor(route)} ↗</a>}</div>
          <button className="btn secondary" disabled={!!saved} onClick={()=>void update(current=>current.questions.some(item=>item.id===id)?current:
            {...current,questions:[{id,text,done:false,route},...current.questions]})}>{saved?saved.done?'已解决':'已加入':'加入工作台'}</button>
        </div>;
      })}
      <a className="text-link" href="#/">到工作台跟踪问题 <ArrowRight size={14}/></a>
    </Panel>
    <aside className="panel inspector"><h2>先写下自己的解释</h2><p>哪些事实会让你改变判断？把可验证的部分写入<a href="#/journal">认知记录</a>。</p><Notes {...props}/></aside>
  </div>;
}

function ArchivePage({state,update}:WorkspaceProps){
  const input=useRef<HTMLInputElement>(null);
  const [message,setMessage]=useState('');
  const [active,setActive]=useState<DocName>('ledger');
  const [pending,setPending]=useState<Archive>();
  const archive=state.archive;
  return <div className="nb-stack">
    <Panel heading={archive?'个人学习档案 · 已保存至此浏览器':'导入个人学习档案'}>
      <p>可选导入 11 份 Markdown 原文，包括历史作答、逐题批改和追问。文件在当前浏览器内读取，不会上传。它会随工作区 JSON 备份一起导出。</p>
      <input hidden type="file" ref={input} accept=".json,application/json" aria-label="个人学习档案文件" onChange={async e=>{
        const file=e.target.files?.[0]; e.target.value='';
        if(!file)return;
        setPending(undefined);setMessage('');
        try{
          if(file.size>5000000)throw new Error('请选择小于 5 MB 的个人学习档案。');
          setPending(parseArchive(await file.text()));
        }catch(err){setMessage(err instanceof Error?err.message:'读取失败');}
      }}/>
      {pending?<div>
        <p>将导入 {Object.keys(pending.files).length} 份原文和 {pending.mastered.length} 项已掌握进度。{archive?'这会替换已导入的原文。':''}网页上的笔记、作答和已有学习进度都会保留。</p>
        <div className="actions"><button className="btn primary" onClick={async()=>{
          if(await update(current=>mergeArchive(current,pending))){setPending(undefined);setMessage('导入成功，已合并学习进度。');setActive('ledger');}
        }}>确认导入</button><button className="btn secondary" onClick={()=>setPending(undefined)}>取消</button></div>
      </div>:<button className="btn secondary" onClick={()=>input.current?.click()}><Upload size={16}/>选择个人学习档案</button>}
      {message&&<p role="status">{message}</p>}
    </Panel>
    {archive&&<div className="reading-layout nb-archive">
      <aside className="panel nb-panel"><h2>原始文件</h2>
        {(Object.keys(archiveTitles) as DocName[]).map(key=><button key={key} className="side-row" aria-pressed={key===active} onClick={()=>setActive(key)}>{archiveTitles[key]}<ChevronRight size={14}/></button>)}
        <a className="text-link" href={'#/library/'+(worksheets.find(n=>!isDone(state,n))?.id??'accounting')}>继续会计学习 <ArrowRight size={14}/></a>
      </aside>
      <article className="panel nb-article"><RichText text={archive.files[active]} original/></article>
    </div>}
  </div>;
}

function Exercise({item,props,index}:{item:Reading;props:WorkspaceProps;index:number}){
  const {route,state,update}=props;
  const key=route+'/q'+(index+1);
  const previous=state.attempts[key];
  const [draft,setDraft]=useState<string>();
  const [busy,setBusy]=useState(false);
  const text=draft??previous?.text??'';
  const changed=text!==previous?.text;
  const revealed=previous?.revealed&&!changed;
  const question=item.practice!.questions[index];
  async function save(reveal:boolean){
    setBusy(true);
    if(await update(current=>({...current,attempts:{...current.attempts,[key]:{text,revealed:reveal}}})))setDraft(undefined);
    setBusy(false);
  }
  return <section className="nb-exercise">
    <h3>{question.title}</h3>
    <RichText text={question.prompt}/>
    <textarea rows={4} disabled={busy} aria-label={question.title+' 我的作答'} placeholder="写下计算过程和判断依据…" value={text} onChange={e=>setDraft(e.target.value)}/>
    <div className="actions">
      <button className="btn primary" disabled={busy||!text.trim()} onClick={()=>void save(!revealed)}>{revealed?'收起自查':'保存并查看自查'}</button>
      <button className="btn secondary" disabled={busy||!text.trim()||!changed} onClick={()=>void save(false)}>存草稿</button>
      <span role="status">{previous&&!changed?'已保存':draft!==undefined?'未保存':''}</span>
    </div>
    {revealed&&<div className="nb-check"><strong>自查要点</strong><p>{review[item.code][index]}</p></div>}
  </section>;
}

function PersonalOriginal({archive,item}:{archive:Archive;item:Reading}){
  const [open,setOpen]=useState(false);
  return <details className="nb-original" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>查阅个人做题本原文 · 含原答与批改栏</summary>
    {open&&<RichText text={archive.files[item.id as DocName]} original/>}
  </details>;
}

function Article({item,props}:{item:Reading;props:WorkspaceProps}){
  const {state,update,route}=props;
  const isAccounting=item.code.startsWith('会');
  const group=isAccounting?accounting:readings;
  const index=group.findIndex(n=>n.id===item.id);
  const prev=group[index-1],next=group[index+1];
  const done=isDone(state,item);
  const refs=Array.from(new Set([item.related,...Array.from(item.body.matchAll(/[宏微金市会]-\d\d/g),m=>m[0])])).filter(c=>c!==item.code&&byCode(c)).slice(0,5);
  const isOutline=isAccounting&&!item.practice;
  return <>
    <a className="back-link" href={isAccounting?'#/library/accounting':'#/library'}>← {isAccounting?'会计与财报':'宏观与市场'} · {item.group}</a>
    <PageTitle tag={item.code+' / '+item.kind} title={item.title}
      description={!isAccounting?item.prompt:isOutline?'本讲目前收录原提纲。结合模块练习读财报，把自己的推导和疑问写在笔记里。':'康源药业 · 虚构教学案例 · 单位为万元。请先独立作答，然后逐题展开自查。'}
      actions={<BookmarkButton active={state.favorites.includes(route)} onToggle={()=>void update(bookmark(route))}/>}/>
    <div className="reading-layout">
      <article className="panel nb-article">
        {!isAccounting&&<p className="nb-caption">{sourceNote}</p>}
        {item.code==='会-07'&&<div className="nb-check"><strong>衔接会-06 · 从 800 到 530</strong><p>在上一讲的 4500 万元流动负债上，再计提未付利息 120 万元和工资 150 万元。现金不变，流动负债增至 4770 万元，营运资本为 5300 − 4770 = 530 万元。</p></div>}
        {isOutline&&<h2>本讲要点</h2>}
        <RichText text={item.body}/>
        {isAccounting&&<div className="nb-check"><strong>本模块的财报练习</strong><p>{item.prompt}</p><a className="text-link" href={'#'+item.link}>{titleFor(item.link)} <ArrowUpRight size={14}/></a></div>}
        {item.practice&&<>
          <h2>独立作答</h2>
          {item.practice.questions.map((q,i)=><Exercise key={q.title} item={item} props={props} index={i}/>)}
          {state.archive?<PersonalOriginal archive={state.archive} item={item}/>:<a className="back-link" href="#/library/archive">导入旧做题本，查看原始作答与批改 →</a>}
        </>}
        <footer className="nb-actions">
          <button className={'btn '+(done?'secondary':'primary')} aria-pressed={done} onClick={()=>void update(done?
            current=>({...current,completed:current.completed.filter(r=>r!==route)}):complete(route))}>
            {done?<Check size={15}/>:<BookOpenCheck size={15}/>}{done?'已学习 · 撤销':isOutline?'标记提纲已读':'标记已学习'}
          </button>
          {next&&<a className="text-link" href={studyLink(next.code)}>下一篇 · {next.code}<ArrowRight size={15}/></a>}
        </footer>
      </article>
      <aside className="panel inspector reading-aside nb-aside">
        <h2>{isAccounting?'财报对照':'动手验证'}</h2>
        <a className="side-row" href={'#'+item.link}>{titleFor(item.link)} <ArrowUpRight size={15}/></a>
        {item.code==='金-02'&&<a className="side-row" href="#/experiments/bond">债券价格与利率实验 <ArrowUpRight size={15}/></a>}
        {item.code==='宏-02'&&<a className="side-row" href="#/lessons/cpi">消费者价格指数 <ArrowUpRight size={15}/></a>}
        {refs.length>0&&<><h3>关联笔记</h3>{refs.map(code=><EntryLink key={code} code={code}/>)}</>}
        <Notes {...props}/>
        <h3>学习顺序 · {index+1} / {group.length}</h3>
        {prev&&<EntryLink code={prev.code} short={'上一篇 · '+prev.title}/>}
        {next&&<EntryLink code={next.code} short={'下一篇 · '+next.title}/>}
      </aside>
    </div>
  </>;
}

export default function LibraryPage(props:WorkspaceProps){
  const {id}=props;
  const item=byId(id);
  if(item)return <Article item={item} props={props}/>;
  return <div className="nb">
    <PageTitle tag="学习资料 / 日报笔记" title="金融笔记" description="读懂一条经济新闻，或读懂一家公司的报表。保留笔记原编号，按问题和前置知识重新编排。"/>
    <nav aria-label="笔记分类" className="nb-tabs">
      {sections.map(tab=><a key={tab.id} href={'#/library'+(tab.id?'/'+tab.id:'')} aria-current={tab.id===(id??'')?'page':undefined}>{tab.label}</a>)}
    </nav>
    {id==='archive'?<ArchivePage {...props}/>:id==='terms'?<Dictionary/>:id==='questions'?<Questions {...props}/>:<Directory {...props}/>}
  </div>;
}
