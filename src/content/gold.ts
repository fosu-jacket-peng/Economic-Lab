export const factors = {
  real: {
    name: '10 年期实际收益率', series: 'RIFLGFCY10_XII_N.M', since: '2003-01',
    mechanism: '黄金没有票息。当通胀保值国债（TIPS）的实际收益率上升时，持有黄金放弃的利息增加。危机中，避险买盘或 TIPS 流动性折价可能改变这种关系。',
  },
  dollar: {
    name: '广义美元指数', series: 'JRXWTFB_N.M', since: '2006-01',
    mechanism: '美元走强时，美元标价不变的黄金对部分海外买家会变贵。若全球同时追逐美元流动性和黄金避险，两者也可能同涨。这里用美联储贸易加权广义指数，与 DXY 的货币篮子不同。',
  },
  spread: {
    name: '10 年期通胀补偿', series: '名义收益率 − 实际收益率', since: '2003-01',
    mechanism: '市场要求的通胀补偿上升时，黄金的保值需求可能增加。这个利差也含风险和流动性溢价。若名义收益率上升得更快，实际持有成本仍会上升。',
  },
  funds: {
    name: '有效联邦基金利率', series: 'RIFSPFF_N.M', since: '1971-01',
    mechanism: '隔夜资金价格影响短期持有成本，但黄金可能在议息前就反映政策预期。对照长期实际收益率，检查短端与长端是否方向一致。此处使用实际成交利率月均值。',
  },
  nominal: {
    name: '10 年期名义收益率', series: 'RIFLGFCY10_N.M', since: '1971-01',
    mechanism: '名义长债收益率同时包含实际回报和通胀补偿。名义收益率上升时，先检查推动它的分量，再判断持有黄金的机会成本。',
  },
};
export type Factor = keyof typeof factors;
export const factorKeys = Object.keys(factors) as Factor[];

const history = 'https://www.federalreservehistory.org/essays/';
const fed = (date:string) => 'https://www.federalreserve.gov/newsevents/pressreleases/monetary'+date+'.htm';
export const events = [
  {date:'1971-08-15', title:'美元暂停兑换黄金', factor:'funds', url:history+'gold-convertibility-ends',
    fact:'美国暂停向外国官方持有者按固定比价兑换黄金。', question:'定价制度发生了变化。将此后的涨幅全部归因于利率，会遗漏什么？'},
  {date:'1973-10', title:'石油禁运', factor:'nominal', url:history+'oil-shock-of-1973-74',
    fact:'阿拉伯石油出口国发动石油禁运，能源供应受冲击。', question:'若能源推升通胀预期，名义利率上涨是否足以说明实际利率上升？'},
  {date:'1979-10-06', title:'沃尔克调整政策框架', factor:'funds', url:history+'anti-inflation-measures',
    fact:'美联储转向更强调准备金数量的操作方式，以遏制通胀。', question:'比较事件前后半年与两年，黄金对政策可信度的反应是否存在时滞？'},
  {date:'1987-10-19', title:'黑色星期一', factor:'nominal', url:history+'stock-market-crash-of-1987',
    fact:'美国股市在单个交易日内暴跌。', question:'若避险买入只持续几天，月均价会怎样稀释这段反应？'},
  {date:'1997-07-02', title:'泰铢贬值', factor:'funds', url:history+'asian-financial-crisis',
    fact:'泰国在外汇储备承压后放弃原有汇率安排，区域金融危机加深。', question:'美元金价走弱时，持有本币的当地家庭买金也一定变便宜吗？'},
  {date:'2008-09-15', title:'雷曼兄弟破产', factor:'dollar', url:'https://www.govinfo.gov/app/details/GPO-FCIC',
    fact:'雷曼兄弟申请破产保护，交易对手信用和短期融资风险上升。', question:'保证金追缴可能令投资者卖出黄金换取美元。短期变现需求与长期避险需求会冲突吗？'},
  {date:'2008-12-16', title:'联邦基金目标接近零', factor:'real', url:fed('20081216b'),
    fact:'美联储把联邦基金利率目标区间降至 0%–0.25%。', question:'短端接近零时，长期实际收益率还有多少下行空间？比较相邻的雷曼事件窗口。'},
  {date:'2010-11-03', title:'美联储宣布第二轮量化宽松', factor:'spread', url:fed('20101103a'),
    fact:'美联储宣布进一步购买长期国债。', question:'如果金价早在公告前已经上涨，你会怎样区分预期交易和政策落地？'},
  {date:'2013-12-18', title:'缩减资产购买', factor:'real', url:fed('20131218a'),
    fact:'美联储宣布从次月起放慢资产购买速度。', question:'回看公告前六个月，实际收益率是否已经先行变化？'},
  {date:'2015-12-16', title:'美联储启动加息', factor:'dollar', url:fed('20151216a'),
    fact:'美联储将联邦基金目标区间上调至 0.25%–0.50%。', question:'和 2022 年的加息起点比较，美元与实际收益率是否给出同样的信号？'},
  {date:'2020-03-15', title:'疫情期间紧急降息', factor:'real', url:fed('20200315a'),
    fact:'美联储将联邦基金目标区间下调至 0%–0.25%，并宣布增持国债和机构抵押贷款支持证券。', question:'先看美元流动性紧张，再看实际收益率下行。两种力量可能在不同月份先后主导吗？'},
  {date:'2022-02-24', title:'俄乌冲突全面升级', factor:'spread', url:'https://ukraine.un.org/sites/default/files/2023-12/CCA%20Ukraine%202023_final_November%202023.pdf',
    fact:'俄罗斯对乌克兰发动全面入侵，能源供应和地缘风险受到关注。', question:'次月便出现美国加息。拉长观察期时，如何避免把两个冲击混在一起？'},
  {date:'2022-03-16', title:'美联储开启加息周期', factor:'real', url:fed('20220316a'),
    fact:'美联储把联邦基金目标区间上调至 0.25%–0.50%，并预计继续加息。', question:'切换到广义美元指数。实际利率和美元同时上行时，单凭这段金价走势能否区分两者的作用？'},
  {date:'2024-09-18', title:'美联储降息 50 个基点', factor:'real', url:fed('20240918a'),
    fact:'美联储把目标区间下调至 4.75%–5.00%。', question:'如果金价与实际收益率同时上行，机会成本之外还需核查哪些央行购金或资金流证据？'},
  {date:'2025-09-17', title:'美联储降息 25 个基点', factor:'funds', url:fed('20250917a'),
    fact:'美联储将目标区间下调至 4.00%–4.25%。', question:'将短端利率和十年期名义收益率并排核对。收益率曲线两端一定同步吗？'},
  {date:'2026-03-18', title:'美联储维持利率区间', factor:'dollar', url:fed('20260318a'),
    fact:'美联储维持 3.50%–3.75% 的目标区间。', question:'政策利率不变时，市场对下一步的预期、美元和实际收益率还会怎样变化？'},
] satisfies {date:string; title:string; factor:Factor; fact:string; question:string; url:string}[];
export const goldSources = [
  {name:'世界银行 · Pink Sheet 月度价格与定义（Excel）',url:'https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx'},
  {name:'美联储 · H.15 利率序列',url:'https://www.federalreserve.gov/datadownload/Choose.aspx?rel=H15'},
  {name:'美联储 · H.10 广义美元指数',url:'https://www.federalreserve.gov/releases/h10/summary/indexbc_m.htm'},
  {name:'芝加哥联储研究 · 哪些因素推动金价？',url:'https://www.chicagofed.org/publications/chicago-fed-letter/2021/464'},
];
