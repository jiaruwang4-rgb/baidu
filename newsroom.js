'use strict';
// 晚刊分为两期。版面、派发、采访、来信和观点全部归属于各自的日期。
const dayNames=['','三月十六日','三月十七日'];
const slotNames=['头条','短讯','边栏'];
const beatNames=['市井','商讯','民生','时事','民生','档案','市井','文艺','商讯','档案'];
const briefs=[
  [
    ['春日车讯','城南电车添发早班','南城学生清早赶课，电车公司今起在上学时段添开一班。乘车人请依站牌次序候车。'],
    ['书坊夜读','书铺添灯，留客夜读','琉璃厂一家小书铺添了两盏油灯，傍晚借书的学生可多坐一刻。'],
    ['集市行情','东市春菜到货','今晨菜车进城，时蔬陆续到市。各家菜铺已将当日菜价写在木牌上，方便街坊比价。'],
    ['馆藏征集','旧京街巷图征集','本馆拟辑旧京街巷图，请有旧图的读者将图纸年份、街名一并注明，送至魏染胡同。']
  ],[
    ['车站回音','早班车前排长队','昨日新增的早班车开行后，沿街各站添了候车牌。今日清晨仍有几名学生未能挤上头班车。'],
    ['书坊借阅','书铺新设借阅簿','昨夜留灯的书铺今晨摆出借阅簿。学生可登记所需书目，待新书到铺再来翻阅。'],
    ['春菜复价','摊主补写斤两','街坊昨日问价时发现牌上少了斤两。今晨东市的摊主已将每斤价钱分别写清。'],
    ['旧图入馆','街巷旧图收到两幅','本馆昨日征图，今晨便收到两幅手绘图。一幅标了旧街名，另一幅的年份仍待查考。']
  ]
];
const beatTag=id=>beatNames[id] || '';
const storyLabel=id=>id<6?leads[id].title:briefs[s.day-1][id-6][0];
// 当天可能跑了几条消息。来信、续访优先跟着版位走，不能取最后一次打开的现场。
function featureId(issue=s){
  const ids=visitIds(issue);
  return issue.slots.find(id=>ids.includes(id))??ids[0];
}
const article=id=>s.copyById?.[id]??(id>=6?briefs[s.day-1][id-6].slice(1):visitIds().includes(id)?leads[id].report:leads[id].desk);
const deckIds=()=>s.copyById?newsIds():[...newsIds(),6,7,8,9].slice(0,6);
const publishedCopy=()=>s.slots.map((id,i)=>[slotNames[i],...article(id).slice(0,2)]);
const fullySet=()=>s.slots.length===3 && new Set(s.slots).size===3 && s.slots.every(id=>deckIds().includes(id));
function issueGoal(){
  const tags=s.day===1?['民生','时事']:[beatTag(s.tipLead),beatTag(s.tipLead)==='档案'?'民生':'档案'];
  return {name:s.day===1?'街巷来声':'追踪昨日',tags,
    hint:tags.join('、')+'稿优先，亲访宜上头条',target:s.day===1?1420:1490};
}
// 不改写上一期。回看历史报纸时仅在同步渲染函数内切换读取对象。
function readIssue(issue, render){
  const current=s, previousLeads=leads;
  try { s=issue;leads=issue.day===1?firstLeads:secondLeads;return render(); }
  finally { s=current;leads=previousLeads; }
}
function issueScore(){
  const ids=s.slots.filter(i=>i>=0),fieldIds=visitIds(),h=s.slots[0];
  const goal=issueGoal(), tags=ids.map(beatTag), different=new Set(tags).size;
  // 深查按每篇实际记下的不同材料计数。未刊稿的追问不能替另一篇上版稿补证。
  const visits=fieldIds.map(id=>{
    const state=visitState(id),seen=state?.seen.length||0,deep=Object.keys(state?.questions||{}).length;
    return {id,seen,deep,complete:seen===3 && deep>0};
  });
  const seen=visits.reduce((sum,v)=>sum+v.seen,0),deep=visits.reduce((sum,v)=>sum+v.deep,0);
  const inPrint=visits.filter(v=>printed(v.id)),published=inPrint.length>0;
  const complete=visits.some(v=>v.complete),verifiedIds=inPrint.filter(v=>v.complete).map(v=>v.id);
  const matches=tags.filter(tag=>goal.tags.includes(tag)).length;
  const visitBonus=inPrint.reduce((sum,v)=>sum+(v.id===h?7:3)+(v.complete?3:0),0);
  const followBonus=s.day===2 && inPrint.some(v=>v.id===s.tipLead)?4:0;
  const heat=[4,3,8,9,7,7,3,3,2,4];
  const reach=Math.min(99,9+s.slots.reduce((t,id,j)=>id<0?t:t+[18,12,8][j]+heat[id],0)
      +5*matches+2*Math.max(0,different-1)+visitBonus+followBonus);
  const impact=s.market;
  const sales=340+14*reach+(impact?.copies||0), target=goal.target;
  const rating=sales>=target+140?'争相传阅':sales>=target?'街巷热读':sales>=1170?'平稳出街':'少人问津';
  const hold=s.reaction===0,fold=s.reaction===1,check=s.reaction===2;
  const publicNews=printed(3),rumour=inPrint.some(v=>!v.deep) && reach>=78;
  const delta=[
    (published?6:-3)+(complete?4:0)+5*hold-10*fold+3*check-8*rumour+2*(s.followKind===0),
    10*publicNews+3*hold-7*fold+2*published+3*printed(4)-3*rumour,
    (complete?7:0)+(published?3:-2)+6*check+3*hold-6*fold+2*(s.followKind>0)+Math.floor(followBonus/2),
    16*fold-6*hold-3*publicNews-2*check+(published?-3:3)
  ];
  return {reach,sales,target,rating,impact,delta,seen,deep,complete,published,publicNews,rumour,
    main:featureId(),fieldIds,visitCount:fieldIds.length,verifiedIds,held:hold,fold};
}
function result(){
  const now=issueScore();
  if(!s.yesterday || s.step!==9)return now;
  const prev=readIssue(s.yesterday,issueScore);
  const pair=[prev,now];
  const values=[50,40,46,50].map((v,i)=>Math.max(0,Math.min(100,v+prev.delta[i]+now.delta[i])));
  const total=prev.sales+now.sales;
  const archive=[2,3,4,5].every(i=>s.plan[i]||s.yesterday.plan[i]);
  const hidden=archive && pair.every(r=>r.held) && prev.verifiedIds.some(id=>id>=2)
    && pair.some(r=>r.publicNews) && s.tipLead>=2 && now.verifiedIds.includes(s.tipLead);
  const ending=hidden?'留声':pair.some(r=>r.fold)?'压版':
    pair.some(r=>r.rumour)&&total>=2740?'号外':
    pair.every(r=>r.published && r.sales>=r.target) && values[1]>=60?'舆论呼应':
    pair.every(r=>r.published && r.held)?'铁肩':'中立夹缝';
  return {...now,prev,total,values,ending};
}
function followDestinations(){
  const fields=visitIds(),first=featureId();
  if(fields.length>1)return [...new Set([...s.slots.filter(id=>fields.includes(id)),...fields])];
  // 旧版单人单稿路线的第二封信仍来自另一篇馆核，优先短讯或边栏。
  const other=[...s.slots.slice(1),s.slots[0],...newsIds()].find(i=>i>=0 && i<6 && i!==first);
  return other===undefined?[first]:[first,other];
}
function newTipId(){
  const ids=followDestinations();
  return ids[s.followKind]??ids[0];
}
function startSecondDay(){
  if(s.day!==1 || !s.follow || s.step!==8)return;
  const tipLead=newTipId(), plan=s.plan.map(v=>v===2?1:v);
  plan[tipLead]=2;
  if(!plan.includes(1))plan[(tipLead+1)%6]=1;
  const yesterday=s;
  s={...fresh(),day:2,scene:'',yesterday,tip:yesterday.follow,tipLead,plan,focus:tipLead,tutor:-1};
  leads=secondLeads;
  setStep(1);
}
function yesterdayNotes(){showNotes(0,true)}
function issueContext(){
  const ids=visitIds(),single=ids.length===1;
  // 多稿时只带每处已经收录的摘要和最后一次答复，不把整段自由对话重复发给模型。
  const evidence=ids.map(id=>{
    const record=visitState(id);
    const lines=(record?.seen||[]).map(i=>{
      const [name,line]=leads[id].spots[i],q=record.questions[i];
      if(single)return [name,line,...(q?[q.question,q.answer]:[])];
      return [name,clueLines[s.day][id].spots[i],...(q?[q.answer]:[])];
    });
    return single?lines:{稿件:leads[id].title,取舍:printed(id)?'刊出':'未刊',材料:lines};
  });
  return {
    日期:dayNames[s.day],采访:ids.map(i=>leads[i].title).join('、'),派发:leads.map((v,i)=>v.title+'·'+dispatchNames[s.plan[i]]),
    证词:single?evidence[0]:evidence,报纸:publishedCopy(),
    取舍:single?(printed(ids[0])?'亲访稿已核实刊出':'亲访稿未刊出'):undefined,
    回应:responseNames()[s.reaction],来信署名:s.letterSignature||undefined,[s.letterSignature?'付印前读者来信':'读者来信']:s.feedback,次日线索:s.follow||undefined
  };
}
function context(){
  return {...issueContext(),昨日:s.yesterday?readIssue(s.yesterday,issueContext):undefined};
}

