import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, Download, RotateCcw } from 'lucide-react';
import { events, factorKeys, factors, goldSources, type Factor } from '../content/gold';
import { change, correlation, months, observations, type Instrument } from '../domain/gold';
import { bookmark, go, type WorkspaceProps } from './App';
import { BookmarkButton, Chart, PageTitle, Sources } from './common';
import { Notes } from './Notes';
import './research.css';

const last=months.length-1;
const startOfDollar=months.indexOf('2006-01');
const showChange=(key:Instrument,from:number,to:number)=>{
  const n=change(key,from,to);
  if(n===null)return '—';
  const sign=n>0?'+':'';
  return sign+(key==='dollar'||key==='gold'?n.toFixed(2)+'%':n.toFixed(0)+' bp');
};
const eventMonth=(item:typeof events[number])=>item.date.slice(0,7);

function exportData(start:number,end:number){
  const columns=['month','gold_USD_per_troy_oz','real_10y_pct','broad_USD_Jan2006_100','inflation_compensation_10y_pct','eff_funds_pct','nominal_10y_pct'];
  const rows=observations.slice(start,end+1).map(row=>[row.month,row.gold,...factorKeys.map(key=>row[key])].join(','));
  const file=URL.createObjectURL(new Blob([[columns.join(','),...rows].join('\r\n')],{type:'text/csv'}));
  const link=document.createElement('a');
  link.href=file;
  link.download='gold-'+months[start]+'-'+months[end]+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(file),1000);
}

export default function GoldPage(props:WorkspaceProps) {
  const {state,update,id}=props;
  const event=events.find(item=>eventMonth(item)===id)??events.find(item=>eventMonth(item)==='2022-03')!;
  const center=months.indexOf(eventMonth(event));
  const [factor,setFactor]=useState<Factor>(event.factor);
  const [range,setRange]=useState([startOfDollar,last]);
  const [start,end]=range;
  const [lead,setLead]=useState(0);
  const [span,setSpan]=useState(6);
  const selected=factors[factor];
  const activeEvents=events.filter(item=>eventMonth(item)>=months[start]&&eventMonth(item)<=months[end]);
  const slice=observations.slice(start,end+1);
  const axis=state.theme==='dark'?'#bccfc6':'#52675f';
  const gridColor=state.theme==='dark'?'#38483e':'#e6ebe6';
  const gold=state.theme==='dark'?'#f0bd5e':'#b07a19';
  const other=state.theme==='dark'?'#6dd7bd':'#167561';
  const hasFactor=slice.some(row=>row[factor]!==null);
  const unit=factor==='dollar'?'2006 年 1 月 = 100':'%';
  function focusEvent(item:typeof event){
    const index=months.indexOf(eventMonth(item));
    setRange([Math.max(0,index-24),Math.min(last,index+24)]);
    setFactor(item.factor);
  }
  useEffect(()=>{
    if(id)focusEvent(event);
    else setRange([startOfDollar,last]);
  },[id,event]);
  function openEvent(item:typeof event){
    focusEvent(item);
    go('/gold/'+eventMonth(item));
  }
  const marker={symbol:'none',silent:true,label:{show:false},lineStyle:{color:axis,type:'dashed'},data:[{xAxis:eventMonth(event)}]};
  const option={
    animation:false,grid:[{left:58,right:20,top:'8%',height:'41%'},{left:58,right:20,top:'63%',height:'21%'}],
    tooltip:{trigger:'axis',renderMode:'richText',confine:true},
    axisPointer:{link:[{xAxisIndex:'all'}]},
    xAxis:[0,1].map(gridIndex=>({
      type:'category',gridIndex,boundaryGap:false,data:slice.map(row=>row.month),
      axisLabel:{show:gridIndex===1,hideOverlap:true,color:axis,fontSize:10},
      axisTick:{show:false},axisLine:{lineStyle:{color:gridColor}},
    })),
    yAxis:['黄金 · 美元 / 金衡盎司',selected.name+' · '+unit].map((name,gridIndex)=>({
      type:'value',name,gridIndex,scale:true,splitNumber:gridIndex?2:4,show:!gridIndex||hasFactor,
      nameLocation:'end',nameTextStyle:{align:'left',color:axis,fontSize:11},
      axisLabel:{color:axis,fontSize:10},splitLine:{lineStyle:{color:gridColor}},
    })),
    dataZoom:[{type:'slider',xAxisIndex:[0,1],height:16,bottom:7,showDetail:false,brushSelect:false}],
    series:[
      {type:'line',name:'黄金（美元）',data:slice.map(row=>row.gold),showSymbol:false,
        color:gold,lineStyle:{width:2.2},areaStyle:{opacity:.08},markLine:marker},
      {type:'line',name:selected.name,xAxisIndex:1,yAxisIndex:1,data:slice.map(row=>row[factor]),
        showSymbol:false,color:other,lineStyle:{width:1.8},markLine:marker},
      {type:'scatter',name:'事件',z:5,symbolSize:11,tooltip:{trigger:'item',formatter:(p:{dataIndex:number})=>activeEvents[p.dataIndex].date+'  '+activeEvents[p.dataIndex].title},
        data:activeEvents.map(item=>({name:item.title,value:[eventMonth(item),observations[months.indexOf(eventMonth(item))].gold],
          itemStyle:{color:item===event?other:gold,opacity:1,borderWidth:2,borderColor:'white'}}))},
    ],
  };
  const stats=factorKeys.map(key=>({key,...correlation(key,start,end,lead)}));
  const focus=stats.find(s=>s.key===factor)!;
  const path='/gold/'+eventMonth(event);
  return <div className="research">
    <PageTitle tag="历史回溯 · 月度数据" title="黄金与宏观事件" description="金价走强时，实际利率、美元和通胀补偿分别发生了什么变化？" actions={<BookmarkButton active={state.favorites.includes(path)} onToggle={()=>void update(bookmark(path))}/>}/>
    <div className="research-grid">
      <section className="panel study-chart">
        <div className="study-tools">
          <select aria-label="对照指标" value={factor} onChange={e=>setFactor(e.target.value as Factor)}>
            {factorKeys.map(k=><option value={k} key={k}>{factors[k].name}</option>)}
          </select>
          <div className="study-tabs">
            {[[0,'全部'],[startOfDollar,'2006 起'],[last-60,'近五年']].map(([index,label])=>
              <button key={index} aria-pressed={start===index&&end===last} onClick={()=>setRange([Number(index),last])}>{label}</button>)}
          </div>
        </div>
        <div className="study-tools range-tools">
          <label>从 <select aria-label="分析起月" value={start} onChange={e=>setRange([+e.target.value,end])}>{months.slice(0,end).map((m,i)=><option key={m} value={i}>{m}</option>)}</select></label>
          <label>到 <select aria-label="分析止月" value={end} onChange={e=>setRange([start,+e.target.value])}>{months.slice(start+1).map((m,i)=><option key={m} value={i+start+1}>{m}</option>)}</select></label>
          <button className="text-link" onClick={()=>exportData(start,end)}><Download size={14}/> 导出 CSV</button>
        </div>
        <div className="study-values">
          <div>期末金价（美元）<strong>{observations[end].gold.toLocaleString('zh-CN')}</strong></div>
          <div>区间金价变化<strong>{showChange('gold',start,end)}</strong></div>
          <div>对照指标变化<strong>{showChange(factor,start,end)}</strong></div>
        </div>
        <Chart key={start+'-'+end} option={option} label="国际金价与宏观指标月均值" onPoint={i=>openEvent(activeEvents[i])}/>
        <p className="study-caption">点击金色圆点定位事件。图底滑块仅放大视图，区间统计按上方起止月计算。{months[start]<selected.since&&'该对照指标始于 '+selected.since+'，此前留空。'}</p>
      </section>
      <aside className="panel study-event">
        <div className="side-title"><CalendarDays size={17}/><h2>事件回溯</h2></div>
        <select aria-label="选择宏观事件" value={event.date} onChange={e=>openEvent(events.find(item=>item.date===e.target.value)!)}>
          {events.map(item=><option key={item.date} value={item.date}>{eventMonth(item)} · {item.title}</option>)}
        </select>
        <div className="event-meta"><a className="text-link" href={event.url} target="_blank" rel="noreferrer">{event.date} · 原始资料 <ArrowUpRight size={13}/></a>
          <button className="text-link" onClick={()=>openEvent(event)}><RotateCcw size={13}/> 定位</button></div>
        <p>{event.fact}</p>
        <div className="study-tabs">{[1,3,6,12,24].map(n=><button key={n} aria-pressed={span===n} onClick={()=>setSpan(n)}>{n} 月</button>)}</div>
        <table><thead><tr><th>窗口</th><th>黄金</th><th>对照指标</th></tr></thead><tbody>
          {([['前 '+span+' 月',center-span,center],['后 '+span+' 月',center,center+span]] as const).map(([name,a,b])=>
            <tr key={name}><th>{name}</th><td>{showChange('gold',a,b)}</td><td>{showChange(factor,a,b)}</td></tr>)}
        </tbody></table>
        <p className="study-caption">两段以事件月均价为界，包含事前交易。bp 为基点，100 bp 等于 1 个百分点。缺少端点时显示 —。</p>
        {center+span<=last&&<p className="study-callout">{months[center]} 至 {months[center+span]}，黄金月均价从 {observations[center].gold} 变为 {observations[center+span].gold} 美元 / 金衡盎司。
          {observations[center][factor]!==null&&<>同期{selected.name}从 {observations[center][factor]}{factor!=='dollar'&&'%'} 变为 {observations[center+span][factor]}{factor!=='dollar'&&'%'}。</>}</p>}
        <h3>还有什么解释？</h3><p>{event.question}</p>
        {eventMonth(event)==='2008-09'&&<a className="text-link" href="#/history/2008">进入 2008 年危机推演 →</a>}
      </aside>
    </div>
    <div className="research-grid">
      <section className="panel factor-panel">
        <div className="study-tools"><h2>哪些因素与金价一起变化？</h2>
          <select aria-label="指标领先月数" value={lead} onChange={e=>setLead(+e.target.value)}>
            {[0,1,3,6].map(n=><option key={n} value={n}>{n?'指标领先 '+n+' 个月':'同月比较'}</option>)}
          </select>
        </div>
        <p className="study-caption">{months[start]} 至 {months[end]} · 左侧为负相关，右侧为正相关。点击指标切换上方对照曲线。</p>
        {stats.map(({key,value,count})=><button key={key} className="factor-bar" aria-pressed={factor===key} onClick={()=>setFactor(key)}>
          <span>{factors[key].name}</span>
          <span className="corr-scale">{value!==null&&<i style={{width:Math.abs(value)*50+'%',left:Math.min(50,50+value*50)+'%',background:value<0?'#b9873f':'#29967b'}}/>}</span>
          <b>{value?.toFixed(2)??'—'}</b><small>{count} 对</small>
        </button>)}
        <p className="study-callout">{focus.value===null?'样本不足或变化无方差，请扩大区间或更换指标。':selected.mechanism}</p>
        <h3>分段检验 · {selected.name}</h3>
        <p className="study-caption">用相同的领先月数比较以下固定时期。点击某段查看当时的曲线和全部指标。</p>
        <div className="regime-grid">{[['2006-01','2012-12'],['2013-01','2019-12'],['2020-01','2022-12'],['2023-01',months[last]]].map(([a,b])=>{
          const left=months.indexOf(a), right=months.indexOf(b);
          const result=correlation(factor,left,right,lead);
          return <button key={a} onClick={()=>setRange([left,right])}>{a.slice(0,4)}–{b.slice(0,4)}
            <strong>{result.value?.toFixed(2)??'—'}</strong>{result.count} 对</button>;
        })}</div>
        <p className="study-caption">用金价月涨跌幅与指标月变化计算皮尔逊相关系数。美元用环比百分比，利率和利差用基点变化。指标领先时只配对区间内的早期指标与后续金价。至少需要 12 对有效观测。样本长度与共同冲击会影响结果，相关性无法证明因果或预测能力。</p>
      </section>
      <aside className="panel inspector"><div className="eyebrow">{event.title}</div><Notes key={path} state={state} update={update} route={path}/></aside>
    </div>
    <div className="panel notebook-strip"><strong>分析金价前先读</strong><div><a className="text-link" href="#/library/micro-03">机会成本</a><a className="text-link" href="#/library/finance-05">美债收益率</a><a className="text-link" href="#/library/finance-03">汇率</a></div></div>
    <section className="panel factor-panel">
      <h2>对比历次事件</h2><p className="study-caption">从事件月到下列各月的金价变动。对照列为{selected.name}后 6 个月的变化。事件窗口可能重叠。</p>
      <div className="table-scroll"><table><thead><tr><th>事件</th><th>后 1 月</th><th>后 3 月</th><th>后 6 月</th><th>后 12 月</th><th>对照 · 6 月</th></tr></thead><tbody>
        {events.map(item=>{
          const i=months.indexOf(eventMonth(item));
          return <tr key={item.date}><th><button className="text-link" onClick={()=>{openEvent(item);window.scrollTo(0,0);}}>{eventMonth(item)}　{item.title}</button></th>
            {[1,3,6,12].map(n=><td key={n}>{showChange('gold',i,i+n)}</td>)}<td>{showChange(factor,i,i+6)}</td></tr>;
        })}
      </tbody></table></div>
    </section>
    <details className="panel factor-panel"><summary>数据来源与口径 · 1971-01 至 2026-11</summary>
      <p>静态月均值，2026-12-27 提取。世界银行 Pink Sheet 2026-12-02 版，名义美元 / 金衡盎司。2025 年 6 月起采用黄金现货日价均值，此前为伦敦下午定盘日价均值。跨口径变化可能影响比较。月均价变化不代表可按该价格成交的投资回报。</p>
      <p>美联储 H.15 与 H.10 月度序列，利率为年化百分比，广义美元指数以 2006 年 1 月为 100。早期数据留空。10 年期通胀补偿为同期名义与实际收益率之差。市场还受央行购金、ETF 资金流、实物需求和流动性影响，这些因素未纳入相关统计。</p>
      {factorKeys.map(k=><p key={k}>{factors[k].name} · {factors[k].series}</p>)}<Sources items={goldSources}/>
    </details>
  </div>;
}
