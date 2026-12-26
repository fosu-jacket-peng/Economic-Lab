import book from './notebook.json';

export const chapters = [
  {name:'价格怎么形成', aim:'先用供需和成本解释日常选择。', codes:['微-01','微-02','微-03','微-04']},
  {name:'产出与物价怎么读', aim:'拆开总量、结构、同比和环比。', codes:['宏-01','宏-02','宏-07','宏-06']},
  {name:'钱从哪里来，流向哪里', aim:'分清货币存量、融资增量与资金来源。', codes:['宏-03','宏-04','宏-05','金-08','金-09']},
  {name:'利率怎么传到资产价格', aim:'从短端政策操作走到债券、汇率和定价预期。', codes:['金-01','金-07','金-06','金-02','金-10','金-05','金-03','金-04']},
  {name:'市场信号怎么验证', aim:'把观察到的现象和可能的解释分开。', codes:['市-03','市-01','市-04','市-02','市-05','市-06']},
];

// 每条笔记分别关联一个可检验的问题、一条参考笔记和一个站内工具。
const guides:Record<string,[string,string,string]>={
  '微-01':['价格上涨时，怎样用成交量区分需求增加和供给收缩？','微-02','/graph/demand'],
  '微-02':['油价上涨后，短期和长期的用油量反应会一样吗？','宏-06','/graph/oil'],
  '微-03':['持有黄金时，放弃的那笔收益应该按名义利率还是实际利率衡量？','金-05','/gold'],
  '微-04':['多生产一件产品时，哪些成本会跟着变动？','宏-06','/reports/TSM'],
  '宏-01':['名义产出增加，有多少来自价格变化？','宏-02','/lessons/gdp'],
  '宏-02':['上游成本上涨，为什么零售端未必同步涨价？','宏-06','/lessons/ppi'],
  '宏-07':['核心 CPI 同比上涨，能否推出这个月也在涨？','宏-02','/lessons/cpi'],
  '宏-06':['从原油到零售价，中间哪一环可能吸收成本？','微-02','/experiments/inflation'],
  '宏-03':['口径变化、存款搬家和交易活跃度，怎样区分？','宏-04','/graph/deposit'],
  '宏-04':['单月融资下降与年内累计增加能否同时发生？','宏-05','/graph/credit'],
  '宏-05':['同一家企业发债和贷款，谁主要承担违约风险？','金-02','/graph/bank'],
  '金-08':['只看当日投放量，漏掉了哪些到期项？','金-07','/graph/central-bank'],
  '金-09':['财政支出和货币投放分别改变谁的资产负债表？','金-08','/graph/base-money'],
  '金-01':['存款余额增加时，购买力也一定增加吗？','宏-07','/experiments/inflation'],
  '金-07':['隔夜资金便宜了，为什么长债价格仍可能下跌？','金-10','/graph/yield-curve'],
  '金-06':['报价下调后，重定价日如何影响实际月供？','金-07','/graph/housing'],
  '金-02':['固定票息不变，为什么新买入者的收益率会变？','金-10','/lessons/bond'],
  '金-10':['把期限从 2 年换成 10 年，同样加息 1 个百分点，价格跌幅差多少？','金-02','/experiments/bond'],
  '金-05':['选一段美元和美债实际收益率反向变化的时期，黄金更接近哪条线？','金-03','/gold'],
  '金-03':['人民币贬值时，出口收入和进口原材料成本怎样同时变化？','金-05','/graph/exchange'],
  '金-04':['利好公布后股价下跌，怎样区分预期过高与盈利恶化？','市-06','/experiments/pe'],
  '市-03':['仅凭放量，能否知道买卖双方的身份和动机？','市-04','/graph/stock'],
  '市-01':['两类股票走势分化，盈利与估值各贡献了多少？','金-04','/lessons/pe'],
  '市-04':['指数上涨时，如何验证是少数权重股拉动还是普涨？','市-01','/graph/stock'],
  '市-02':['赎回引发抛售，抛售又引发赎回。从控制原理看，这是放大扰动还是抑制扰动？','市-05','/history/2008'],
  '市-05':['流动性支持缓解了什么压力？还留下哪些信用风险？','市-02','/graph/credit-spread'],
  '市-06':['如果要提前写下验证标准，你会选哪些指标和期限？','金-04','/journal'],
};
export const modulePractice:Record<string,[string,string]>={
  A:['从苹果的三张表找出同一笔业务可能影响的科目。','AAPL'],
  B:['从英伟达财报解读打开 10-K 原文，查找 Inventories 和 Accounts receivable，比较存货、应收和现金回笼。','NVDA'],
  C:['比较 AMD 两年营收与净利润的变化方向。','AMD'],
  D:['从微软经营现金流中扣除资本开支，核算自由现金流。','MSFT'],
  E:['用台积电的资产和权益反推负债，再查原报表。','TSM'],
  F:['对比美光两年的毛利率与净利率。','MU'],
  G:['查看阿斯麦的经营现金流与净利润，差额能否仅凭总数解释？','ASML'],
  H:['任选一家公司，先读站内两年对照，再从原始披露补查第三年。',''],
};
export const studyQuestions=[
  ['降息为什么有时利好股市，有时却没有？','/library/finance-10'],
  ['人民币贬值对出口企业一定有利吗？','/library/finance-03'],
  ['收益率曲线倒挂为什么被当成衰退信号？','/graph/yield-curve'],
  ['通胀为什么会“吃掉”存款？','/experiments/inflation'],
  ['信用利差扩大为什么可能代表市场紧张？','/graph/credit-spread'],
  ['期货、期权、杠杆分别是什么？','/library/questions'],
];
export const {dictionary,modules,confusions}=book;
export const readings=chapters.flatMap(chapter=>chapter.codes.map(code=>{
  const entry=book.notes.find(item=>item.code===code)!;
  const [prompt,related,link]=guides[code];
  return {...entry,group:chapter.name,prompt,related,link,kind:'概念笔记',practice:undefined};
}));
export const accounting=modules.flatMap(module=>module.topics.map(topic=>{
  const practice=book.cases.find(item=>item.code===topic.code);
  const [prompt,ticker]=modulePractice[module.letter];
  return {code:topic.code,title:topic.title,id:'accounting'+topic.code.slice(1),body:practice?.body??topic.description,
    group:module.name,prompt,related:'',link:ticker?'/reports/'+ticker:'/reports',kind:practice?'做题本':'学习提纲',practice};
}));
export const entries=[...readings,...accounting];
export type Reading = typeof entries[number];
export const byCode=(code:string)=>entries.find(entry=>entry.code===code);
export const byId=(id?:string)=>entries.find(entry=>entry.id===id);
export const routeFor=(code:string)=>'/library/'+byCode(code)!.id;
export const sections=[
  {id:'',label:'宏观与市场'},{id:'accounting',label:'会计与财报'},{id:'terms',label:'术语速查'},
  {id:'questions',label:'待学问题'},{id:'archive',label:'个人档案'},
];
export function libraryTitle(id:string){
  const item=byId(id);
  return item?item.code+' · '+item.title:sections.find(s=>s.id===id)?.label??'金融笔记';
}
export const libraryIndex=[
  ...entries.map(item=>({name:libraryTitle(item.id),sub:item.kind,path:'/library/'+item.id,
    terms:[item.group,item.body,item.prompt,...(item.practice?.questions.map(q=>q.title+q.prompt)??[])].join(' ')})),
  ...sections.slice(1).map(s=>({name:s.label,sub:'金融笔记',path:'/library/'+s.id,terms:s.id==='terms'?dictionary.map(d=>d.name+' '+d.meaning).join(' '):s.id==='questions'?studyQuestions.flat().join(' '):''})),
];
export const review:Record<string,string[]>={
  '会-05':[
    '按资产、负债、权益排列，单位万元。期初 5000 / 0 / 5000。① 借款同时增加资产和负债，8000 / 3000 / 5000。② 现金换设备，总额不变。③ 赊购原料，9500 / 4500 / 5000。④ 资产净增 3000 − 1200，11300 / 4500 / 6800。',
    '借款按全年计息 3000 × 4% = 120 万元。应付账款是供应商给的 60 天账期，到期付 1500 万元。题中未约定利息，现实中还要核对价格、折扣及逾期条款。',
    '在本题收入确认条件已满足且忽略其他费用和税的假设下，利润增加 3000 − 1200 = 1800 万元。应收增加 3000 万元，尚未收到这笔销售款。',
    '5000 + 1800 = 6800 万元。没有增资和分红，利润留在企业形成权益。应收是资产，不能把应收额直接当利润。',
  ],
  '会-06':[
    '按题设正常周转，现金 2500 + 应收 2000 + 存货 800 = 流动资产 5300。生产线 6000 为非流动资产。流动负债为借款 3000 + 应付 1500 = 4500，无其他负债。此时尚未计提利息，营运资本为 800 万元。',
    '现金增加 1000，应收减少 1000，流动资产净变化为零。收回旧账未产生新收入，营运资本、利润、权益都不变。',
    '⑥ 借记存货 500，贷记银行存款 500。⑦ 借记银行存款 1000，贷记应收账款 1000。单位均为万元。',
    '先查正常营业周期和预计耗用安排。若在正常营业周期内耗用，超过一年也可能归为流动。三年有效期本身不足以判断。把不符合条件的部分归入流动会虚增营运资本，不能随意选择分类。',
  ],
  '会-07':[
    '可用资金为 2500 − 800 − 300 − 200 = 1200 万元。把受限部分全额剔除，分析用营运资本为 530 − 1300 = −770 万元。这是压力情景，未考虑解冻日期，不改变账面列报。',
    '按本例设定，货币资金仍列 2500 万元，在附注中拆出 1300 万元受限金额。实际还要核对限制期限、适用准则、列报政策与现金等价物范围。',
    '若只限制使用权，200 万元仍属于公司，未发生现金收支。本题无需确认损失或减少资产，可在明细账单列并查附注。诉讼是否另需确认负债，要另行判断。',
    '假设全年余额不变且全部存款按同一利率计息，利息收入 2500 × 0.35% = 8.75，支出 3000 × 4% = 120，净利息负担 111.25 万元。先查资金限制、到期日、提前还款条件和运营现金需求，存贷双高本身不能证明异常。',
  ],
};
