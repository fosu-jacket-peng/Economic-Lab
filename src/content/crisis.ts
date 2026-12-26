export const crisisSources = {
  employment:{name:'BLS · 2008 年 8 月就业首发 (9 月 5 日)',url:'https://www.bls.gov/news.release/archives/empsit_09052008.htm'},
  fedsSep:{name:'美联储 · 2008-09-16 FOMC 公告',url:'https://www.federalreserve.gov/newsevents/pressreleases/monetary20080916a.htm'},
  fedHistory:{name:'Federal Reserve History · 大衰退',url:'https://www.federalreservehistory.org/essays/great-recession-of-200709'},
  fcic:{name:'美国金融危机调查委员会 · 最终报告及异议',url:'https://www.govinfo.gov/app/details/GPO-FCIC'},
  aip:{name:'美联储 · 对特定机构的紧急贷款与 AIG',url:'https://www.federalreserve.gov/monetarypolicy/lending_specific_institutions200908.htm'},
  tarp:{name:'美国财政部 · TARP 档案',url:'https://home.treasury.gov/data/troubled-assets-relief-program/about-tarp'},
  fedsDec:{name:'美联储 · 2008-12-16 FOMC 公告',url:'https://www.federalreserve.gov/newsevents/pressreleases/monetary20081216b.htm'},
  mbs:{name:'美联储 · 机构 MBS 购买历程',url:'https://www.federalreserve.gov/econres/notes/feds-notes/the-evolution-of-the-federal-reserves-agency-mbs-holdings-20240920.html'},
  nber:{name:'NBER · 经济周期转折点认定',url:'https://www.nber.org/news/business-cycle-dating-committee-announcement-september-20-2010'},
  unemployment:{name:'BLS / FRED · 失业率 UNRATE',url:'https://fred.stlouisfed.org/series/UNRATE'},
};
const s = crisisSources;
export const crisisTimeline = [
  {date:'2007.12',title:'美国经济进入衰退',body:'NBER 基于生产、就业和收入等指标，将经济峰值定于 2007 年 12 月。决策者当时并未看到这一事后判定。',source:s.nber},
  {date:'2008.09.15',title:'雷曼兄弟申请破产保护',body:'短期融资和交易对手担忧扩散。货币市场基金与商业票据市场的压力使金融冲击更容易传到实体企业。',source:s.fcic},
  {date:'2008.09.16',title:'利率暂不变，美联储向 AIG 授信',body:'FOMC 将联邦基金目标维持在 2%。美联储另宣布支持 AIG；最初信贷额度为 850 亿美元。',source:s.aip, extra:s.fedsSep},
  {date:'2008.10.03',title:'紧急经济稳定法授权 TARP',body:'财政部获得工具稳定金融系统，随后通过资本购买等安排支持银行资产负债表。',source:s.tarp},
  {date:'2008.11–12',title:'资产购买与利率接近下限',body:'美联储宣布购买机构债务与机构 MBS；12 月 16 日将联邦基金利率目标设为 0%–0.25%。',source:s.mbs,extra:s.fedsDec},
  {date:'2009.06',title:'衰退触底，就业仍恶化',body:'NBER 事后认定 6 月为经济周期谷底。FRED 的季调月度失业率 10 月达到 10.0%，经济谷底与就业改善并不同步。',source:s.nber,extra:s.unemployment},
];
export const crisisBrief = [
  {title:'房地产与信用扩张',body:'房价上涨提高抵押品估值，较低的首期支付和可调整利率条款降低部分借款人的初始负担。贷款可以池化并分层出售，信用风险由此重新分布。'},
  {title:'核心矛盾与动机',body:'家庭希望购房或再融资，发起机构赚取手续费，投资者追逐评级较高且收益较佳的证券，投行靠短期融资持有长期资产。个体追求回报与流动性的激励，累积为系统的再融资依赖。'},
];
export const crisisReview = [
  {title:'政策选择与传导',body:'流动性贷款可缓解短期筹资断裂，但无法吸收已发生的资产损失。银行注资通过提高可吸收损失的资本缓解收缩；降息及 MBS 购买试图降低借贷成本、恢复市场功能。对手方风险、银行资本和借款意愿会限制传导。'},
  {title:'短期冲击与长期影响',body:'抵押品跌价、被迫出售、授信收紧和失业形成负向螺旋。按美联储历史档案的 2013 年 10 月数据版本，美国实际 GDP 从 2007 年四季度峰值至 2009 年二季度谷底下降 4.3%（累计，不折年）。此后监管更重视系统性风险、资本和压力测试。'},
  {title:'不同解释与争议',body:'凯恩斯式解释聚焦需求崩塌及名义刚性；强调金融摩擦的解释聚焦资产负债表、批发融资和被迫出售。FCIC 多数报告强调监管、公司治理及风险管理失灵；异议对全球信贷泡沫和住房政策的权重看法不同。低利率、资本流动与监管漏洞分别贡献多少，仍涉及识别假设。'},
  {title:'迁移到今天',body:'关注融资到期结构、抵押品折扣与资产质量，追问损失由谁承担。区分缺流动性和资不抵债，预先写下能推翻判断的指标及观察窗口。'},
];
