# Economic Lab · 个人经济认知实验室

[在线打开 Economic Lab](https://fosu-jacket-peng.github.io/Economic-Lab/)

学习记录按设备、浏览器和网站地址分别保存。需要迁移时，在「数据与备份」导出 JSON，再到目标浏览器恢复。恢复会替换目标浏览器中的现有记录。

推送到 `main` 后，GitHub Actions 会运行测试、构建站点并将 `dist/` 发布到 GitHub Pages。

把经济概念、可重复的计算实验、历史证据与自己的判断放在同一工作区。第一阶段采用中文界面，包含 28 个知识节点、35 条有向关系、5 篇讲解、3 个实验、2008 年金融危机案例和个人认知记录。

## 笔记来源与个人数据

网页学习版由 2026 年 10–11 月日报笔记和会计学习材料整理而成，不自动同步本地文件夹。保留原笔记已有的出处，并补充部分容易混淆的口径和参考资料。早期缺少完整出处的数字仅用于练习读法，不可视作实时行情或独立核验的时间序列。

公开内容在 `src/content/notebook.json`，导读、练习自查和跨页面映射在 `src/content/library.ts`。原始作答、批改、台账与个人档案文件均不放入仓库。档案持有者可在「金融笔记 → 个人档案」选择配套 JSON 并确认导入，网页把原文存入浏览器 IndexedDB，合并已掌握进度。再次导入会替换档案原文，保留网页上的笔记与作答。完整工作区备份包含已导入的私人原文，请勿公开发布。

## 本地启动

需要 Node.js 20.19+ 或 22.12+。已使用 Node.js 24 和 Microsoft Edge 验证。

```sh
git clone https://github.com/fosu-jacket-peng/Economic-Lab.git
cd Economic-Lab
npm ci
npm run dev
```

打开终端显示的本地地址，默认是 http://127.0.0.1:5173/。建议长期使用同一地址和浏览器配置，以访问同一份 IndexedDB 数据。首次安装依赖后，应用本身可在本机运行，查阅外部原文时需要网络。

## 从哪里开始

- [金融笔记](https://fosu-jacket-peng.github.io/Economic-Lab/#/library) 把 27 篇概念笔记编成五章。按学习顺序阅读，也能按“宏、微、金、市”查原编号，或从黄金专题进入。术语速查含日报用语 31 条、央行专题 12 条，保留不同情境下的同名解释。待学问题可加入工作台。
- [会计与财报](https://fosu-jacket-peng.github.io/Economic-Lab/#/library/accounting) 覆盖八个模块的 46 讲计划。会-05、会-06、会-07 有连续案例和 12 个独立作答区，可存草稿、保存后查看自查要点。其余 43 讲展示提纲、模块任务及财报链接。

- [黄金历史回溯](https://fosu-jacket-peng.github.io/Economic-Lab/#/gold) 将世界银行 Pink Sheet 月均金价与美联储 H.15、H.10 月度数据对齐。选取事件、切换利率与汇率指标，比较事件前后变化和不同历史区间的相关系数。可下载所选区间 CSV。
- [财报解读](https://fosu-jacket-peng.github.io/Economic-Lab/#/reports) 包含英伟达、AMD、台积电、阿斯麦、美光、微软与苹果的年度报告选读。点击财务项目查看定义和计算方法，文中提供合并报表口径及原始披露链接。

- 在工作台打开 GDP 讲解，沿图谱走到 CPI、PPI、政策利率或债券。把自己的问题保存在工作台。
- 在交互实验里改 EPS 和倍数、债券期限和收益率、或通胀与名义增速。每个实验展示初始判断、计算过程和适用条件。
- 在历史案例中先用 2008 年 9 月可获得的信息提交政策判断，再查看时间线、数据和争议。
- 在认知记录中写下证伪条件和验证日期。复盘保留原版和每次更新，按原始置信度计算校准。
- 在「数据与备份」下载完整 JSON 或把学习笔记导为 Markdown。恢复前会检查格式，并显示替换确认。

## 构建与验证

```sh
npm test
npm run build
npm run preview
npx playwright install chromium
npm run test:browser
```

也可将环境变量 PLAYWRIGHT_CHANNEL 设为 msedge，使用桌面已安装的 Microsoft Edge 运行浏览器测试。生产文件在 dist/，应通过 HTTP 服务访问。部署后首次迁移本地数据可使用 JSON 备份。

## 内容、数据与扩展

- 黄金数据为 2026 年 12 月提取的月度快照，范围 1971-01 至 2026-11。更新时按月份连接世界银行 Monthly Prices 的 Gold 列与美联储 RIFLGFCY10_XII_N.M、RIFLGFCY10_N.M、RIFSPFF_N.M 和 JRXWTFB_N.M，依次对应 gold、real、nominal、funds 和 dollar。缺失值保留为 null，月份连续升序写入 src/content/goldMonthly.json。通胀补偿和变化率在浏览器端计算。事件日期、来源和口径见 src/content/gold.ts。
- 财报原值与解读保存在 src/content/reports.ts，字段定义见 src/content/reportGuide.ts。每家公司使用同一份年度披露中的两年对比列，金额保留原币种。更新时同步核验财年截止日、比较数据重列和设备采购范围。简化自由现金流和杜邦分解由 src/domain/reports.ts 计算。

- 知识和历史材料位于 src/content，实验纯函数位于 src/domain/models.ts。真实观测有原始来源、时期、单位和统计口径。实验曲线明确标注为模拟。
- 浏览器个人数据只存入本地 IndexedDB，跨标签同步。备份包含观点初版和后续版本，以及主题、讲解/实验进度、收藏、笔记、待解决问题和推演答案。
- [第一阶段开发计划](docs/开发计划.md) · [功能架构与扩展说明](docs/功能架构.md)
