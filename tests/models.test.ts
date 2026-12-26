import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import { bondPrice, percentChange, purchasingPower, stockPrice } from '../src/domain/models';
import { calibration, emptyState, exportBackup, parseBackup, type EntryVersion } from '../src/domain/storage';
import { concepts, connections } from '../src/content/graph';
import { experiments } from '../src/content/experiments';
import { lessons } from '../src/content/lessons';

function close(actual:number,expected:number,tolerance=1e-9){
  assert.ok(Math.abs(actual-expected)<tolerance,actual+' should be close to '+expected);
}
test('P/E decomposes an increase in earnings and a contraction in the multiple',()=>{
  assert.equal(stockPrice(6,15),90);
  close(percentChange(stockPrice(6,15),stockPrice(5,20)),-10);
});
test('fixed cashflow bond handles zero yield, par, and higher discount rates',()=>{
  assert.equal(bondPrice(1000,.04,0,3),1120);
  close(bondPrice(1000,.04,.04,3),1000);
  close(bondPrice(1000,.04,.05,3),972.767519706295);
  assert.ok(bondPrice(1000,.04,.05,10)<bondPrice(1000,.04,.05,3));
  close(bondPrice(1000,0,.05,1),1000/1.05);
});
test('purchasing power compounds positive and negative inflation',()=>{
  close(purchasingPower(100,0,10),100);
  close(purchasingPower(100,.05,10),61.39132535407591);
  close(purchasingPower(100,-.02,2),100/(.98*.98));
  close(purchasingPower(100,.03,20,.03),100);
});
test('all lesson and experiment formulas compile as valid KaTeX',()=>{
  for (const item of [...lessons,...experiments]) {
    assert.match(katex.renderToString(item.formula,{throwOnError:true}),/katex-mathml/);
  }
});
test('knowledge graph forms a connected set of real, uniquely identified topics',()=>{
  const ids=new Set(concepts.map(item=>item.id));
  assert.ok(ids.size>=20);
  assert.equal(ids.size,concepts.length);
  const found=new Set(['gdp']);
  for(const edge of connections)assert.ok(ids.has(edge.from)&&ids.has(edge.to));
  for(let repeat=0;repeat<ids.size;repeat++)for(const edge of connections){
    if(found.has(edge.from)||found.has(edge.to)){found.add(edge.from);found.add(edge.to);}
  }
  assert.equal(found.size,ids.size);
});
const first:EntryVersion={
  statement:'GDP 将增长',domain:'宏观经济',date:'2026-01-01',due:'2026-02-01',rationale:'支出变化',
  confidence:81,support:'',contrary:'',falsifier:'下一期实际 GDP 为负',metric:'实际 GDP 季环比',
  outcome:'pending',result:'',error:'',revision:'',bias:'',savedAt:'2026-01-01T12:00:00.000Z',
};
test('backup round-trip preserves original and changed record versions and rejects corrupt data',()=>{
  const state={...emptyState,journal:{'/lessons/gdp':'一份笔记'},entries:[{id:'test',versions:[first,{...first,confidence:30}]}]};
  assert.deepEqual(parseBackup(exportBackup(state)),state);
  assert.throws(()=>parseBackup('['));
  assert.throws(()=>parseBackup(exportBackup(state).replace('"confidence": 81','"confidence": 140')));
});
test('calibration keeps the original confidence and omits unresolved claims',()=>{
  const entries=[
    {id:'1',versions:[first,{...first,confidence:30,outcome:'correct' as const,result:'已观测增长'}]},
    {id:'2',versions:[{...first,confidence:20}]},
  ];
  const result=calibration(entries);
  assert.equal(result.total,1);
  assert.equal(result.hits,1);
  assert.equal(result.buckets[4].mean,81);
  assert.equal(result.buckets[4].actual,100);
});
