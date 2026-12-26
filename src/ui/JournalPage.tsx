import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, ClipboardList, Plus } from 'lucide-react';
import { biases, calibration, domains, localDate, outcomes, type Entry, type EntryVersion } from '../domain/storage';
import { go, type WorkspaceProps } from './App';
import { Chart, PageTitle, SectionTitle } from './common';

const versionFields = [
  ['statement','我的观点'],['domain','领域'],['date','提出日期'],['rationale','判断依据'],
  ['support','支持证据'],['contrary','反对证据'],['confidence','主观置信度'],['falsifier','证伪条件'],
  ['metric','验证指标'],['due','验证日期'],['outcome','判断结果'],['result','最终实际结果'],
  ['error','判断错误的原因'],['revision','修正后的认识'],['bias','自评思维偏差'],
] as const;
const latest=(entry:Entry)=>entry.versions.at(-1)!;

function defaultVersion():EntryVersion{
  return {statement:'',domain:'宏观经济',date:localDate(),rationale:'',support:'',contrary:'',confidence:50,falsifier:'',metric:'',due:'',outcome:'pending',result:'',error:'',revision:'',bias:'',savedAt:new Date().toISOString()};
}
function formatVersionValue(key:keyof EntryVersion,v:EntryVersion){
  if(key==='outcome')return outcomes[v.outcome];
  if(key==='confidence')return v.confidence+'%';
  return v[key]||'—';
}

function EntryEditor({entry,update}:{entry?:Entry;update:WorkspaceProps['update']}){
  const [form,setForm]=useState(()=>entry?latest(entry):defaultVersion());
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const change=<Field extends keyof EntryVersion>(key:Field,value:EntryVersion[Field])=>setForm(current=>({...current,[key]:value}));
  const field=(key:'statement'|'rationale'|'support'|'contrary'|'falsifier'|'metric'|'result'|'error'|'revision',label:string,placeholder:string,required=false)=>
    <label className={'field '+(key==='statement'?'full':'')} key={key}><span>{label}</span><textarea rows={key==='statement'?2:3} value={form[key]} placeholder={placeholder} required={required} onChange={event=>change(key,event.target.value)}/></label>;
  async function submit(event:FormEvent){
    event.preventDefault();
    if(!form.statement.trim()){setError('请填写具体观点。');return;}
    if(form.due&&form.due<form.date){setError('验证日期应晚于或等于提出日期。');return;}
    if(form.outcome!=='pending'&&!form.result.trim()){setError('复盘时请填写最终实际结果。');return;}
    setError('');
    setSaving(true);
    const version={...form,statement:form.statement.trim(),savedAt:new Date().toISOString()};
    const id=entry?.id??crypto.randomUUID();
    const ok=await update(current=>{
      const stored=current.entries.find(item=>item.id===id);
      const next={id,versions:[...(stored?.versions??[]),version]};
      return {...current,entries:[next,...current.entries.filter(item=>item.id!==id)]};
    });
    if(ok)go('/journal/'+id);
    setSaving(false);
  }
  return <><a className="back-link" href={entry?'#/journal/'+entry.id:'#/journal'}>← {entry?'返回观点':'全部认知记录'}</a>
    <PageTitle tag="认知记录" title={entry?'编辑与复盘':'新建个人观点'} description={entry?'保存后会追加一个版本，原始判断可随时回看。':'把判断、证据和证伪条件一起写下来。'}/>
    <form className="panel record-form" onSubmit={submit}>
      <div className="form-grid">
        {field('statement','我的观点','在某日期前，我预计哪个指标会出现怎样的变化？',true)}
        <label className="field"><span>领域</span><select value={form.domain} onChange={event=>change('domain',event.target.value as EntryVersion['domain'])}>{domains.map(item=><option key={item}>{item}</option>)}</select></label>
        <label className="field"><span>提出日期</span><input type="date" required value={form.date} onChange={event=>change('date',event.target.value)}/></label>
        {field('rationale','判断依据','你的推理链条是什么？')}
        {field('falsifier','证伪条件','看到什么结果时，你会降低置信度？')}
        {field('support','支持证据','数据、文献或观察，可附 URL')}
        {field('contrary','反对证据','有什么证据与观点不一致？')}
        <label className="slider-field"><span>主观置信度<output>{form.confidence}%</output></span><input aria-label="主观置信度" type="range" min={0} max={100} value={form.confidence} onChange={event=>change('confidence',event.target.valueAsNumber)}/><small>0%<span>100%</span></small></label>
        <label className="field"><span>验证日期</span><input type="date" min={form.date} value={form.due} onChange={event=>change('due',event.target.value)}/></label>
        {field('metric','验证指标','指定数据系列、频率和必要阈值')}
      </div>
      {entry&&<div className="review-fields"><h2>复盘结果</h2><div className="form-grid">
        <label className="field"><span>判断结果</span><select value={form.outcome} onChange={event=>change('outcome',event.target.value as EntryVersion['outcome'])}>{Object.entries(outcomes).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label>
        <label className="field"><span>自评思维偏差</span><select value={form.bias} onChange={event=>change('bias',event.target.value as EntryVersion['bias'])}><option value="">未标注</option>{biases.map(item=><option key={item}>{item}</option>)}</select></label>
        {field('result','最终实际结果','指标实际表现、数值与来源',form.outcome!=='pending')}
        {field('error','判断错误的原因','哪些假设、数据或归因出现了问题？')}
        {field('revision','修正后的认识','下一次判断会改变什么？')}
      </div></div>}
      {error&&<p className="notice" role="alert">{error}</p>}
      <button className="btn primary" type="submit" disabled={saving}>{saving?'保存中…':entry?'保存新版本':'保存观点'}</button>
    </form>
  </>;
}

function EntryDetail({entry}:{entry:Entry}){
  const version=latest(entry);
  return <><a className="back-link" href="#/journal">← 全部认知记录</a>
    <PageTitle tag={version.domain+' · '+outcomes[version.outcome]} title={version.statement} description={'提出于 '+entry.versions[0].date+' · 首版置信度 '+entry.versions[0].confidence+'%'} actions={<a className="btn primary" href={'#/journal/'+entry.id+'/edit'}>编辑与复盘 <ArrowRight size={15}/></a>}/>
    <div className="reading-layout">
      <article className="panel reading"><h2>当前版本</h2><dl className="version-fields">{versionFields.slice(1).map(([key,label])=><div key={key}><dt>{label}</dt><dd>{formatVersionValue(key,version)}</dd></div>)}</dl></article>
      <aside className="panel inspector"><div className="side-title"><CalendarDays size={17}/><h2>版本记录</h2></div>
        {entry.versions.map((item,index)=><details className="version" key={index}><summary>版本 {index+1} <small>{new Date(item.savedAt).toLocaleString('zh-CN')}</small></summary>
          <dl className="version-fields">{versionFields.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{formatVersionValue(key,item)}</dd></div>)}</dl></details>).reverse()}
      </aside>
    </div>
  </>;
}

export default function JournalPage({state,route,id,update}:WorkspaceProps){
  const [domain,setDomain]=useState('');
  const [outcome,setOutcome]=useState('');
  const [from,setFrom]=useState('');
  const [until,setUntil]=useState('');
  const [query,setQuery]=useState('');
  const stats=useMemo(()=>calibration(state.entries),[state.entries]);
  const entry=state.entries.find(item=>item.id===id);
  if(id==='new'||entry&&route.endsWith('/edit'))return <EntryEditor key={route} entry={entry} update={update}/>;
  if(entry)return <EntryDetail entry={entry}/>;
  const filtered=state.entries.filter(item=>{
    const v=latest(item);
    return (!domain||v.domain===domain)&&(!outcome||v.outcome===outcome)&&(!from||item.versions[0].date>=from)&&(!until||item.versions[0].date<=until)&&(!query||v.statement.toLowerCase().includes(query.trim().toLowerCase()));
  });
  const markedBiases=biases.map(bias=>({bias,count:state.entries.filter(item=>latest(item).outcome!=='pending'&&latest(item).bias===bias).length})).filter(item=>item.count);
  const labelColor=state.theme==='dark'?'#c4d0ca':'#50656a';
  const calibrationOption={
    animation:false, grid:{top:30,left:56,right:25,bottom:40},
    tooltip:{trigger:'axis',valueFormatter:(value:unknown)=>value==null?'—':Math.round(Number(value))+'%'},
    legend:{top:0,textStyle:{color:labelColor}},
    xAxis:{type:'category',data:stats.buckets.map(b=>b.label),axisLabel:{color:labelColor}},
    yAxis:{type:'value',min:0,max:100,axisLabel:{formatter:'{value}%',color:labelColor}},
    series:[{type:'bar',name:'首版平均置信度',data:stats.buckets.map(b=>b.mean),itemStyle:{color:'#7294c7'}},{type:'bar',name:'已证实比例',data:stats.buckets.map(b=>b.actual),itemStyle:{color:'#279b78'}}],
  };
  const biasOption={
    animation:false,grid:{top:12,left:105,right:35,bottom:33},tooltip:{trigger:'axis'},
    yAxis:{type:'category',data:markedBiases.map(item=>item.bias),axisLabel:{color:labelColor}},
    xAxis:{type:'value',minInterval:1,axisLabel:{color:labelColor}},
    series:[{type:'bar',name:'自评次数',data:markedBiases.map(item=>item.count),itemStyle:{color:'#7294c7'}}],
  };
  return <><PageTitle tag="判断与复盘" title="个人认知记录" description="为观点写下证伪条件，并用首版判断验证自己的置信度。" actions={<a className="btn primary" href="#/journal/new"><Plus size={17}/> 新建观点</a>}/>
    <section className="panel journal-list">
      <SectionTitle title="我的观点" detail={<span className="muted">{filtered.length} 条</span>}/>
      <div className="filter-grid"><label className="field"><span>搜索观点</span><input placeholder="输入关键词" value={query} onChange={event=>setQuery(event.target.value)}/></label>
        <label className="field"><span>领域</span><select aria-label="领域" value={domain} onChange={event=>setDomain(event.target.value)}><option value="">全部领域</option>{domains.map(item=><option key={item}>{item}</option>)}</select></label>
        <label className="field"><span>判断结果</span><select aria-label="判断结果" value={outcome} onChange={event=>setOutcome(event.target.value)}><option value="">全部结果</option>{Object.entries(outcomes).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label className="field"><span>提出日期起</span><input type="date" value={from} onChange={event=>setFrom(event.target.value)}/></label>
        <label className="field"><span>提出日期止</span><input type="date" value={until} onChange={event=>setUntil(event.target.value)}/></label>
      </div>
      {filtered.length?filtered.map(item=>{const v=latest(item);return <a className="catalog-row" href={'#/journal/'+item.id} key={item.id}><span className="item-icon tone-0"><ClipboardList size={20}/></span><div><small>{v.domain} · {item.versions[0].date} · {outcomes[v.outcome]}</small><h2>{v.statement}</h2><p>首版置信度 {item.versions[0].confidence}%{v.due?' · 验证日期 '+v.due:''}</p></div><ArrowRight size={17}/></a>;}):<div className="empty">{state.entries.length?'未找到符合筛选条件的观点。':'还没有记录。可以从一个在未来能被数据验证的判断开始。'}</div>}
    </section>
    <div className="journal-stats">
      <section className="panel reading stat-card">
        <div className="side-title"><ChartNoAxesColumnIncreasing size={17}/><h2>命中率与置信度校准</h2></div>
        <div className="stat-number">{stats.total?Math.round(stats.hits/stats.total*100)+'%':'—'}<span>已证实 {stats.hits} / {stats.total} 条可判定观点</span></div>
        {stats.total>0?<><Chart option={calibrationOption} label="按首版置信度分组的校准统计"/><details><summary>查看分组样本数</summary>{stats.buckets.map(bucket=><p key={bucket.label}>{bucket.label}% · {bucket.count} 条</p>)}</details></>:<p className="muted">完成有明确结果的复盘后，查看置信度和实际命中率。</p>}
        <p className="muted">校准使用首版置信度、最新明确结论；待验证与证据不足的记录不计入分母。</p>
      </section>
      <section className="panel reading stat-card"><div className="side-title"><ClipboardList size={17}/><h2>常见思维偏差</h2></div>
        {markedBiases.length?<Chart option={biasOption} label="用户在复盘时自评的偏差次数"/>:<p className="muted">复盘时自评一种可能的偏差，这里会显示各类偏差的出现次数。</p>}
      </section>
    </div>
  </>;
}
