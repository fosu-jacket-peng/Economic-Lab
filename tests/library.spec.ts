import { test, expect } from '@playwright/test';
import { archiveTitles } from '../src/domain/storage';

test('library links, saved reading progress, glossary lookup and question queue',async({page})=>{
  await page.goto('/#/library');
  await expect(page.locator('.nb-chapter .nb-row')).toHaveCount(27);
  await page.getByRole('combobox',{name:'按原分类筛选'}).selectOption('金');
  await expect(page.locator('.nb-chapter .nb-row')).toHaveCount(10);
  await page.getByPlaceholder(/搜索两条路线/).fill('受限资金');
  await page.locator('.nb-row').filter({hasText:'会-07'}).click();
  await expect(page.locator('.nb-exercise')).toHaveCount(4);
  await page.getByRole('button',{name:/搜索知识/}).click();
  await page.getByPlaceholder(/输入 GDP/).fill('金-10');
  await page.getByRole('button',{name:/金-10 · 久期/}).click();
  await expect(page.locator('.nb-aside a[href="#/experiments/bond"]')).toBeVisible();
  await page.getByRole('button',{name:'标记已学习'}).click();
  await expect(page.getByText('已学习 · 撤销')).toBeVisible();
  await page.getByRole('button',{name:'收藏',exact:true}).click();
  await expect(page.getByText('已收藏',{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByText('已学习 · 撤销')).toBeVisible();
  await page.getByRole('link',{name:'金融笔记',exact:true}).click();
  await expect(page.getByText('1 / 27 已学习')).toBeVisible();
  await page.getByRole('link',{name:'术语速查'}).click();
  await page.getByPlaceholder(/查术语/).fill('DR001');
  await page.locator('.nb-term').first().click();
  await expect(page).toHaveURL(/finance-07$/);
  await page.goto('/#/library/questions');
  await page.getByRole('button',{name:'加入工作台'}).first().click();
  await page.getByRole('link',{name:'到工作台跟踪问题'}).click();
  await expect(page.locator('.question-row').first()).toContainText('降息为什么');
});

test('practice uses local independent drafts and reveals answers on demand',async({page})=>{
  await page.goto('/#/library/accounting-07');
  const exercise=page.locator('.nb-exercise').first();
  await expect(exercise.getByText('自查要点')).toHaveCount(0);
  await expect(exercise.getByRole('button',{name:'保存并查看自查'})).toBeDisabled();
  await exercise.locator('textarea').fill('我的试算 1200');
  await exercise.getByText('存草稿').click();
  await expect(exercise.getByRole('status')).toHaveText('已保存');
  await page.reload();
  await expect(exercise.locator('textarea')).toHaveValue('我的试算 1200');
  await expect(exercise.getByText('自查要点')).toHaveCount(0);
  await exercise.getByText('保存并查看自查').click();
  await expect(exercise.locator('.nb-check')).toContainText('−770');
  await page.reload();
  await expect(exercise.locator('.nb-check')).toContainText('−770');
  await expect(page.locator('.nb-exercise').nth(1).locator('textarea')).toHaveValue('');
  await exercise.getByText('收起自查').click();
  await expect(exercise.locator('.nb-check')).toHaveCount(0);
});

test('personal originals stay local and imported progress links to next case',async({page})=>{
  await page.goto('/#/library/archive');
  const file=page.locator('input[type=file]');
  await file.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(page.getByText(/档案格式不符/)).toBeVisible();
  const files=Object.fromEntries(Object.keys(archiveTitles).map(k=>[k,'# 模拟原文 '+k+'\n\n![外部图](https://example.invalid/pixel)']));
  const reqs:string[]=[];
  page.on('request',req=>reqs.push(req.url()));
  await file.setInputFiles({name:'archive.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
    format:'economic-lab-notes-v1',mastered:['accounting-05','accounting-06'],files,
  }))});
  await page.getByText('确认导入',{exact:true}).click();
  await expect(page.getByText('模拟原文 ledger')).toBeVisible();
  await expect(page.locator('.nb-archive img')).toHaveCount(0);
  expect(reqs).toHaveLength(0);
  await page.reload();
  await page.getByText('继续会计学习').click();
  await expect(page).toHaveURL(/accounting-07$/);
  await expect(page.locator('.nb-original .nb-prose')).toHaveCount(0);
  await page.locator('.nb-original summary').click();
  await expect(page.getByText('模拟原文 accounting-07')).toBeVisible();
});
