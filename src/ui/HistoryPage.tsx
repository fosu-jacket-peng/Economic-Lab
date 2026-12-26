import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock3, GitBranch, History } from 'lucide-react';
import { crisisBrief, crisisReview, crisisSources, crisisTimeline } from '../content/crisis';
import { bookmark, complete, type WorkspaceProps } from './App';
import { BookmarkButton, PageTitle, Sources } from './common';
import { Notes } from './Notes';

const choices=['维持政策利率，优先提供有抵押的紧急流动性','立即降息，并扩大对短期融资市场的支持','先扩大存款及短期融资担保，再评估是否降息'];

export default function HistoryPage(props:WorkspaceProps){
  const {id,route,state,update}=props;
  const [choice,setChoice]=useState('');
  const [draft,setDraft]=useState('');
  const saved=state.attempts[route];
  if(id!=='2008')return <><PageTitle tag="历史时光机" title="经济历史案例" description="回到决策现场，使用当时的信息推演，再与史实和不同解释对照。"/>
    <div className="panel catalog"><a className="catalog-row" href="#/gold"><span className="item-icon tone-2"><History size={23}/></span><div><small>1971–2026 · 黄金月度价格与政策事件</small><h2>黄金与宏观事件</h2><p>对照实际利率、美元和通胀补偿，检验不同时期的解释。</p></div><ArrowRight size={18}/></a><a className="catalog-row" href="#/history/2008"><span className="item-icon tone-2"><History size={23}/></span><div><small>2007–2009 · 信贷、流动性与资产负债表</small><h2>2008 年全球金融危机</h2><p>抵押贷款损失如何从美国住房市场扩散到全球融资系统？</p></div><ArrowRight size={18}/></a></div></>;
  return <>
    <a className="back-link" href="#/history">← 历史案例</a>
    <PageTitle tag="历史推演 · 美国金融体系" title="2008 年全球金融危机" description="从抵押贷款损失出发，追踪危机怎样穿过资产负债表、短期融资市场与实体经济。" actions={<BookmarkButton active={state.favorites.includes(route)} onToggle={()=>void update(bookmark(route))}/>}/>
    <div className="reading-layout">
      <article className="history-content">
        <section className="panel reading">
          <div className="hero-kicker"><Clock3 size={17}/> 信息截止 2008 年 9 月 16 日 FOMC 公告前</div>
          {crisisBrief.map(item=><section key={item.title}><h2>{item.title}</h2><p>{item.body}</p></section>)}
          <section><h2>当时可见的经济信息</h2><p>9 月 5 日，BLS 首次公布美国 2008 年 8 月季调 U-3 失业率为 <strong>6.1%</strong>，前月为 5.7%；同批发布的季调非农就业环比初值为 <strong>−84,000 人</strong>。9 月 15 日，雷曼兄弟申请破产保护。你还不知道明年会怎样。</p><Sources items={[crisisSources.employment]}/></section>
        </section>
        <section className="panel prediction">
          <div className="eyebrow">做出决策</div><h2>你会如何处理融资紧张与通胀风险？</h2>
          {saved?.revealed?<><p className="saved-forecast">{saved.text}</p><span className="pill">已保存当时判断</span></>:<form onSubmit={event=>{
            event.preventDefault();if(!choice||!draft.trim())return;
            void update(current=>({...current,attempts:{...current.attempts,[route]:{text:choice+'\n'+draft.trim(),revealed:true}}}));
          }}>
            <fieldset><legend className="sr-only">政策选择</legend>{choices.map(item=><label className="radio-row" key={item}><input required type="radio" name="policy" value={item} checked={choice===item} onChange={()=>setChoice(item)}/>{item}</label>)}</fieldset>
            <label className="field"><span>判断依据与观察指标</span><textarea required rows={3} value={draft} onChange={event=>setDraft(event.target.value)} placeholder="什么变化会使你调整政策？"/></label>
            <button className="btn primary" type="submit">保存判断并揭晓史实 <ArrowRight size={16}/></button>
          </form>}
        </section>
        {saved?.revealed&&<article className="panel reading">
          <section><h2>实际发生了什么</h2><div className="timeline">{crisisTimeline.map(item=><div key={item.date}><time>{item.date}</time><div><h3>{item.title}</h3><p>{item.body}</p><Sources items={item.extra?[item.source,item.extra]:[item.source]}/></div></div>)}</div></section>
          {crisisReview.map(item=><section key={item.title}><h2>{item.title}</h2><p>{item.body}</p></section>)}
          <button className="btn primary" disabled={state.completed.includes(route)} onClick={()=>void update(complete(route))}><CheckCircle2 size={17}/>{state.completed.includes(route)?'已完成案例':'标记案例已完成'}</button>
        </article>}
      </article>
      <aside className="panel inspector reading-aside">
        <div className="side-title"><GitBranch size={17}/><h2>关联机制</h2></div>
        {[['housing','房地产抵押品'],['credit','信用扩张'],['credit-spread','信用利差'],['policy-rate','政策利率']].map(([key,title])=><a className="side-row" href={'#/graph/'+key} key={key}><strong>{title}</strong><ArrowRight size={14}/></a>)}
        {saved?.revealed&&<><h3>阅读原始资料</h3><Sources items={[crisisSources.fcic,crisisSources.fedHistory,crisisSources.nber,crisisSources.unemployment]}/></>}
        <Notes key={route} {...props}/>
      </aside>
    </div>
  </>;
}
