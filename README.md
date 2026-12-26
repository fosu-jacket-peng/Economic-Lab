# Economic Lab · 个人经济认知实验室

[在线打开 Economic Lab](https://fosu-jacket-peng.github.io/Economic-Lab/)

手机和电脑可直接访问。学习记录按设备、浏览器和网站地址分别保存。需要迁移时，在「数据与备份」导出 JSON，再到目标浏览器恢复。恢复会替换目标浏览器中的现有记录。

推送到 `main` 后，GitHub Actions 会运行测试、构建站点并将 `dist/` 发布到 GitHub Pages。

把经济概念、可重复的计算实验、历史证据与自己的判断放在同一工作区。第一阶段采用中文界面，包含 28 个知识节点、35 条有向关系、5 篇讲解、3 个实验、2008 年金融危机案例和个人认知记录。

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

- 知识和历史材料位于 src/content，实验纯函数位于 src/domain/models.ts。真实观测有原始来源、时期、单位和统计口径。实验曲线明确标注为模拟。
- 浏览器个人数据只存入本地 IndexedDB，跨标签同步。备份包含观点初版和后续版本，以及主题、讲解/实验进度、收藏、笔记、待解决问题和推演答案。
- [第一阶段开发计划](docs/开发计划.md) · [功能架构与扩展说明](docs/功能架构.md)
