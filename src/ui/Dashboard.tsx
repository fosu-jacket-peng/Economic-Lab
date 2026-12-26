import { useState } from 'react';
import { Activity, ArrowRight, ArrowUpRight, BookOpen, Bookmark, Check, CircleHelp, Clock3, FlaskConical, GitBranch, History, NotebookPen, Plus, TrendingUp, Wallet } from 'lucide-react';
import { experiments } from '../content/experiments';
import { lessons } from '../content/lessons';
import { type WorkspaceProps, titleFor } from './App';
import { Chart, Modal, SectionTitle } from './common';

const featuredQuestions = [
  {id:'q-cpi',text:'为什么 CPI 同比涨幅放缓，物价仍可能上涨？',route:'/lessons/cpi',done:false},
  {id:'q-gdp',text:'GDP 上升时，居民收入一定增加吗？',route:'/lessons/gdp',done:false},
  {id:'q-yield',text:'降息时，长期债券的收益率也会下降吗？',route:'/graph/yield-curve',done:false},
];
const experimentIcons=[TrendingUp,Activity,Wallet];
const heroChart={
  animation:false, grid:{left:31,right:13,top:16,bottom:29},
  xAxis:{type:'category',data:['0','1','2','3','4','5','6','7','8','9','10'],axisLabel:{color:'#537c6c',interval:4,fontSize:10},axisTick:{show:false},axisLine:{lineStyle:{color:'#aecdc0'}}},
  yAxis:{type:'value',min:50,max:100,interval:25,axisLabel:{color:'#537c6c',fontSize:10},splitLine:{lineStyle:{color:'#b9d8cc',type:'dotted'}}},
  tooltip:{trigger:'axis',valueFormatter:(value:unknown)=>Number(value).toFixed(1)},
  series:[
    {name:'年通胀率 0%',type:'line',symbol:'none',data:Array(11).fill(100),lineStyle:{color:'#73a996',width:1.5,type:'dashed'}},
    {name:'年通胀率 5%',type:'line',symbol:'none',data:Array.from({length:11},(_,t)=>100/1.05**t),lineStyle:{color:'#177b60',width:2.5},areaStyle:{color:'rgba(63,149,118,.16)'}},
  ],
};

export function Dashboard({state,update}:WorkspaceProps) {
  const [questionOpen,setQuestionOpen]=useState(false);
  const date=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
  const pending=state.entries.filter(entry=>entry.versions.at(-1)!.outcome==='pending');
  const questions=[...state.questions.filter(q=>!featuredQuestions.some(item=>item.id===q.id)),...featuredQuestions.map(q=>state.questions.find(item=>item.id===q.id)??q)];
  const openQuestions=questions.filter(q=>!q.done);
  const resume=state.resume?.route??'/lessons/gdp';
  const recent=state.recent.slice(0,4);
  return <div className="dashboard">
    <header className="dashboard-heading"><div><div className="eyebrow"><span className="status-dot"/> 个人研究工作台</div><h1>学习工作台</h1><p>从一个问题出发，推演经济机制，用证据复盘判断。</p></div><div className="date-label"><Clock3 size={15}/>{date}</div></header>
    <div className="dashboard-grid">
      <div className="dash-main">
        <section className="hero">
          <div className="hero-copy"><div className="hero-kicker"><BookOpen size={16}/>{state.resume?'继续上次学习':'开始学习'}</div>
            <h2>{titleFor(resume)}</h2><p>{resume==='/lessons/gdp'?'从一杯咖啡出发，理解增加值、国民账户和实际产出。':'回到上次阅读的内容，沿着关联知识继续推演。'}</p>
            <a className="btn primary" href={'#'+resume}>{state.resume?'继续学习':'进入讲解'}<ArrowRight size={16}/></a>
          </div>
          <a href="#/experiments/inflation" className="hero-visual" title="打开购买力实验">
            <div className="hero-chart-label"><span>购买力随时间变化</span><span>模拟 · 基年 = 100</span></div>
            <Chart option={heroChart} label="模拟购买力曲线，固定名义金额，年通胀率 5% 时十年后购买力约 61.4" minimal/>
          </a>
        </section>
        <section className="panel notebook-strip">
          <a href="#/library"><BookOpen size={17}/>金融笔记 <small>{state.completed.filter(path=>path.startsWith('/library/')&&!path.includes('accounting')).length} / 27</small></a>
          <div><a className="text-link" href="#/library/terms">日报术语</a><a className="text-link" href="#/library/accounting">会计做题本 <ArrowRight size={14}/></a></div>
        </section>
        <section className="dashboard-section">
          <SectionTitle title="推荐实验" detail={<a className="text-link" href="#/experiments">所有实验 <ArrowRight size={15}/></a>}/>
          <div className="experiment-list panel">{experiments.map((item,index)=>{
            const Icon=experimentIcons[index];
            return <a className="experiment-row" href={'#/experiments/'+item.id} key={item.id}>
              <span className={'item-icon tone-'+index}><Icon size={21}/></span><div><strong>{item.title}</strong><small>{item.intro}</small></div>
              <span className="duration">{item.duration}</span><ArrowUpRight className="row-arrow" size={17}/>
            </a>;
          })}</div>
        </section>
        <section className="dashboard-section">
          <SectionTitle title="未解决的问题" detail={<button className="text-link" onClick={()=>setQuestionOpen(true)}><Plus size={15}/> 记下问题</button>}/>
          <div className="panel">
            {openQuestions.length?openQuestions.map(q=><div className="question-row" key={q.id}>
              <button className="check-btn" aria-label={'标为已解决：'+q.text} title="标为已解决" onClick={()=>void update(current=>({...current,questions:[...current.questions.filter(item=>item.id!==q.id),{...q,done:true}]}))}><Check size={13}/></button>
              {q.route==='/'?<span>{q.text}</span>:<a href={'#'+q.route}>{q.text}<ArrowUpRight size={15}/></a>}
            </div>):<div className="empty">当前问题已全部解决。</div>}
            {questions.some(q=>q.done)&&<details className="solved"><summary>已解决的问题</summary>{questions.filter(q=>q.done).map(q=><div className="question-row" key={q.id}><span>{q.text}</span><button className="text-link" onClick={()=>void update(current=>({...current,questions:current.questions.map(item=>item.id===q.id?{...item,done:false}:item)}))}>重新打开</button></div>)}</details>}
          </div>
        </section>
      </div>
      <div className="dash-side">
        <section className="panel side-panel overview">
          <div className="side-title"><GitBranch size={17}/><h2>学习概览</h2></div>
          <div className="metrics">
            <div><strong>{state.completed.filter(path=>path.startsWith('/lessons/')).length}<small> / {lessons.length}</small></strong><span>完成讲解</span></div>
            <div><strong>{state.completed.filter(path=>path.startsWith('/experiments/')).length}<small> / {experiments.length}</small></strong><span>完成实验</span></div>
            <div><strong>{state.entries.filter(e=>e.versions.at(-1)!.outcome!=='pending').length}</strong><span>已复盘观点</span></div>
          </div>
        </section>
        <section className="panel side-panel">
          <div className="side-title"><NotebookPen size={17}/><h2>待验证观点</h2><span className="count">{pending.length}</span></div>
          {pending.length?pending.slice(0,3).map(entry=><a className="side-row" key={entry.id} href={'#/journal/'+entry.id}><div><strong>{entry.versions.at(-1)!.statement}</strong><small>{entry.versions.at(-1)!.due?'验证日期 '+entry.versions.at(-1)!.due:'尚未设定验证日期'}</small></div><ArrowUpRight size={14}/></a>):<p className="side-empty">还没有待验证的观点。写下一条可以被数据证伪的判断。</p>}
          <a className="text-link" href="#/journal/new"><Plus size={15}/> 新建观点</a>
        </section>
        <section className="panel side-panel">
          <div className="side-title"><Clock3 size={17}/><h2>最近学习</h2></div>
          {recent.length?recent.map(item=><a className="side-row" href={'#'+item.route} key={item.route}><div><strong>{titleFor(item.route)}</strong><small>{new Intl.DateTimeFormat('zh-CN',{month:'numeric',day:'numeric'}).format(new Date(item.at))}</small></div><ArrowUpRight size={14}/></a>):<p className="side-empty">打开知识点、实验或案例后，可在这里继续学习。</p>}
          <a className="text-link" href="#/graph">探索知识图谱 <ArrowRight size={15}/></a>
        </section>
        <section className="panel side-panel">
          <div className="side-title"><Bookmark size={17}/><h2>我的收藏</h2></div>
          {state.favorites.length?state.favorites.map(path=><a className="side-row" href={'#'+path} key={path}><strong>{titleFor(path)}</strong><ArrowUpRight size={14}/></a>):<p className="side-empty">在讲解、实验和历史案例中收藏想重读的内容。</p>}
        </section>
        <a className="case-preview panel" href="#/gold"><span className="item-icon tone-2"><TrendingUp size={19}/></span><div><small>历史回溯</small><strong>黄金与宏观事件</strong></div><ArrowUpRight size={16}/></a>
        <a className="case-preview panel" href="#/reports"><span className="item-icon tone-1"><BookOpen size={19}/></span><div><small>财报解读</small><strong>读懂科技企业的三张表</strong></div><ArrowUpRight size={16}/></a>
        <a className="case-preview panel" href="#/history/2008"><span className="item-icon tone-2"><History size={19}/></span><div><small>历史推演</small><strong>2008 年全球金融危机</strong></div><ArrowUpRight size={16}/></a>
      </div>
    </div>
    {questionOpen&&<Modal title="记下未解决的问题" onClose={()=>setQuestionOpen(false)}><form onSubmit={async event=>{
      event.preventDefault();
      const question=String(new FormData(event.currentTarget).get('question')??'').trim();
      if(!question)return;
      if(await update(current=>({...current,questions:[{id:crypto.randomUUID(),text:question,route:'/',done:false},...current.questions]})))setQuestionOpen(false);
    }}><label className="field"><span>我的问题</span><textarea autoFocus name="question" rows={4} required placeholder="哪个现象还没有想通？"/></label><button className="btn primary" type="submit"><CircleHelp size={16}/> 保存问题</button></form></Modal>}
  </div>;
}
