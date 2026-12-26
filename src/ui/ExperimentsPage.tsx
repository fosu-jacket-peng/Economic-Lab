import { useState } from 'react';
import { ArrowRight, CheckCircle2, FlaskConical, RotateCcw } from 'lucide-react';
import { experiments, type Experiment } from '../content/experiments';
import { bondPrice, percentChange, purchasingPower, stockPrice } from '../domain/models';
import { bookmark, complete, type WorkspaceProps } from './App';
import { BookmarkButton, Chart, Formula, PageTitle } from './common';
import { Notes } from './Notes';

const numbers = new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const num=(amount:number)=>numbers.format(amount);
const money=(amount:number)=>num(amount)+' 元';
const signed=(percent:number)=>(percent>0?'+':'')+num(percent)+'%';
type Series = {name:string;data:number[][];point?:boolean};
function calculate(id:string,p:Record<string,number>){
  if(id==='pe'){
    const price=stockPrice(p.eps,p.multiple);
    return {result:money(price),label:'情景股价',comparison:'较基准 100 元 '+signed(percentChange(price,100)),
      process:num(p.eps)+' 元 × '+num(p.multiple)+' 倍 = '+money(price),x:'市盈率（倍）',y:'股价（元）',
      series:[{name:'当前 EPS '+num(p.eps)+' 元',data:Array.from({length:46},(_,i)=>[i+5,stockPrice(p.eps,i+5)])},{name:'基准 EPS 5 元',data:Array.from({length:46},(_,i)=>[i+5,stockPrice(5,i+5)])},{name:'当前情景',data:[[p.multiple,price]],point:true}]};
  }
  if(id==='bond'){
    const price=bondPrice(1000,p.coupon/100,p.rate/100,p.years);
    const first=1000*p.coupon/100/(1+p.rate/100);
    const principal=1000/(1+p.rate/100)**p.years;
    const curve=(years:number)=>Array.from({length:61},(_,i)=>[i/4,bondPrice(1000,p.coupon/100,i/400,years)]);
    return {result:money(price),label:'债券现值',comparison:'较面值 1,000 元 '+signed(percentChange(price,1000)),
      process:'票息现值合计 '+money(price-principal)+'（首期票息现值 '+money(first)+'）＋ 本金现值 '+money(principal)+' = '+money(price),
      x:'到期收益率（%）',y:'债券价格（元）',
      series:[{name:p.years+' 年期债券',data:curve(p.years)},{name:p.years===3?'10 年期对照':'3 年期对照',data:curve(p.years===3?10:3)},{name:'当前情景',data:[[p.rate,price]],point:true}]};
  }
  const result=purchasingPower(p.amount,p.inflation/100,p.years,p.growth/100);
  const nominal=p.amount*(1+p.growth/100)**p.years;
  const priceFactor=(1+p.inflation/100)**p.years;
  return {result:money(result),label:'期末实际购买力',comparison:'较初始购买力 '+signed(percentChange(result,p.amount)),
    process:'名义金额 '+money(nominal)+' ÷ 累计价格因子 '+priceFactor.toFixed(4)+' ≈ '+money(result),x:'年数',y:'金额（元）',
    series:[{name:'实际购买力（基期元）',data:Array.from({length:p.years+1},(_,t)=>[t,purchasingPower(p.amount,p.inflation/100,t,p.growth/100)])},
      {name:'名义金额（当期元）',data:Array.from({length:p.years+1},(_,t)=>[t,p.amount*(1+p.growth/100)**t])},{name:'期末实际购买力',data:[[p.years,result]],point:true}]};
}

function ExperimentDetail({experiment,...props}:WorkspaceProps&{experiment:Experiment}){
  const {route,state,update}=props;
  const defaults=()=>Object.fromEntries(experiment.params.map(parameter=>[parameter.key,parameter.initial]));
  const [parameters,setParameters]=useState(defaults);
  const saved=state.attempts[route];
  const [draft,setDraft]=useState<string|null>(null);
  const judgment=draft??saved?.text??'';
  const reading=calculate(experiment.id,parameters);
  const completeAlready=state.completed.includes(route);
  const palette=state.theme==='dark'?{text:'#bfcbc6',grid:'#354840',blue:'#8b9ed0'}:{text:'#526760',grid:'#dbe6e0',blue:'#7990bd'};
  const series:Series[]=reading.series;
  const option={
    animation:false,color:['#35977b',palette.blue,'#b97341'],
    grid:{left:72,right:27,top:50,bottom:76},
    legend:{top:9,left:8,textStyle:{color:palette.text}},
    tooltip:{trigger:'axis',valueFormatter:(val:unknown)=>Array.isArray(val)?val.map(Number).map(num).join(' / '):num(Number(val))},
    xAxis:{type:'value',name:reading.x,nameLocation:'middle',nameGap:26,axisLabel:{color:palette.text},nameTextStyle:{color:palette.text},splitLine:{show:false}},
    yAxis:{type:'value',name:reading.y,nameTextStyle:{color:palette.text},nameLocation:'end',axisLabel:{color:palette.text,formatter:(v:number)=>Intl.NumberFormat('zh-CN',{notation:'compact',maximumFractionDigits:1}).format(v)},splitLine:{lineStyle:{color:palette.grid}}},
    dataZoom:[{type:'slider',bottom:9,height:17,textStyle:{color:palette.text},filterMode:'none'},{type:'inside',zoomOnMouseWheel:'ctrl'}],
    series:series.map(item=>({name:item.name,type:item.point?'scatter':'line',data:item.data,symbolSize:item.point?12:5,showSymbol:!!item.point,lineStyle:{width:2.5,type:item===series[1]?'dashed':'solid'}})),
  };
  return <>
    <a className="back-link" href="#/experiments">← 全部实验</a>
    <PageTitle tag={experiment.category+' · '+experiment.model} title={experiment.title} description={experiment.intro} actions={<BookmarkButton active={state.favorites.includes(route)} onToggle={()=>void update(bookmark(route))}/>}/>
    <section className="panel prediction">
      <div className="eyebrow">先做判断</div><h2>{experiment.question}</h2>
      <form onSubmit={async event=>{event.preventDefault();if(!judgment.trim())return;
        if(await update(current=>({...current,attempts:{...current.attempts,[route]:{text:judgment.trim(),revealed:true}}})))setDraft(null);
      }}><label className="field"><span className="sr-only">我的初始判断</span><textarea rows={2} placeholder="写下你预计的方向和理由…" value={judgment} onChange={event=>setDraft(event.target.value)} required/></label>
      <div className="actions"><button className="btn primary" type="submit" disabled={saved?.revealed&&judgment===saved.text}>{saved?.revealed?'更新判断':'保存判断并开始实验'}</button>
      {!saved?.revealed&&<button type="button" className="text-link" onClick={()=>void update(current=>({...current,attempts:{...current.attempts,[route]:{text:'',revealed:true}}}))}>直接开始</button>}</div></form>
    </section>
    {saved?.revealed&&<>
      <div className="lab-layout">
        <section className="panel lab-chart"><div className="chart-header"><div><span className="pill">模拟数据</span><h2>{reading.label}</h2></div><div className="chart-stat"><strong>{reading.result}</strong><small>{reading.comparison}</small></div></div>
          <Chart option={option} label={experiment.title+'参数响应曲线'}/><p className="formula-process">{reading.process}</p>
        </section>
        <aside className="panel inspector lab-controls"><div className="side-title"><FlaskConical size={17}/><h2>实验参数</h2></div>
          {experiment.params.map(parameter=><label className="slider-field" key={parameter.key}><span>{parameter.label}<output>{num(parameters[parameter.key])} {parameter.unit}</output></span><input type="range" aria-label={parameter.label} min={parameter.min} max={parameter.max} step={parameter.step} value={parameters[parameter.key]} onChange={event=>setParameters(current=>({...current,[parameter.key]:Number(event.target.value)}))}/><small>{parameter.min} {parameter.unit}<span>{parameter.max} {parameter.unit}</span></small></label>)}
          <button className="btn secondary" onClick={()=>setParameters(defaults())}><RotateCcw size={16}/> 重置参数</button>
        </aside>
      </div>
      <div className="reading-layout experiment-notes">
        <article className="panel reading"><section><h2>公式与计算</h2><Formula value={experiment.formula}/><p>{experiment.derivation}</p></section>
        <section><h2>假设与局限</h2><p>{experiment.limits}</p></section><section><h2>继续研究</h2><p>{experiment.further}</p></section>
        <button className="btn primary" onClick={()=>void update(complete(route))} disabled={completeAlready}><CheckCircle2 size={17}/>{completeAlready?'已完成实验':'标记为已完成'}</button></article>
        <aside className="panel inspector"><Notes key={route} {...props}/></aside>
      </div>
    </>}
  </>;
}
export default function ExperimentsPage(props:WorkspaceProps){
  const experiment=experiments.find(item=>item.id===props.id);
  if(experiment)return <ExperimentDetail key={experiment.id} experiment={experiment} {...props}/>;
  return <><PageTitle tag="参数推演" title="交互实验室" description="先判断，再改变变量，用公式和图表检验自己的直觉。"/>
    <div className="catalog panel">{experiments.map(item=><a key={item.id} href={'#/experiments/'+item.id} className="catalog-row"><span className="item-icon tone-0"><FlaskConical size={21}/></span><div><small>{item.category} · {item.model} · {item.duration}</small><h2>{item.title}</h2><p>{item.intro}</p></div><ArrowRight size={19}/></a>)}</div></>;
}
