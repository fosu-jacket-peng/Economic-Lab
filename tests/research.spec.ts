import { test, expect } from '@playwright/test';

test('macro events, correlation, window changes and event notes',async({page})=>{
  await page.goto('/#/gold');
  await expect(page.locator('.study-chart canvas')).toBeVisible();
  await expect(page.locator('.factor-bar').first()).toContainText('-0.47');
  await expect(page.locator('.study-event')).toContainText('-13.71%');
  await page.getByLabel('选择宏观事件').selectOption('2020-03-15');
  await expect(page.locator('.study-event')).toContainText('1922');
  await page.getByLabel('对照指标',{exact:true}).selectOption('dollar');
  await page.getByLabel('指标领先月数').selectOption('3');
  await expect(page.locator('.factor-bar').first()).toContainText('45 对');
  await page.getByRole('button',{name:'12 月',exact:true}).click();
  await expect(page.locator('.study-event')).toContainText('后 12 月');
  await page.getByLabel('我的笔记').fill('对照 2020 年的流动性变化');
  await page.getByRole('button',{name:'保存笔记'}).click();
  await expect(page.getByRole('status')).toHaveText('已保存');
  await page.reload();
  await expect(page.getByLabel('我的笔记')).toHaveValue('对照 2020 年的流动性变化');
  await page.getByLabel('选择宏观事件').selectOption('1971-08-15');
  await page.getByLabel('对照指标',{exact:true}).selectOption('real');
  await expect(page.locator('.factor-bar').first()).toContainText('0 对');
  await expect(page.locator('.study-chart')).toContainText('此前留空');
});

test('statement directory and mobile metric lookup',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#/reports');
  await expect(page.locator('.report-listing')).toHaveCount(7);
  await page.getByLabel('搜索财报').fill('MSFT');
  await page.locator('.report-listing').click();
  await page.getByRole('button',{name:'简化自由现金流',exact:true}).click();
  await expect(page.locator('.metric-guide')).toContainText('66,987');
  await expect(page.locator('.katex-html .mfrac')).toHaveCount(3);
  await page.getByLabel('切换财报').selectOption('TSM');
  await expect(page.locator('.statement-table')).toContainText('3,809,054.3');
  await expect(page.locator('.page-heading')).toContainText('百万新台币');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
