export type Source = { name:string; url:string };
export const sources = {
  gdp:{name:'美国经济分析局 · GDP 统计定义',url:'https://bea.gov/news/gdp-release-additional-information'},
  gdp2020:{name:'BEA · 2020 年第二季度 GDP 第三次估算',url:'https://www.bea.gov/news/2020/gross-domestic-product-third-estimate-corporate-profits-revised-and-gdp-industry-annual'},
  cpi:{name:'美国劳工统计局 · CPI 常见问题',url:'https://www.bls.gov/cpi/questions-and-answers.htm'},
  cpi2022:{name:'BLS · 2022 年 6 月 CPI 首发公告',url:'https://www.bls.gov/news.release/archives/cpi_07132022.htm'},
  ppi:{name:'美国劳工统计局 · PPI 常见问题',url:'https://www.bls.gov/ppi/faqs/questions-and-answers.htm'},
  ppi2022:{name:'BLS · 2022 年 6 月 PPI 首发公告',url:'https://www.bls.gov/news.release/archives/ppi_07142022.htm'},
  compare:{name:'BLS · 个人消费 PPI 与 CPI 的方法对比',url:'https://www.bls.gov/ppi/methodology-reports/comparing-the-producer-price-index-for-personal-consumption-with-the-us-all-items-cpi-for-all-urban-consumers.htm'},
  pe:{name:'美国 SEC · 市盈率定义',url:'https://www.investor.gov/introduction-investing/investing-basics/glossary/price-earnings-pe-ratio'},
  bond:{name:'美国 SEC · 固定利率债券价格与利率',url:'https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-86'},
  banks:{name:'英格兰银行 · 现代经济中的货币创造',url:'https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy'},
};
type Lesson = {
  id:string; title:string; kicker:string; hook:string; formula:string; formulaClass:string;
  derivation:string; caseTitle:string; example:string; assumptions:string; limits:string;
  prerequisites:string[]; question:string; sources:Source[]; experiment?:string;
};
export const lessons:Lesson[] = [
  {id:'gdp',title:'GDP 如何衡量经济产出',kicker:'宏观经济 · 国民账户',hook:'咖啡店卖出一杯 28 元的咖啡，烘焙厂卖给它的咖啡豆也产生收入。直接加总两张发票会重复计算投入。统计 GDP 时，可以沿着供应链把每一步新创造的价值加起来。',formula:'Y = C + I + G + (X-M)',formulaClass:'国民账户恒等式',
   derivation:'从最终支出出发，C 是居民消费，I 是私人投资（含存货变动），G 是政府消费与总投资，X 与 M 分别是出口和进口。进口先可能随消费或投资入账，再统一扣除以得到国内生产；转移支付本身不计入 G。名义 GDP 用当期价格衡量，实际 GDP 试图区分产量和价格变化。美国链式实际分项通常不能直接加总。',
   caseTitle:'历史观测 · 美国 2020 年第二季度产出',example:'BEA 在 2020-09-30 发布的第三次估算显示，美国实际 GDP 环比折年率为 −31.4%（季调，百分比）。换算为单季度变化约 −9.0%，用 (1−0.314)^(1/4)−1 计算。这里保留当时发布版本。',
   assumptions:'在相同经济领土、统计期与计价口径下讨论恒等式。比较增长率前，核对名义/实际、季调与是否折年，注明数据版本。',
   limits:'灾后重建可新增产出，同时社会仍承受原有财富损失。家庭无偿照护、污染、分配和闲暇无法由 GDP 水平直接读出；人均 GDP 也只给平均量。',
   prerequisites:['demand','trade'],question:'名义 GDP 增长、实际 GDP 下降时，可以用哪些额外数据区分价格冲击、产量冲击与分配变化？',sources:[sources.gdp,sources.gdp2020]},
  {id:'cpi',title:'CPI 与日常购买力',kicker:'宏观经济 · 价格统计',hook:'工资条变大，并不自动意味着每月能买更多。一把好用的尺子是先问：过去常买的那篮子商品和服务，今天需要多少钱？',formula:'\\pi_t = \\frac{CPI_t}{CPI_{t-k}}-1,\\qquad W_t^{\\mathrm{real}} = W_t\\frac{CPI_0}{CPI_t}',formulaClass:'指数换算恒等式',
   derivation:'指数比值衡量相对于比较期的价格变化。比较月度环比时 k=1，同月同比时 k=12。如果基期一篮子用 W₀ 支付，以本期价格购买同等篮子需 W₀×CPIₜ/CPI₀，将名义金额除以该比例即可换回基期购买力。',
   caseTitle:'历史观测 · 美国 2022 年 6 月消费通胀',example:'BLS 于 2022-07-13 公布美国城市消费者全项 CPI-U 的同比为 +9.1%（未季调），环比为 +1.3%（季调）。这两个增长率采用不同的比较期和季调口径。',
   assumptions:'使用同系列和同单位的指数。固定篮子是直觉说明，美国 CPI 实际编制涉及权重更新、分项方法和质量调整。',
   limits:'租房家庭与业主、驾车者与通勤者的消费篮子不同，实际感受可显著偏离均值。通胀从 9% 放慢到 3% 时，物价仍在上涨。',
   prerequisites:['inflation','real-income'],question:'按自己的月支出权重构造消费篮子，哪两类商品最可能让你的通胀率偏离全项 CPI？',sources:[sources.cpi,sources.cpi2022],experiment:'inflation'},
  {id:'ppi',title:'PPI 如何传导到 CPI',kicker:'宏观经济 · 成本与传导',hook:'面粉厂涨价后，面包店可以提价、减少折扣、换供应商，也可以接受更低的毛利。成本冲击会不会进入零售价，需要同时看定价环境与统计篮子。',formula:'\\frac{\\Delta P_{\\mathrm{retail}}}{P_{\\mathrm{retail}}}=\\alpha\\,w\\,\\frac{\\Delta c}{c}',formulaClass:'教学情景模型 · 一阶近似',
   derivation:'设 c 是某项单位投入价格，投入用量固定，该投入成本占零售单价的比重为 w。则零售单价中由成本带来的相对变化是 w×Δc/c。若每 1 元新增成本转嫁 α 元，可得到右侧。w 和 α 取自特定情景；指数之间没有通用的固定传导系数。',
   caseTitle:'历史观测 · 美国 2022 年 6 月生产者价格',example:'BLS 于 2022-07-14 报告美国最终需求 PPI 同比 +11.3%（未季调），环比 +1.1%（季调，首发版本）。同月全项 CPI-U 同比 +9.1%（未季调）。两组数值只是并列观测，无法单独识别成本转嫁。',
   assumptions:'情景保持投入用量、其他成本和需求不变，用基期零售价归一化。现实研究需要区分进口、出口、税费、服务和分项权重，最好用分行业滞后数据与识别设计。',
   limits:'进口消费品涨价可明显拉高 CPI，但进口不进入美国 PPI。零售商也可能压缩利润率、暂时不改价，或在需求强且市场集中时超额提价。',
   prerequisites:['oil','cpi'],question:'若观察到未来三个月 PPI 与 CPI 同向变化，有哪些证据能排除两者都被能源价格驱动？',sources:[sources.ppi,sources.ppi2022,sources.compare]},
  {id:'pe',title:'市盈率、股价与盈利',kicker:'资产定价 · 股权估值',hook:'如果每股赚 5 元、市场报价 100 元，投资者为每 1 元对应盈利付 20 元。这个倍数很方便，但未来盈利可持续性和风险才决定倍数是否昂贵。',formula:'m=\\frac{P}{EPS},\\qquad \\frac{P_1}{P_0}=\\frac{EPS_1}{EPS_0}\\frac{m_1}{m_0}',formulaClass:'定义与代数恒等式',
   derivation:'按定义把 EPS₁×m₁ 与 EPS₀×m₀ 相除得到价格比。设盈利和倍数的相对变化为 gₑ、gₘ，价格变化是 gₑ+gₘ+gₑgₘ。倍数和盈利由模型用户分别设定，恒等式无法预测市场愿意支付的倍数。',
   caseTitle:'教学情景 · 盈利增长、股价回落',example:'基准 EPS 5 元、P/E 20 倍，股价 100 元。盈利升到 6 元而倍数降到 15 倍时，情景股价 90 元，下降 10%。数据为假设值。',
   assumptions:'使用正且非零 EPS，保持币种、股本调整和盈利窗口可比。追踪 P/E 采用历史盈利，预期 P/E 使用估计值。',
   limits:'亏损或极低盈利可能让 P/E 难以比较。周期顶部 EPS 偏高会机械压低倍数，拆股也会同时调整股价与每股收益。',
   prerequisites:['eps','stock','cashflow'],question:'面对异常低的 P/E，什么证据能帮你区分周期性高盈利和市场高估风险？',sources:[sources.pe],experiment:'pe'},
  {id:'bond',title:'债券价格为何与利率反向',kicker:'资产定价 · 固定收益',hook:'旧债每年付 4 元，新债在类似风险下能付更多。买旧债的人会压低成交价，直到它的收益率有竞争力。到期越远，现金流被打折的次数通常越多。',formula:'P(y)=\\sum_{t=1}^{n}\\frac{Fc}{(1+y)^t}+\\frac{F}{(1+y)^n}',formulaClass:'固定现金流贴现模型',
   derivation:'面值 F，年票息率 c，年付息，经过 t 年折现因子为 (1+y)^−t。各笔固定正现金流的导数均为负，具体为 −t·CFₜ/(1+y)^(t+1)，故 y 上升使价格下降；y=c 时，几何级数整理得 P=F。',
   caseTitle:'教学情景 · 年利率上移一个百分点',example:'一张面值 1,000 元、3 年、年票息 4% 的债券，收益率为 4% 时平价。收益率升到 5% 时，40/1.05 + 40/1.05² + 1,040/1.05³ ≈ 972.77 元。数据为假设值。',
   assumptions:'以付息日为估值时点，固定年票息、承诺现金流确定、无税费及赎回权，使用同一收益率贴现所有现金流。',
   limits:'浮息债票息会随基准重置。含赎回权债券可能带有负凸性；信用风险或流动性变化也能主导价格，政策利率变化未必与该券收益率一一对应。',
   prerequisites:['yield','yield-curve','credit-spread'],question:'如果只改变信用利差，哪些现金流和折现率假设还成立？',sources:[sources.bond],experiment:'bond'},
];
export const lessonById = Object.fromEntries(lessons.map(lesson=>[lesson.id,lesson]));
