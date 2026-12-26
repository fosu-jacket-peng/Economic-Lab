import { useState } from 'react';
import { ArrowUpRight, BookMarked, ChevronRight, Search } from 'lucide-react';
import { reports, reportFor, type Report } from '../content/reports';
import { guide, statements } from '../content/reportGuide';
import { metrics, ratios, dupont, type Metric } from '../domain/reports';
import { bookmark, go, type WorkspaceProps } from './App';
import { BookmarkButton, Chart, Formula, PageTitle } from './common';
import { Notes } from './Notes';
import './research.css';

const number=(value:number)=>value.toLocaleString('zh-CN',{maximumFractionDigits:1});
const percent=(value:number)=>value.toFixed(1)+'%';
function format(key:Metric,value:number){
  return ratios.includes(key)?percent(value):number(value);
}
function compare(key:Metric,before:number,after:number){
  const sign=after>before?'+':'';
  return sign+(ratios.includes(key)?(after-before).toFixed(2)+' 个百分点':percent((after/before-1)*100));
}

function ReportDetail({item,...props}:WorkspaceProps & {item:Report}){
  const {state,route,update}=props;
  const [active,setActive]=useState<Metric>('margin');
  const [label,expression,meaning]=guide[active];
  const year=Number(item.date.slice(0,4));
  const data=metrics(item.current), prior=metrics(item.prior);
  const decomposition=dupont(item);
  const textColor=state.theme==='dark'?'#bccfc6':'#52675f';
  const measures:Metric[]=['net','operating','capex','cash'];
  const option={
    animation:false,grid:{left:12,top:42,right:14,bottom:12,containLabel:true},
    legend:{left:10,textStyle:{color:textColor}},
    tooltip:{trigger:'axis',confine:true,valueFormatter:(v:number)=>number(v)+' '+item.unit},
    xAxis:{type:'category',data:['净利润','经营现金流','资本开支','自由现金流'],axisLabel:{interval:0,color:textColor,fontSize:11}},
    yAxis:{type:'value',axisLabel:{color:textColor,formatter:(v:number)=>Intl.NumberFormat('zh-CN',{notation:'compact'}).format(v)}},
    series:[prior,data].map((values,i)=>({type:'bar',barMaxWidth:36,name:'FY'+(year-1+i),
      data:measures.map(k=>values[k]),itemStyle:{color:i?'#238468':'#9cb2be',borderRadius:[3,3,0,0]}})),
  };
  return <div className="research">
    <div className="study-tools report-switch">
      <a className="text-link" href="#/reports">← 财报解读专栏</a>
      <select aria-label="切换财报" value={item.ticker} onChange={e=>go('/reports/'+e.target.value)}>
        {reports.map(r=><option key={r.ticker} value={r.ticker}>{r.name} · FY{r.date.slice(0,4)}</option>)}
      </select>
    </div>
    <PageTitle tag={item.name+' · '+item.ticker+' / FY'+year} title={item.title} description={'截至 '+item.date+' 的合并年度数据 · '+item.unit+' · '+item.filing} actions={<BookmarkButton active={state.favorites.includes(route)} onToggle={()=>void update(bookmark(route))}/>}/>
    <div className="research-grid reports-grid">
      <article className="panel factor-panel">
        <div className="study-tools"><h2>三张表联读</h2><a className="text-link" target="_blank" rel="noreferrer" href={item.url}>查看原始财报 <ArrowUpRight size={15}/></a></div>
        <p className="study-caption">选择任一行查看计算方法和常见误区。金额单位为{item.unit}，资产负债表采用期末数。</p>
        <div className="table-scroll">
          <table className="statement-table"><thead><tr><th>关键项目</th><th>FY{year-1}</th><th>FY{year}</th><th>同比变化</th></tr></thead>
            {statements.map(group=><tbody key={group.title}><tr><th className="statement-section" colSpan={4}>{group.title}</th></tr>
              {group.rows.map(k=><tr className={active===k?'selected-row':''} key={k} onClick={()=>setActive(k)}>
                <th><button aria-pressed={active===k} onClick={()=>setActive(k)}>{guide[k][0]} <ChevronRight size={13}/></button></th>
                <td>{format(k,prior[k])}</td><td>{format(k,data[k])}</td><td>{compare(k,prior[k],data[k])}</td></tr>)}
            </tbody>)}
          </table>
        </div>
        <p className="study-caption">{item.caution}</p>
      </article>
      <aside className="panel factor-panel metric-guide" aria-live="polite">
        <div className="eyebrow">指标解读 · FY{year}</div>
        <h2>{label}</h2><strong>{format(active,data[active])}{!ratios.includes(active)&&' '+item.unit}</strong>
        <p className="study-callout">{expression}</p><p>{meaning}</p>
        <h3>对照上年</h3><p>{format(active,prior[active])} → {format(active,data[active])}，同比变化 {compare(active,prior[active],data[active])}。</p>
      </aside>
    </div>
    <div className="research-grid">
      <article className="panel factor-panel report-story">
        <h2>从利润到现金</h2><p className="study-caption">合并全年 · {item.unit} · 自由现金流采用简化口径</p>
        <Chart option={option} label={item.name+'两年利润与现金流对照'}/>
        {item.read.map((text,i)=><p key={i}>{text}</p>)}
        <h2>杜邦分析</h2>
        <Formula value={'ROE = \\frac{NI}{S} \\times \\frac{S}{\\bar A} \\times \\frac{\\bar A}{\\bar E}'}/>
        <p>净利率 × 总资产周转率 × 权益乘数</p>
        <p className="study-callout">{percent(100*decomposition.margin)} × {decomposition.turnover.toFixed(3)} × {decomposition.leverage.toFixed(3)} ≈ {percent(100*decomposition.roe)}</p>
        <p>以期初与期末的均值计算平均资产和平均权益。合并净利润 {number(data.net)} ÷ 平均权益 {number((data.equity+prior.equity)/2)}，得到本财年合并口径的权益回报率。</p>
      </article>
      <aside className="panel inspector"><h2>读完后想一想</h2><p>{item.question}</p><Notes {...props}/></aside>
    </div>
  </div>;
}

export default function ReportsPage(props:WorkspaceProps){
  const [search,setSearch]=useState('');
  const item=reportFor(props.id);
  if(item)return <ReportDetail key={item.ticker} item={item} {...props}/>;
  const matches=reports.filter(r=>(r.name+r.ticker+r.sector+r.title).toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="research">
    <PageTitle tag="财报解读专栏" title="读懂公司财报" description="从一个经营问题出发，连接利润表、资产负债表和现金流量表。每篇对照两个财年，附原始披露和逐项解释。"/>
    <a className="back-link" href="#/library/accounting">会计学习路线 · 46 讲提纲与三组案例练习 →</a>
    <div className="panel report-directory">
      <div className="study-tools"><h2>年度财报</h2><label className="search-box"><Search size={16}/><input type="search" aria-label="搜索财报" value={search} onChange={e=>setSearch(e.target.value)} placeholder="公司、代码或问题"/></label></div>
      {matches.map(r=><a key={r.ticker} href={'#/reports/'+r.ticker} className="report-listing">
        <span className="ticker-label">{r.ticker}</span>
        <div><small>{r.name}　/　{r.sector}　·　FY{r.date.slice(0,4)}</small><h2>{r.title}</h2></div>
        <span className="report-date">{r.date}<small>{r.filing}</small></span>
        {props.state.favorites.includes('/reports/'+r.ticker)?<BookMarked size={17}/>:<ChevronRight size={17}/>}
      </a>)}
      {!matches.length&&<p className="empty">没有匹配的财报，请尝试其他代码或关键词。</p>}
    </div>
  </div>;
}
