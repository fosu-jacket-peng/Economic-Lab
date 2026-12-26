import { ArrowRight, BookOpen, CheckCircle2, FlaskConical, GitBranch } from 'lucide-react';
import { conceptById } from '../content/graph';
import { lessons, lessonById } from '../content/lessons';
import { bookmark, complete, type WorkspaceProps } from './App';
import { BookmarkButton, Formula, PageTitle, Sources } from './common';
import { Notes } from './Notes';
import { readings } from '../content/library';

export default function LessonPage(props:WorkspaceProps){
  const {id,state,route,update}=props;
  const lesson=id?lessonById[id]:undefined;
  if(!lesson)return <><PageTitle tag="核心概念" title="知识讲解" description="从一个可观察的现象开始，再用公式、案例和反例检验机制。"/>
    <div className="catalog panel">{lessons.map(item=><a href={'#/lessons/'+item.id} key={item.id} className="catalog-row"><span className="item-icon tone-0"><BookOpen size={21}/></span><div><small>{item.kicker}</small><h2>{item.title}</h2><p>{item.hook}</p></div>{state.completed.includes('/lessons/'+item.id)?<CheckCircle2 size={19}/>:<ArrowRight size={19}/>}</a>)}</div></>;
  const completed=state.completed.includes(route);
  return <><a className="back-link" href="#/lessons">← 全部讲解</a>
    <PageTitle tag={lesson.kicker} title={lesson.title} description={lesson.hook} actions={<BookmarkButton active={state.favorites.includes(route)} onToggle={()=>void update(bookmark(route))}/>}/>
    <div className="reading-layout">
      <article className="panel reading">
        <section id="mechanism"><span className="pill">{lesson.formulaClass}</span><h2>原理与推导</h2><Formula value={lesson.formula}/><p>{lesson.derivation}</p></section>
        <section id="example"><h2>{lesson.caseTitle}</h2><p>{lesson.example}</p></section>
        <section id="assumptions"><h2>适用前提</h2><p>{lesson.assumptions}</p></section>
        <section id="limits"><h2>反例与失效条件</h2><p>{lesson.limits}</p></section>
        <section id="further"><h2>继续追问</h2><p>{lesson.question}</p>{lesson.experiment&&<a className="text-link" href={'#/experiments/'+lesson.experiment}><FlaskConical size={16}/> 打开交互实验 <ArrowRight size={16}/></a>}</section>
        <div className="actions"><button className="btn primary" disabled={completed} onClick={()=>void update(complete(route))}><CheckCircle2 size={17}/>{completed?'已完成讲解':'标记为已学习'}</button></div>
      </article>
      <aside className="panel inspector reading-aside">
        <div className="side-title"><GitBranch size={17}/><h2>关联知识</h2></div>
        {[lesson.id,...lesson.prerequisites].map(key=><a key={key} className="side-row" href={'#/graph/'+key}><strong>{conceptById[key].name}</strong><ArrowRight size={14}/></a>)}
        {readings.filter(n=>n.link===route).map(n=><a key={n.code} className="side-row" href={'#/library/'+n.id}>{n.code} · {n.title}<ArrowRight size={14}/></a>)}
        <h3>来源与数据口径</h3><Sources items={lesson.sources}/>
        <Notes key={route} {...props}/>
      </aside>
    </div>
  </>;
}
