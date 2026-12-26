import { useEffect, useMemo, useState } from 'react';
import { Background, Controls, Handle, MarkerType, Position, ReactFlow, useEdgesState, useNodesState, useReactFlow, ReactFlowProvider, type Edge, type Node, type NodeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowRight, GitBranch, Search, X } from 'lucide-react';
import { concepts, connections, conceptById, groups, relationTypes, type Connection, type Group } from '../content/graph';
import { lessonById, sources } from '../content/lessons';
import { go, type WorkspaceProps } from './App';
import { PageTitle, Sources } from './common';
import { Notes } from './Notes';

type ConceptData = {name:string;symbol:string;group:Group;dim:boolean};
type ConceptNode = Node<ConceptData,'concept'>;
const nodeTypes = {concept:GraphNode};
const columns:Group[]=['world','firm','macro','money','market'];
const positions = Object.fromEntries(columns.flatMap((group,x)=>concepts.filter(node=>node.group===group).map((node,y)=>
  [node.id,{x:x*215,y:y*84+(x%2)*33}])));
const initialNodes:ConceptNode[]=concepts.map(node=>({id:node.id,type:'concept',position:positions[node.id],data:{...node,dim:false}}));
const initialEdges:Edge[]=connections.map(edge=>{
  const type=relationTypes[edge.type];
  return {id:edge.from+'-'+edge.to,source:edge.from,target:edge.to,style:{stroke:type.color,strokeWidth:1.65,strokeDasharray:type.dash},
    markerEnd:{type:MarkerType.ArrowClosed,color:type.color,width:16,height:16},interactionWidth:16};
});
function GraphNode({data,selected}:NodeProps<ConceptNode>) {
  return <div className={'graph-node '+(selected?'selected ':'')+(data.dim?'dim':'')} style={{'--node-color':groups[data.group].color} as React.CSSProperties}>
    <Handle type="target" position={Position.Left}/><span className="node-dot"/><div><strong>{data.name}</strong><small>{data.symbol||groups[data.group].name}</small></div><Handle type="source" position={Position.Right}/>
  </div>;
}

function GraphView({state,update,id,route}:WorkspaceProps) {
  const [nodes,,onNodesChange]=useNodesState(initialNodes);
  const [edges]=useEdgesState(initialEdges);
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState<Group|'all'>('all');
  const [depth,setDepth]=useState(0);
  const [selectedEdge,setSelectedEdge]=useState<Connection>();
  const {fitView,setCenter,getZoom}=useReactFlow();
  const selected=id?conceptById[id]:undefined;
  const lesson=selected?lessonById[selected.id]:undefined;
  const direct=selected?connections.filter(edge=>edge.from===selected.id||edge.to===selected.id):[];
  useEffect(()=>{setSelectedEdge(undefined);if(!id)setDepth(0);},[id]);
  const matches=useMemo(()=>{
    const query=search.trim().toLowerCase();
    return concepts.filter(node=>(filter==='all'||node.group===filter)&&(!query||(node.name+' '+node.symbol+' '+node.intro).toLowerCase().includes(query)));
  },[search,filter]);
  const visible=useMemo(()=>{
    if(!depth||!selected)return null;
    const set=new Set([selected.id]);
    for(let layer=0;layer<depth;layer++){
      const current=new Set(set);
      for(const link of connections){
        if(current.has(link.from))set.add(link.to);
        if(current.has(link.to))set.add(link.from);
      }
    }
    return set;
  },[selected,depth]);
  const focus=(nodeId:string)=>{
    const node=nodes.find(item=>item.id===nodeId);
    if(!node)return;
    setDepth(0);
    go('/graph/'+nodeId);
    void setCenter(node.position.x+78,node.position.y+23,{zoom:Math.max(1,getZoom()),duration:300});
  };
  const filteredNodes=nodes.map(node=>({...node,hidden:!!visible&&!visible.has(node.id),selected:id===node.id&&!selectedEdge,data:{...node.data,dim:!matches.some(item=>item.id===node.id)}}));
  const filteredEdges=edges.map(edge=>{
    const link=connections.find(item=>item.from+'-'+item.to===edge.id)!;
    const active=selectedEdge===link;
    return {...edge,hidden:!!visible&&(!visible.has(edge.source)||!visible.has(edge.target)),style:{...edge.style,opacity:active?1:selected&&link.from!==id&&link.to!==id?0.22:.85,strokeWidth:active?3:edge.style?.strokeWidth}};
  });
  return <>
    <PageTitle tag="知识网络" title="经济关系图谱" description="在变量之间追踪机制、约束与反馈。点开节点或连线，查看关系成立的条件。"/>
    <div className="graph-layout">
      <section className="panel graph-panel">
        <div className="graph-toolbar">
          <div className="search-box graph-search"><Search size={17}/><input value={search} onChange={event=>setSearch(event.target.value)} onKeyDown={event=>event.key==='Enter'&&matches[0]&&focus(matches[0].id)} placeholder="搜索节点或符号" aria-label="搜索节点或符号"/>
          {search&&<button className="icon-btn" aria-label="清除节点搜索" onClick={()=>setSearch('')}><X size={15}/></button>}</div>
          <select aria-label="筛选知识主题" value={filter} onChange={event=>setFilter(event.target.value as Group|'all')}><option value="all">所有主题</option>{Object.entries(groups).map(([key,group])=><option key={key} value={key}>{group.name}</option>)}</select>
          <button className="btn secondary" onClick={()=>void fitView({duration:300,padding:.15})}>适配画布</button>
        </div>
        {search&&<div className="node-results">{matches.length?matches.map(node=><button className="pill" key={node.id} onClick={()=>focus(node.id)}>{node.name}</button>):<span>没有找到匹配节点</span>}</div>}
        <div className="flow">
          <ReactFlow nodes={filteredNodes} edges={filteredEdges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} fitView fitViewOptions={{padding:.18}}
            onNodeClick={(_,node)=>{setSelectedEdge(undefined);go('/graph/'+node.id);}}
            onEdgeClick={(_,edge)=>setSelectedEdge(connections.find(item=>item.from+'-'+item.to===edge.id))}
            onPaneClick={()=>{setSelectedEdge(undefined);go('/graph');}} minZoom={.32} maxZoom={2.3}
            nodesConnectable={false} edgesReconnectable={false} deleteKeyCode={null} selectionKeyCode={null} zoomOnDoubleClick={false}
            ariaLabelConfig={{'controls.ariaLabel':'图谱缩放','controls.zoomIn.ariaLabel':'放大图谱','controls.zoomOut.ariaLabel':'缩小图谱','controls.fitView.ariaLabel':'适配图谱'} }><Background color="var(--border)" gap={19}/><Controls showInteractive={false}/></ReactFlow>
        </div>
        <div className="legend">{Object.values(relationTypes).map(type=><div key={type.name}><span style={{borderColor:type.color,borderTopStyle:type.dash?(type.name==='反馈环节'?'dotted':'dashed'):'solid'}}/>{type.name}</div>)}</div>
      </section>
      <aside className="panel inspector">
        <div className="side-title"><GitBranch size={18}/><h2>关系与笔记</h2></div>
        {selectedEdge?<><span className="pill">{relationTypes[selectedEdge.type].name}</span><h3>{conceptById[selectedEdge.from].name} → {conceptById[selectedEdge.to].name}</h3><p>{selectedEdge.mechanism}</p><div className="actions"><button className="btn secondary" onClick={()=>{setSelectedEdge(undefined);focus(selectedEdge.from);}}>查看上游</button><button className="btn secondary" onClick={()=>{setSelectedEdge(undefined);focus(selectedEdge.to);}}>查看下游</button></div></>:selected?<><span className="pill">{groups[selected.group].name}</span><h3>{selected.name} {selected.symbol}</h3><p>{selected.intro}</p>
          {lesson&&<a className="text-link" href={'#/lessons/'+lesson.id}>定义、公式、案例与反例 <ArrowRight size={15}/></a>}
          {(selected.group==='firm'||selected.id==='base-money')&&<Sources items={[sources.banks]}/>}
          <div className="actions graph-controls"><button className="btn secondary" onClick={()=>setDepth(level=>level?0:1)}>{depth?'查看完整图谱':'仅看邻接'}</button>{depth>0&&depth<4&&<button className="btn secondary" onClick={()=>setDepth(level=>level+1)}>展开一层</button>}</div>
          <h4>直接关系</h4><div className="graph-relations">{direct.map(edge=><button key={edge.from+'-'+edge.to} onClick={()=>setSelectedEdge(edge)}><span>{edge.to===id?'上游':'下游'}</span>{conceptById[edge.to===id?edge.from:edge.to].name}<ArrowRight size={14}/></button>)}</div>
          <Notes key={route} route={route} state={state} update={update}/>
        </>:<><p>点击节点查看定义与相邻概念。点击有向边查看机制说明。</p><div className="inspector-groups">{Object.values(groups).map(group=><div key={group.name}><span style={{background:group.color}}/>{group.name}</div>)}</div><p className="muted">边的方向标记用于阅读机制。有条件的传导和经验共动都需要进一步验证。</p></>}
      </aside>
    </div>
  </>;
}
export default function GraphPage(props:WorkspaceProps) {
  return <ReactFlowProvider><GraphView {...props}/></ReactFlowProvider>;
}
