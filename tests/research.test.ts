import test from 'node:test';
import assert from 'node:assert/strict';
import { change, months, correlation } from '../src/domain/gold';
import { events } from '../src/content/gold';
import { reports } from '../src/content/reports';
import { dupont, metrics } from '../src/domain/reports';

test('monthly series has no gaps and compares like units without filling missing history',()=>{
  months.forEach((month,i)=>assert.equal(month,new Date(Date.UTC(1971,i,1)).toISOString().slice(0,7)));
  for(const item of events)assert.ok(months.includes(item.date.slice(0,7)));
  const march=months.indexOf('2022-03');
  assert.equal(change('gold',march,march+6)?.toFixed(2),'-13.71');
  assert.equal(change('real',march,march+6),186);
  assert.equal(change('real',0,10),null);
  assert.equal(change('gold',march,months.length),null);
});
test('correlations use consecutive monthly changes and only valid pairs inside the window',()=>{
  const start=months.indexOf('2006-01'), end=months.indexOf('2026-11');
  assert.equal(correlation('real',start,end,0).value?.toFixed(4),'-0.4733');
  assert.equal(correlation('dollar',start,end,0).value?.toFixed(4),'-0.4154');
  assert.equal(correlation('dollar',0,end,0).count,end-start);
  assert.equal(correlation('real',start,end,6).count,end-start-6);
  assert.equal(correlation('funds',start,start+10,0).value,null);
});
test('annual statements reconcile cash spending and the three-factor ROE',()=>{
  for(const r of reports){
    const d=dupont(r);
    assert.ok(Math.abs(d.margin*d.turnover*d.leverage-d.roe)<1e-10);
    assert.ok(r.current.equity<r.current.assets);
  }
  const msft=reports.find(r=>r.ticker==='MSFT')!;
  assert.equal(metrics(msft.current).cash-metrics(msft.prior).cash,-4624);
  assert.equal(metrics(reports.find(r=>r.ticker==='AMD')!.current).cash,6697);
});
