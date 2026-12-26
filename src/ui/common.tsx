import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowUpRight, Bookmark, Check, Maximize2, X } from 'lucide-react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { init, use, type EChartsCoreOption } from 'echarts/core';
import { BarChart, LineChart, ScatterChart } from 'echarts/charts';
import { DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { Source } from '../content/lessons';

use([BarChart,LineChart,ScatterChart,DataZoomComponent,GridComponent,LegendComponent,MarkLineComponent,TooltipComponent,CanvasRenderer]);

export function Formula({value}:{value:string}) {
  return <div className="formula" dangerouslySetInnerHTML={{__html:katex.renderToString(value,{displayMode:true,throwOnError:false})}} />;
}

export function Sources({items}:{items:Source[]}) {
  return <div className="source-links">{items.map(item=><a key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.name}<ArrowUpRight size={14}/></a>)}</div>;
}

export function SectionTitle({title,detail}:{title:string;detail?:ReactNode}) {
  return <div className="section-title"><h2>{title}</h2>{detail}</div>;
}

export function PageTitle({tag,title,description,actions}:{tag:string;title:string;description:string;actions?:ReactNode}) {
  return <header className="page-heading"><div><div className="eyebrow">{tag}</div><h1>{title}</h1><p>{description}</p></div>{actions&&<div className="actions">{actions}</div>}</header>;
}

export function Modal({title,onClose,children,wide=false}:{title:string;onClose:()=>void;children:ReactNode;wide?:boolean}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} className={'modal '+(wide?'wide':'')} aria-label={title} onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.target===dialog.current)onClose();}}>
    <div className="modal-inner"><div className="modal-heading"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="关闭"><X size={20}/></button></div>{children}</div>
  </dialog>;
}

export function Chart({option,label,minimal=false,onPoint}:{option:EChartsCoreOption;label:string;minimal?:boolean;onPoint?:(index:number)=>void}) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const chart = useRef<ReturnType<typeof init>|null>(null);
  useEffect(()=>{
    const instance = init(canvas.current!,undefined,{renderer:'canvas'});
    chart.current=instance;
    const observer = new ResizeObserver(()=>instance.resize());
    observer.observe(canvas.current!);
    return ()=>{observer.disconnect();instance.dispose();chart.current=null;};
  },[]);
  useEffect(()=>{
    const instance=chart.current;
    if(!instance || !onPoint)return;
    const select=(event:{dataIndex:number})=>onPoint(event.dataIndex);
    instance.on('click','series.scatter',select);
    return ()=>{if(!instance.isDisposed()) instance.off('click',select);};
  },[onPoint]);
  useEffect(()=>{
    const previous = chart.current?.getOption() as {dataZoom?:{start:number;end:number}[]}|undefined;
    const next = Array.isArray(option.dataZoom) ? {...option,dataZoom:option.dataZoom.map((item,index)=>index===0&&previous?.dataZoom?.[0]?{...item,start:previous.dataZoom[0].start,end:previous.dataZoom[0].end}:item)} : option;
    chart.current?.setOption(next,{notMerge:true});
  },[option]);
  return <div className={'chart-wrap '+(minimal?'minimal':'')} ref={container}>
    {!minimal&&<button className="icon-btn chart-expand" aria-label="图表全屏" title="图表全屏" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void container.current?.requestFullscreen?.().catch(()=>undefined);}}><Maximize2 size={16}/></button>}
    <div className="chart" ref={canvas} role="img" aria-label={label}/>
  </div>;
}

export function BookmarkButton({active,onToggle}:{active:boolean;onToggle:()=>void}) {
  return <button className="btn secondary" onClick={onToggle} aria-pressed={active}>{active?<Check size={16}/>:<Bookmark size={16}/>} {active?'已收藏':'收藏'}</button>;
}
