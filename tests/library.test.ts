import test from 'node:test';
import assert from 'node:assert/strict';
import { byCode, entries, accounting, readings, dictionary, libraryTitle, review, routeFor } from '../src/content/library';
import { reports } from '../src/content/reports';
import { concepts } from '../src/content/graph';
import { lessons } from '../src/content/lessons';
import { experiments } from '../src/content/experiments';
import { archiveTitles, emptyState, mergeArchive, parseArchive, exportBackup, parseBackup } from '../src/domain/storage';

test('learning routes preserve original identifiers and resolve links',()=>{
  assert.equal(readings.length,27);
  assert.equal(accounting.length,46);
  assert.equal(dictionary.length,43);
  assert.equal(new Set(entries.map(e=>e.code)).size,73);
  assert.equal(new Set(entries.map(e=>e.id)).size,73);
  const tools=new Set(['/gold','/history/2008','/reports','/journal',
    ...concepts.map(e=>'/graph/'+e.id),...reports.map(e=>'/reports/'+e.ticker),
    ...lessons.map(e=>'/lessons/'+e.id),...experiments.map(e=>'/experiments/'+e.id)]);
  for(const entry of entries){
    assert.ok(entry.body.trim().length);
    assert.ok(libraryTitle(entry.id).includes(entry.code));
    if(entry.related) assert.ok(byCode(entry.related));
    assert.ok(tools.has(entry.link),entry.link);
    assert.equal(routeFor(entry.code),'/library/'+entry.id);
  }
  for(const term of dictionary)assert.ok(byCode(term.code));
});
test('only practice material enters the public workbook',()=>{
  const cases=accounting.filter(e=>e.practice);
  assert.equal(cases.length,3);
  for(const entry of cases){
    assert.equal(entry.practice!.questions.length,4);
    assert.equal(review[entry.code].length,4);
    assert.doesNotMatch(JSON.stringify(entry),/### 我的作答|追问批改|## 【批改】|已掌握|待作答/);
  }
});
test('optional private notebook is validated, merged without duplication and backed up',()=>{
  const files=Object.fromEntries(Object.keys(archiveTitles).map(k=>[k,'# test '+k+'\n']));
  const obj={format:'economic-lab-notes-v1',mastered:['accounting-05'],files};
  assert.throws(()=>parseArchive('{}'));
  assert.throws(()=>parseArchive(JSON.stringify({...obj,files:{}})));
  assert.throws(()=>parseArchive(JSON.stringify({...obj,mastered:['other']})));
  const archive=parseArchive(JSON.stringify(obj));
  const old={...emptyState,completed:['/lessons/gdp'],journal:{'/lessons/gdp':'existing'},attempts:{q:{text:'draft',revealed:false}}};
  assert.deepEqual(parseBackup(exportBackup(old)),old);
  const merged=mergeArchive(old,archive);
  assert.deepEqual(mergeArchive(merged,archive),merged);
  assert.deepEqual(merged.completed,['/lessons/gdp','/library/accounting-05']);
  assert.deepEqual(merged.journal,old.journal);
  assert.deepEqual(merged.attempts,old.attempts);
  assert.deepEqual(parseBackup(exportBackup(merged)).archive,obj);
});
