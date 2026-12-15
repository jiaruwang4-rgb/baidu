'use strict';
const $ = s => document.querySelector(s);
const game = $('#game'), dialog = $('#overlay');
const svg = name => icons[name] || '';
const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const button = (action,label,cls='',attr='') => `<button type="button" data-do="${action}" class="${cls}" ${attr}>${label}</button>`;
const iconBtn = (action,icon,label,cls='') => button(action,svg(icon),'icon '+cls,`aria-label="${label}" title="${label}"`);
const nextBtn = (action,label) => button(action,label+svg('arrow-right'),'ink red');
// 连续对白只留一枚翻页标记。按钮仍可被键盘和读屏软件单独找到。
const lineNext=(action,label='下一句',hint=false)=>button(action,
  (hint?'<span>轻点对白继续</span>':'')+'<i aria-hidden="true"></i>',
  'line-next','aria-label="继续对白，'+esc(label)+'" title="轻点对白继续 · 空格 / 回车"');
const backBtn = (action,label='返回') => button(action,svg('arrow-left')+label,'back');
const nums = '一二三四五六';
const dispatchNames = ['暂缓','馆内核实','现场采访'];
const stages = ['进馆','今日派稿','实地走访','核实材料','','版面编排','当日成报','付印前夕','次晨线索','两期回顾'];
const times = ['晨','晨','午前','午后','午后','傍晚','入夜','傍晚','次晨','入夜'];
const storeKey = 'jingbao.chapter1.v2';
// 胡同开场沿用街景中的人物位置，保留旧存档的交谈编号。
const READER=0, MENTOR=2;
const alleyPeople={[READER]:'读报人',[MENTOR]:'带教记者'};
// 预览从指定场景开始，不读取或覆盖正式进度，也不请求模型。
const previewId = new URLSearchParams(location.search).get('preview');
const scenePreview=['arrival','alley','office','newsfloor','dispatch','field','day2','student','tea','clue','ledger','dialogue','interview','proof','layout','draft','press','night','mail','morning'].includes(previewId);
const freshVisit=()=>({
  active:-1, seen:[], questions:{}, pendingAnswers:{}, solved:false, walk:null, walkReplies:{}, proofIntro:false, proofBeat:0
});
const fresh = () => ({
  day:1, scene:'film', frame:0, beat:0, floorReply:-1, arrivalBeat:0, alley:null, heardReader:false, firstMark:'', tutor:0, voice:0, tip:'', nightIntro:false, reviewFirst:true, phoneAnswered:false,
  step:0, focus:3, plan:[1,1,1,2,0,0], route:[], currentVisit:null, visits:{}, ...freshVisit(),
  deskNotes:[], followSaved:false,
  slots:[-1,-1,-1], slot:0, feedback:'', reaction:-1, follow:'', followKind:-1, epilogue:'', revisiting:false
});
function secondDayPreview(){
  const student=previewId==='student';
  const selected=new URLSearchParams(location.search).get('lead');
  const id=!student && /^[0-5]$/.test(selected)?Number(selected):4;
  const plan=firstLeads.map((_,i)=>i===id?2:i<4?1:0);
  const shared={scene:'',plan,focus:id,currentVisit:id,route:[id],tutor:-1,firstMark:'？'};
  const yesterday={...fresh(),...shared,step:8,plan:[...plan],seen:[0,1,2],solved:true,
    slots:[id,...plan.flatMap((v,i)=>v===1?[i]:[]).slice(0,2)],reaction:0,followKind:0,follow:secondLeads[id].bridge,followSaved:true};
  return {...fresh(),...shared,yesterday,day:2,step:2,tipLead:id,tip:yesterday.follow,
    walk:student?null:newWalk(),walkReplies:student?{1:-1}:{}};
}
function readSave(){
  if(previewId==='day2'||previewId==='student')return secondDayPreview();
  if(previewId==='morning'){
    const visited=()=>({...freshVisit(),seen:[0,1,2],proofIntro:true,solved:true});
    return {...fresh(),...visited(),scene:'',step:8,nightIntro:true,tutor:-1,phoneAnswered:true,voice:3,reaction:0,
      plan:[2,1,1,2,0,0],route:[3,0],currentVisit:0,visits:{3:visited()},slots:[3,0,2],deskNotes:[1,2]};
  }
  if(['press','draft','night','mail'].includes(previewId)){
    const issue={...fresh(),scene:'',step:5,proofIntro:true,solved:true,firstMark:'？',tutor:-1,
      seen:[0,1,2],deskNotes:[0,1,2],slots:[3,2,0],questions:{2:{question:firstLeads[3].spots[2][2],answer:firstLeads[3].spots[2][3]}}};
    if(previewId==='draft')return issue;
    Object.assign(issue,{step:7,nightIntro:true});
    if(previewId==='night')issue.scene='night';
    if(previewId==='press')Object.assign(issue,{reaction:0,phoneAnswered:true,voice:3});
    return issue;
  }
  if(previewId==='layout')return {...fresh(),scene:'',step:5,proofIntro:true,solved:true,firstMark:'？',tutor:-1,seen:[0,1,2],deskNotes:[0,1,2]};
  if(previewId==='tea')return {...fresh(),scene:'',step:2,firstMark:'？',tutor:-1,walk:newWalk(2)};
  if(previewId==='dialogue')return {...fresh(),scene:'',step:2,firstMark:'？',tutor:-1,active:2,seen:[2],walkReplies:{2:-1}};
  if(previewId==='interview')return {...fresh(),scene:'',step:2,firstMark:'？',tutor:-1,walkReplies:{2:-1}};
  if(previewId==='dispatch')return {...fresh(),scene:'',step:1};
  if(previewId==='ledger')return ledgerPreview();
  if(previewId==='proof')return {...fresh(),scene:'proof',step:3,proofIntro:true,firstMark:'？',tutor:-1,seen:[0,1,2],deskNotes:[0,1,2]};
  if(previewId==='clue')return {...fresh(),scene:'',step:2,firstMark:'？',tutor:-1};
  if(previewId==='field')return {...fresh(),scene:'',step:2,firstMark:'？',tutor:-1,walk:newWalk()};
  if(previewId==='alley')return {...fresh(),scene:''};
  if(scenePreview)return {...fresh(),scene:previewId,step:previewId==='arrival'?0:1};
  try{
    // 旧存档的署名可能带有服务商或具体的错误信息。保留原文，只统一来源标签。
    const d=JSON.parse(localStorage.getItem(storeKey),(key,value)=>{
      if(value && ['source','feedbackSource','followSource','epilogueSource'].includes(key)){
        return /生成$/.test(value)?'AI 生成':'本地剧情';
      }
      return value;
    });
    if(!d || !stages[d.step] || ![1,2].includes(d.day) || !['','film','arrival','office','newsfloor','proof','night'].includes(d.scene))return fresh();
    if(d.scene==='newsfloor' && (d.day!==1 || d.step!==1 || !Number.isInteger(d.beat) || d.beat<0 || d.beat>5))return fresh();
    if(d.scene==='arrival' && (d.day!==1 || d.step!==0))return fresh();
    if(d.plan?.length!==6 || d.plan.some(v=>![0,1,2].includes(v)) || d.slots?.length!==3)return fresh();
    if(visitIds(d).length>3 || (!visitIds(d).length && d.step!==1))return fresh();
    if(d.day===2 && (!d.yesterday || d.yesterday.day!==1 || d.step===8))return fresh();
    if(d.day===1 && d.step===9)return fresh();
    // 旧存档若停在核稿题前，先听编辑交代一次。已核实的稿子不回退。
    if(d.step===3 && !d.solved && d.proofBeat===undefined)d.scene='proof';
    if(d.scene==='proof')d.proofIntro=true;
    if(d.proofBeat!==1)d.proofBeat=0;
    // 旧试玩包已存到门前的玩家补看一次报到，不回退已进馆的进度。
    if(d.day===1 && d.step===0 && d.scene==='' && d.firstMark===undefined)d.scene='arrival';
    if(!Number.isInteger(d.arrivalBeat)||!arrivalLines[d.arrivalBeat])d.arrivalBeat=d.letterGiven?1:0;
    if(d.alley){
      const {person,beat}=d.alley;
      if(![READER,MENTOR].includes(person)||(d.alley.intro && person!==MENTOR)||!Number.isInteger(beat)||!alleyLines(d)[beat])d.alley=null;
    }
    // 旧版已到场但还没开始查访的存档，也能看到新开场。已访、补访照旧。
    if(d.step===2 && d.walk===undefined && !d.seen.length)d.walk=newWalk();
    if(d.walk){
      const item=(d.day===1?firstLeads:secondLeads)[mainId(d)];
      const frames=walkLines(item,d.walk.spot);
      if(d.step!==2||!frames?.[d.walk.beat])d.walk=null;
      else if(d.walk.spot>=0&&d.walk.beat>1&&![0,1].includes(d.walk.reply))d.walk.beat=1;
      else if(frames.extra&&d.walk.beat>2&&d.walk.more==null)d.walk.beat=2;
    }
    // 旧版已归档的馆核稿和次晨来信沿用旧进度。新派的稿子从待阅开始。
    for(const issue of [d,d.yesterday].filter(Boolean)){
      if(!Array.isArray(issue.deskNotes))issue.deskNotes=issue.step<2?[]:issue.plan.flatMap((v,i)=>v===1?[i]:[]);
      if(issue.followSaved===undefined)issue.followSaved=!!issue.follow;
    }
    // 旧版存档里这两个阶段的印机已经开过。仅补完当晚的来电，不能再付印。
    if(!d.reviewFirst && [6,7].includes(d.step)){
      Object.assign(d,{step:7,scene:d.scene==='night'?'night':'',voice:3,legacyPrinted:true,nightIntro:true});
    }
    return {...fresh(),...d};
  }catch{}
  return fresh();
}
let s=readSave(), ai=false, sound=true, audioCtx, transientTimer, localSave=true;
let leads=s.day===2?secondLeads:firstLeads;
let selectable=false, prepressLetters=false, mode='fast';
const modeOptions = {fast:'快速回应',standard:'标准回应',local:'本地剧情'};
const requests = new Map();
function cancelRequest(channel){
  requests.get(channel)?.abort();
  requests.delete(channel);
}
const credit = source => source ? '<small class="generated">'+esc(source)+'</small>' : '';
// 派稿顺序决定路线。旧版只有一条外采，可直接由 plan 还原。
function visitIds(issue=s){
  const ids=issue.plan.flatMap((v,i)=>v===2?[i]:[]);
  return [...new Set([...(issue.route||[]),...ids])].filter(id=>ids.includes(id));
}
function mainId(issue=s){
  return issue.plan[issue.currentVisit]===2 ? issue.currentVisit : visitIds(issue)[0] ?? issue.focus;
}
// 当前一案沿用既有存档字段，其他案只存各自的采访与核稿记录，不复制整期报纸。
function visitState(id,issue=s){
  if(issue.plan[id]!==2)return;
  return id===mainId(issue)?issue:issue.visits?.[id];
}
function visitSnapshot(){
  return Object.fromEntries(Object.keys(freshVisit()).map(key=>[key,s[key]]));
}
function selectVisit(id){
  if(id===mainId())return;
  s.visits[mainId()]=visitSnapshot();
  Object.assign(s,s.visits[id]||freshVisit(),{currentVisit:id});
  delete s.visits[id];
}
function readVisit(id,render){
  const record=visitState(id);
  if(!record)return;
  if(record===s)return render();
  const issue=s;
  try{
    s={...issue,...record,currentVisit:id,visits:{...issue.visits,[mainId(issue)]:visitSnapshot()}};
    return render();
  }finally{s=issue}
}
const lead=()=>leads[mainId()];
const deskIds=()=>s.plan.flatMap((v,i)=>v===1?[i]:[]);
const newsIds=()=>[...visitIds(), ...deskIds()];
const printed=id=>s.slots.includes(id);
const collected=record=>[0,1,2].every(i=>record?.seen.includes(i));
const ready=(record=s)=>collected(record);
const nextField=()=>visitIds().find(id=>!collected(visitState(id)));
const nextProof=()=>visitIds().find(id=>!visitState(id)?.solved);
const totalNotes=()=>s.step<2 ? Number(Boolean(s.tip)) : visitIds().reduce((sum,id)=>sum+(visitState(id)?.seen.length||0),0)+s.deskNotes.length+Number(!!s.tip || s.followSaved);
const setStep = step => { cancelRequest('scene');s.step=step; closeModal(); $('#toast').classList.remove('on'); draw(); game.scrollTop=0;window.scrollTo(0,0); };
function save(){
  if(scenePreview)return;
  if(trialParent){keepArc(tryKey,s.arc);keepArc('jingbao.sound',sound);return}
  try{localStorage.setItem(storeKey,JSON.stringify(s));localStorage.setItem('jingbao.sound',String(sound))}catch{localSave=false}
}
try {sound=localStorage.getItem('jingbao.sound')!=='false'}catch{localSave=false}
function toast(text){
  const el=$('#toast'); el.textContent=text; el.classList.add('on');
  clearTimeout(transientTimer); transientTimer=setTimeout(()=>el.classList.remove('on'),2300);
}
function play(isStamp=false){
  if(!sound) return;
  try{
    const ctx=audioCtx ||= new AudioContext();
    if(ctx.state==='suspended') ctx.resume();
    const now=ctx.currentTime;
    const gain=ctx.createGain(), osc=ctx.createOscillator();
    osc.frequency.setValueAtTime(isStamp?145:610,now);
    osc.frequency.exponentialRampToValueAtTime(isStamp?55:370,now+.08);
    gain.gain.setValueAtTime(isStamp ? .2 : .055,now);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.13);
    osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(now+.15);
  }catch{}
}
function closeModal(){
  cancelRequest('dialog');
  if(dialog.open) dialog.close();
  dialog.innerHTML=''; dialog.className='';
}
function modal(title,body,cls=''){
  dialog.className=cls;
  dialog.innerHTML=`<section class="paper dialog-sheet"><div class="dialog-head"><h2 id="modal-title">${title}</h2>${iconBtn('close','x','关闭')}</div>${body}</section>`;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
async function startGame(){
  if(!scenePreview)return cover();
  draw();
  if(previewId==='clue')showClue(0);
  if(previewId==='student')showClue(1);
  if(previewId==='press')printConfirmation();
  if(previewId==='interview')showClue(2);
  if(previewId==='ledger')showNotes();
  if(previewId==='dialogue'){ask();interview()}
}
// 模型只提供台词和可选神态。收集、得分、刊发与结局条件由本地状态决定。
async function narration(){return {source:''}}
const crops = [
  [262,223,291,166],[747,217,282,161],[248,512,290,161],
  [750,505,289,159],[265,810,287,160],[754,800,288,158]
];
// A07、A08、A09、A12 使用原文件，按插画在原稿中的区域取景。
function cut(file,box,cls=''){
  const [x,y,w,h]=box;
  const path='assets/'+file+'.png';
  return `<span aria-hidden="true" class="art ${cls}" style="aspect-ratio:${w}/${h};background-image:url(${window.offlineArt?.[path] || path});background-position:${x/(2047-w)*100}% ${y/(1152-h)*100}%;background-size:${2047/w*100}% ${1152/h*100}%"></span>`;
}
const drawing=(id,cls='')=>cut('A07',crops[id]||crops[[0,5,1,4][id-6]],cls);
function panel(title,sub,inner,footer='',cls=''){
  return `<section class="paper sheet ${cls}"><div class="sheet-top"><h2>${title}</h2><p>${sub}</p></div><div class="inner">${inner}</div>${footer?`<footer>${footer}</footer>`:''}</section>`;
}
const fieldPlaces={shop:'永顺商行',notice:'街口告示',street:'魏染胡同'};
function fieldPlace(id){
  return id===4?'街口茶摊':fieldPlaces[leads[id].scene];
}
// 续稿沿用首日原址，玩家可以重新派稿。只有确曾走访过的街景才标「重访」。
function visitStamp(id){
  const scene=leads[id].scene;
  if(s.day!==2 || scene!==firstLeads[id].scene)return '北京';
  const visited=scene==='street' || visitIds(s.yesterday).some(prev=>firstLeads[prev].scene===scene);
  return visited?'重访':'原址';
}
function header(title,outside,sceneKey){
  const seal=s.step===2?visitStamp(mainId()):outside?'北京':'京报';
  const time=s.legacyPrinted && s.step===7?'入夜':times[s.step];
  const date=s.step===2 && s.day===2?'第二日 · '+dayNames[2]+'午前':'民国十五年'+dayNames[s.step===8?2:s.day]+' · '+time;
  return `<header data-scene="${sceneKey}">
    <div class="scene-head"><h1><span class="seal">${seal}</span>${title}</h1>
    <div class="date">${svg(time==='入夜'?'moon':'sun-horizon')}${date}</div></div>
    <nav aria-label="游戏工具">${gameTools()}</nav></header>`;
}
function gameTools(){
  const count=totalNotes();
  return `${button('notes',svg('notebook')+'线索本'+(count?`<small>${count}</small>`:''),'book-btn')}
      ${iconBtn('sound',sound?'speaker-high':'speaker-slash',sound?'静音':'开启声音','round')}
      ${iconBtn('menu','list','游戏菜单','round')}`;
}
const pinLocations={
  shop:[[21,32],[55,32],[39.5,61]],notice:[[21,27],[41,38],[90,38]],street:[[8,52],[23,44],[37.5,41]]
};
const isObject=name=>/告示|校样|木箱|墙边|茶凳|夹单|货箱/.test(name);
function dispatch(){
  const id=s.focus, lead=leads[id], route=visitIds();
  const itinerary=route.map(i=>leads[i].title).join(' → ');
  const cards=leads.map((v,i)=>button('focus:'+i,`
    ${drawing(i)}<span class="card-title">${v.title}</span>
    <span class="card-meta">${v.sub}</span><span class="status p${s.plan[i]}">${['暂缓','馆核','外采'][s.plan[i]]}</span>`,
    'news-card paper '+(id===i?'selected':''),`aria-pressed="${id===i}"`)).join('');
  const guidance=s.day===1?dispatchHelp():`<aside class="teaching day-story">${svg('envelope-open')}<div><b>第二期　·　建议续访「${leads[s.tipLead].title}」</b><p>${esc(s.tip)}</p></div><div class="coach-btn">${button('tip','查看来稿')}${button('yesterday-read','昨日成报')}</div></aside>`;
  return `${guidance}<div class="assign tutorial-${s.tutor}"><div class="cards">${cards}</div><section class="paper order">
    <h2>${lead.title}${s.day===2?'<small class="visit-site">'+visitStamp(id)+' · '+fieldPlace(id)+'</small>':''}</h2><p>${lead.summary}</p>
    <div class="modes">${[2,1,0].map(n=>button('plan:'+n,svg(['clock','files','footprints'][n])+dispatchNames[n]+(s.plan[id]===n?svg('check'):''),'mode '+(s.plan[id]===n?'chosen':''),`aria-pressed="${s.plan[id]===n}"`)).join('')}</div>
    <div class="dispatch-tip" aria-live="polite">亲访 <b>${route.length} / 3</b>　馆核 ${deskIds().length}　暂缓 ${6-newsIds().length}<br>${['今天先搁下，这篇不上版。','交给同事查，回馆后一起看稿。','每处记全三条，追问可以补记。'][s.plan[id]]}</div>
    <div class="start-case">${button('depart',(route.length?'出发走访':'先选一条亲访')+svg('arrow-right'),'ink '+(route.length?'red':'black'),route.length?'':'disabled')}<small aria-live="polite">${route.length===1?'外采 · ':''}${itinerary||'选中消息，再点「现场采访」'}</small></div>
  </section></div>`;
}
function proof(){
  const [title,...p]=lead().puzzle;
  // 核稿始终保留初访要点。点开对应的手记，再读完整原话和补问。
  const id=mainId(), briefs=clueLines[s.day][id].spots;
  const list=s.seen.slice().sort().map(i=>{
    const name=lead().spots[i][0];
    return button('note:'+fieldNoteIndex(i),`${ledgerPicture(ledgerArt((s.day-1)*6+id,i))}
      <span><strong>${name}</strong>${esc(briefs[i])}</span>${svg('caret-right')}`,'evidence',`title="翻看${name}的手记"`);
  }).join('');
  const opts=p.slice(0,3).map((v,i)=>button('answer:'+i,`<span>${nums[i]}</span>${v}`,'answer '+(s.solved && p[3]===i?'correct':''))).join('');
  const next=nextProof(), unread=unreadDesk().length;
  const sub=!s.solved?'对照手记，选一项答复编辑。'+button('proof-replay',svg('chats')+'重看对话','proof-replay'):
    !ready()?'稿子核过了，回现场补齐手记吧。':next!==undefined?'这篇核好了，再看看《'+leads[next].title+'》。':
    unread?'亲访稿都核好了。同事还送来了'+nums[unread-1]+'份馆核稿。':'材料已齐，可以编排版面了。';
  const proceed=next!==undefined?nextBtn('quiz','核下一篇'):unread?nextBtn('sort-desk','整理馆核稿'):nextBtn('layout','编排版面');
  return panel(lead().title,sub,`<div class="proof-grid"><div class="testimony">${list}</div><div class="quiz">${s.solved?proofCopy():`<h3>${title}</h3>${opts}<p id="hint" role="status"></p>`}</div></div>`,
    backBtn('field','返回补访')+(s.solved && ready()?proceed:button('notes',svg('notebook')+'翻开线索本','back')),'proof');
}
function sortDesk(){
  const rows=unreadDesk().map(id=>`<article><h3>${leads[id].title}</h3><p>${leads[id].desk[1]}</p></article>`).join('');
  modal('馆内来稿',`<div class="desk-copy" tabindex="0">${rows}</div>
    <div class="tools">${backBtn('close','再想想')}${nextBtn('file-desk','收好来稿，去排版')}</div>`,'desk-inbox');
}
// 开场读报人的名牌稍后才出现。转屏时也按两人的位置取景，不移动名牌。
function focusAlley(){
  const world=game.querySelector('.step-0 .world');
  if(!world)return;
  const view=world.querySelector('.view');
  const middle=(pinLocations.street[READER][0]+pinLocations.street[MENTOR][0])/200;
  world.scrollLeft=view.offsetLeft+view.offsetWidth*middle-world.clientWidth/2;
}
window.addEventListener('resize',focusAlley);
function draw(){
  soundtrack.sync();
  if(s.step===7 && !s.legacyPrinted)prepareLetter();
  save();
  clearTimeout(filmTimer);
  filmStarted=0;
  if(s.step===9 && s.arc){renderArc();return}
  if(inNewsfloor()){
    game.className=game.querySelector('.newsfloor')?'cutscene':'cutscene caption-enter';
    game.innerHTML=newsfloor();focusNewsfloor();return;
  }
  if(s.scene||watchingFilm()){
    game.className=s.scene==='arrival' && !game.querySelector('.arrival')?'cutscene caption-enter':'cutscene';
    game.innerHTML=watchingFilm()?film():s.scene==='arrival'?arrival():sceneSpread();
    if(watchingFilm())playFilm();
    return;
  }
  const titles=['魏染胡同',s.day===2?'次日派稿':'今日派稿',fieldPlace(mainId()),'回馆核稿','编辑室','版面编排','当日成报',s.legacyPrinted?'值班补记':'付印前夕','街巷回音','京报馆'];
  const outside=s.step===0||s.step===2;
  const screen=[()=>field(true),dispatch,field,proof,null,layout,printedPage,pressure,tomorrow,finish][s.step];
  const title=titles[s.step], sceneKey=`${s.day}-${s.step}-${title}${s.step===2?'-'+mainId():''}`;
  const head=game.querySelector(':scope > header');
  const entering=head?.dataset.scene!==sceneKey;
  const reveal=entering && (s.step===0 || (s.step===2 && s.walk?.spot===-1 && s.walk.beat===0));
  game.className=(outside?'outside':'desk')+' step-'+s.step+(reveal?' alley-arriving':'');
  const content=screen();
  game.classList.toggle("exploring",s.step===2 && !s.walk);
  if(entering){
    game.innerHTML=header(title,outside,sceneKey)+content;
  }else{
    // 选择消息、更新线索数或收到异步来信时保留标题节点，让入场动画自然播完。
    head.querySelector('nav').innerHTML=gameTools();
    while(head.nextSibling)head.nextSibling.remove();
    head.insertAdjacentHTML('afterend',content);
  }
  if(s.step===0)focusAlley();
  else if(outside && $('.world').scrollWidth>innerWidth) {
    const w=$('.world'), first=$('.spot');
    const last=w.querySelector('[data-do="point:'+s.active+'"]');
    const focus=s.walk ? $('.view').offsetWidth * Number($('.view').dataset.focus)/100 : (last || first).offsetLeft;
    w.scrollLeft=focus-w.clientWidth*.5;
  }
  if(s.step===7 && !s.legacyPrinted && !s.feedback)fetchLetter();
  if(s.step===8 && s.followKind>=0 && !s.follow) fetchFollow();
}

function menu(){
  const modes=selectable?`<div class="mode-list">${Object.entries(modeOptions).map(([value,label])=>button('ai-mode:'+value,label,'',`aria-pressed="${mode===value}"`)).join('')}</div>`:'';
  const control=selectable||ai?`<div class="ai-menu"><p>剧情模式</p>${modes}
    <small>${ai?'AI 实时生成部分对话和来信。':'对话和来信采用预设内容。'}你的选择会影响剧情走向。</small></div>`:'';
  const chapter=s.day===2 || s.nightIntro || s.step>=6?'第二章':s.step>0?'第一章':'序章';
  modal('京报 1926',`<p class="chapter">${chapter}　·　第${nums[(s.step===8?2:s.day)-1]}日　·　${stages[s.step]}</p>
    ${dutyStrip()}
    <div class="menu-list">
    ${button('close',svg('caret-right')+'接着玩')}
    ${button('guide',svg('question')+'玩法说明')}
    ${button('music',svg('speaker-high')+'配乐')}
    ${button('font',svg('files')+(document.documentElement.classList.contains('easy')?'恢复原字体':'切换清晰字体'))}
    ${button('replay-film',svg('arrow-clockwise')+'重看序章')}
    ${button('floor-replay',svg('newspaper')+'重看编辑部对话')}
    ${s.step===2&&!s.walk?button('walk-replay',svg('chats')+'重看走访开场'):''}
    ${s.day===1 && s.step===0?button('meet',svg('chats')+'重看报到对话'):''}
    ${s.step>=2 && s.step<=5?button('reassign',svg('files')+'重新派稿'):''}
    ${document.fullscreenEnabled?button('fullscreen',svg(document.fullscreenElement?'arrows-in':'arrows-out')+(document.fullscreenElement?'退出全屏':'全屏显示')):''}
    ${button('restart',svg('arrow-clockwise')+'重新开始')}</div>
    ${control}
    <p class="muted">${scenePreview?'临时试玩，不写入存档':localSave?'本机自动存档':'当前浏览器无法存档'}${ai?'':' · 本地剧情'}</p>`,'small');
}
function confirmation(title,line,action,accept){
  modal(title,`<p>${line}</p><div class="tools">${button('close','取消','back')}${nextBtn(action,accept)}</div>`,'small');
}
function askForm(placeholder,action){
  return `<form data-action="${action}"><input name="question" autocomplete="off" maxlength="100" required placeholder="${placeholder}" aria-label="${placeholder}"><button type="submit" aria-label="提交追问">${svg('paper-plane-tilt')}</button></form>`;
}
async function fetchFollow(){
  const reply=await narration('followup',{日期:dayNames[2]+'清晨',昨日:context(),形式:followTypes()[s.followKind],续访题目:secondLeads[newTipId()].title,已知线索:secondLeads[newTipId()].bridge});
  if(!reply || s.step!==8 || s.follow)return;
  s.follow=reply.text||localFollow();s.followSource=reply.source;draw();
  if(!dialog.open)showIncoming(-1);
  if(reply.error)toast('已改用预设线索，可以继续追查。');
}
function act(value){
  soundtrack.start();
  if(value==='music'){soundtrack.panel();return}
  const [action,param]=value.split(':'), n=Number(param);
  play(['publish','answer','respond'].includes(action));
  if(action.startsWith('arc-')){arcAct(action.slice(4),param);return}
  if(action.startsWith('floor-')){floorAction(action,n);return}
  if(action.startsWith('walk-')){walkAction(action,n);return}
  if(action.startsWith('clue-')){clueAction(action,n);return}
  if(mailAction(action,n) || editionAction(action,n))return;
  tutorAction(action);
  switch(action){
    case 'open-game':case 'quick-start':
      if(!atCover)return;
      atCover=false;
      if(action==='quick-start')startArrival();else draw();
      return;
    case 'replay-film':closeModal();replayFrame=0;draw();return;
    case 'film-frame':selectFrame(n);return;
    case 'pause-film':
      filmPaused=!filmPaused;playFilm();
      $('.film-toggle').textContent=filmPaused?'自动播放':'暂停';return;
    case 'film-next':advanceFilm();return;
    case 'skip-film':advanceFilm(true);return;
    case 'meet':startArrival();return;
    case 'give-letter':case 'arrival-next':
      if(s.scene!=='arrival'||s.arrivalBeat>=arrivalLines.length-1)return;
      s.arrivalBeat++;break;
    case 'arrival-back':
      if(s.scene!=='arrival'||s.arrivalBeat===0)return;
      s.arrivalBeat--;break;
    case 'first-mark':finishArrival(n===0?'。':'？');return;
    case 'skip-arrival':finishArrival();return;
    case 'proof-replay':
      if(s.step!==3 || s.scene || s.solved)return;
      s.scene='proof';s.proofBeat=0;setStep(3);return;
    case 'proof-next':case 'proof-back':
      if(s.scene!=='proof')return;
      s.proofBeat=action==='proof-next'?1:0;
      if(s.proofBeat)floorSound('paper');
      break;
    case 'open-page':
      if(s.scene==='office'){
        s.scene='newsfloor';s.beat=0;s.floorReply=-1;floorSound('phone');
      }else s.scene='';
      setStep(s.step);return;
    case 'tutor-next':case 'tutor-skip':break;
    case 'tip':modal('次晨来稿',`<p>${esc(s.tip)}</p><div class="tools">${button('yesterday-notes','昨日手记','back')}${nextBtn('close','继续派稿')}</div>`,'small');return;
    case 'new-day':
      if(!s.followSaved)return showIncoming(-1);
      startSecondDay();return;
    case 'yesterday-notes':yesterdayNotes();return;
    case 'yesterday-read':readIssue(s.yesterday||s,()=>editionPreview('昨日成报'));return;
    case 'close':closeModal();return;
    case 'notes':showNotes();return;
    case 'note':showNotes(n,dialog.classList.contains('ledger-past'));return;
    case 'ledger-zoom':ledgerZoom();return;
    case 'menu':menu();return;
    case 'ai-mode':
      if(!selectable || !Object.hasOwn(modeOptions,param))return;
      mode=param;ai=mode!=='local';
      try{localStorage.setItem('jingbao.mode',mode)}catch{}
      if(!ai && requests.has('scene'))act(s.step===7?'use-letter':'local');
      menu();return;
    case 'fullscreen':
      closeModal();
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('浏览器暂不支持切换全屏'));
      return;
    case 'font':toggleEasy();menu();return;
    case 'guide':
      modal('办报须知',`<div class="guide"><p>你是《京报》新来的实习记者。前两天，你要赶在天黑前印出两期晚报。第三天，一位父亲带着寻人启事找上门来。</p>
        
        ${ai?'<p>AI 会根据你的提问和见报的内容，实时生成部分采访答复、读者来信、次晨线索和后日谈。请勿在提问中填写个人信息。</p>':''}
        <ol><li>从六条消息中选一至三条亲访，其余可交给同事馆核。暂缓的稿件当天不上版。</li><li>在街景里，点人搭话，点物件细看。先找谁、先看哪样都由你定。每处记下三条线索，就能动身。临走想再问一句，点原来那个人就行。</li><li>回馆逐篇核稿，把同事送来的馆核稿也记入线索本。挑三篇不同的稿子放入头条、短讯和边栏。排错可撤销。销量只算进阶目标。</li><li>付印前读来信、看学生留言和编辑批注，接起电话选择答复。答应不登集会稿，就得换稿或改口。开机前都能改版。</li><li>次晨选一条线索继续追查。第二期出街后，合计两日销量、走访和各方支持，看看两期晚报的反响。第三天起，在城南走访图上点选去处，循着一只书包找人。每次选谁作证、哪句话登报，都可能让另一条路关上。用「行迹」重走旧路，收集八种结局。</li></ol><small>正文末尾有红色小三角时，轻点整块对白或按空格、回车就能继续。出现选项时，请自己选一句。点击线索本随时查阅。快捷键 N 打开线索本，Esc 打开菜单或关闭弹窗。窄屏可以左右拖动场景。</small><p class="muted">本作是以历史为背景的虚构演绎，人物对白、稿件及销量均为游戏内容。</p></div>`);
      return;
    case 'sound':
      sound=!sound;save();soundtrack.sync();
      $('[data-do="sound"]').outerHTML=iconBtn('sound',sound?'speaker-high':'speaker-slash',sound?'静音':'开启声音','round');
      if(sound)play();toast(sound?'声音已开启':'游戏已静音');return;
    case 'restart':confirmation('重新开始','两天的进度将清空，从序章重新开始。','reset','重新开始');return;
    case 'reassign':confirmation('重新派稿','保留当前派稿安排，清空今天的走访与版面记录。','back-to-desk','回到派稿');return;
    case 'back-to-desk':s={...fresh(),day:s.day,scene:'',firstMark:s.firstMark,heardReader:s.heardReader,shoeStory:s.shoeStory,tip:s.tip,tipLead:s.tipLead,yesterday:s.yesterday,plan:s.plan,route:visitIds(),focus:mainId(),tutor:-1};setStep(1);return;
    case 'reset':atCover=false;s=fresh();leads=firstLeads;setStep(0);return;
    case 'reader-answer':answerReader(n);break;
    case 'alley-back':case 'alley-next':
      if(s.step!==0||s.scene||!s.alley)return;
      if(action==='alley-back')s.alley.beat=Math.max(0,s.alley.beat-1);
      else advanceAlley();
      break;
    case 'point':
      if(s.step===0){
        if(s.scene||!alleyPeople[n]||(n===READER && !readerAvailable()))return;
        if(!s.alley)s.alley={person:MENTOR,beat:0,intro:true};
        else if(s.alley.person===n && s.alley.beat<alleyLines().length-1)advanceAlley();
        else s.alley={person:n,beat:0};
      }else if(s.step===2 && !s.walk && lead().spots[n]){
        $('#toast').classList.remove('on');
        if(!s.seen.includes(n) && !Object.hasOwn(s.walkReplies,n) && walkLines(lead(),n))s.walk=newWalk(n);
        else return showClue(n);
      }else return;
      break;
    case 'enter':
      if(s.step!==0 || s.scene || s.alley?.person!==MENTOR || s.alley.intro || s.alley.beat!==alleyLines().length-1)return;
      s.scene='office';setStep(1);return;
    case 'focus':if(s.step!==1 || !leads[n])return;s.focus=n;break;
    case 'plan':{
      if(s.step!==1 || !dispatchNames[n])return;
      const route=visitIds();
      if(n===2 && !route.includes(s.focus) && route.length>=3){
        toast('今天已排满三条。先把一条外采改为馆核或暂缓吧。');return;
      }
      s.plan[s.focus]=n;
      s.route=route.filter(id=>s.plan[id]===2);
      if(n===2 && !s.route.includes(s.focus))s.route.push(s.focus);
      break;
    }
    case 'depart':
      if(s.step!==1 || s.scene)return;
      if(!visitIds().length){toast('选一条想去现场问问的消息吧。');return}
      s.route=visitIds();s.currentVisit=s.route[0];
      s.walk=newWalk();
      setStep(2);return;
    case 'leave-drafts':case 'save-drafts':fileDrafts(action==='save-drafts',param);return;
    case 'next-visit':{
      if(s.step!==2 || s.walk || !ready() || checkDrafts(action))return;
      const id=nextField();
      if(id===undefined)return;
      selectVisit(id);
      s.walk=newWalk();setStep(2);return;
    }
    case 'interview':if(!s.walk && s.seen.includes(s.active))ask();return;
    case 'ask-default':interview(undefined,false,n);return;
    case 'ask-local':cancelRequest('dialog');interview(undefined,true,n);return;
    case 'ask-cancel':cancelRequest('dialog');ask();return;
    case 'review-copy':
      if(s.step!==5 || !visitState(n)?.solved)return;
      selectVisit(n);setStep(3);return;
    case 'quiz':{
      // 付印前可以从版面返回复核，保留已放好的稿件。
      if(s.step===5){
        const ids=visitIds();
        if(ids.length===1){setStep(3);return}
        const options=ids.map(id=>button('review-copy:'+id,svg('notebook')+leads[id].title)).join('');
        modal('想再核哪一篇？','<div class="menu-list">'+options+'</div>','small');return;
      }
      if(![2,3].includes(s.step) || s.scene || s.walk || nextField()!==undefined)return;
      if(s.step===3 && !s.solved)return;
      if(s.step===2 && checkDrafts(action))return;
      const next=nextProof();
      if(next!==undefined)selectVisit(next);
      if(!s.proofIntro && !s.solved){s.proofIntro=true;s.proofBeat=0;s.scene='proof'}
      setStep(3);return;
    }
    case 'field':
      if(s.step!==3 || s.scene)return;
      s.active=-1;setStep(2);return;
    case 'answer':
      if(s.step!==3 || s.scene || s.solved || ![0,1,2].includes(n))return;
      if(n===lead().puzzle[4]){s.solved=true;draw()}
      else {$('#hint').textContent=proofHints[s.day-1][mainId()][n]||lead().puzzle[5];$('[data-do="answer:'+n+'"]').classList.add('wrong')}
      return;
    case 'sort-desk':case 'file-desk':case 'layout':
      if(s.step!==3 || s.scene || nextField()!==undefined || nextProof()!==undefined)return;
      if(action==='sort-desk' && unreadDesk().length)return sortDesk();
      if(action==='file-desk' && dialog.open && dialog.classList.contains('desk-inbox')){
        s.deskNotes.push(...unreadDesk());floorSound('paper');setStep(5);return;
      }
      if(action==='layout' && !unreadDesk().length)setStep(5);
      return;
    case 'press-replay':if(s.step===6)startPressRun();return;
    case 'after-press':if(s.step===6)setStep(s.day===1?8:9);return;
    case 'choose-again':
      if(s.step!==8||s.followSaved)return;
      cancelRequest('scene');s.followKind=-1;s.follow='';s.followSource='';break;
    case 'follow':
      if(s.step!==8 || s.followKind>=0 || !followTypes()[n])return;
      s.followKind=n;
      floorSound(!s.revisiting && n===2?'phone':'paper');
      break;
    case 'local':
      cancelRequest('scene');s.follow=localFollow();s.followSource='本地剧情';
      draw();showIncoming(-1);return;
    case 'epilogue':cancelRequest('dialog');afterword();return;
    case 'echo':echo(n);return;
    case 'echo-local':cancelRequest('dialog');echo(n,undefined,true);return;
    default:return;
  }
  const row=$('.articles'), y=row?.scrollTop,x=$('.world')?.scrollLeft;
  draw();
  if($('.articles')&&row) $('.articles').scrollTop=y;
  if($('.world') && x!=null && action!=='point' && !(action==='alley-next' && s.alley.intro)) $('.world').scrollLeft=x;
}
document.addEventListener('click',evt=>{
  const el=evt.target.closest('[data-do]')||evt.target.closest('.speech')?.querySelector('.line-next');
  if(el && !el.disabled)act(el.dataset.do);
  else if(evt.target===dialog){
    const b=dialog.getBoundingClientRect();
    if(evt.clientX<b.left||evt.clientX>b.right||evt.clientY<b.top||evt.clientY>b.bottom)closeModal();
  }
});
document.addEventListener('submit',evt=>{
  evt.preventDefault();
  const q=evt.target.elements.question.value.trim();
  if(!q)return;
  if(evt.target.dataset.action==='ask-custom')interview(q);
  else echo(0,q);
});
document.addEventListener('keydown',evt=>{
  if($('.press-run[open]') || (dialog.open && dialog.classList.contains('music-dialog')))return;
  if(arcKey(evt))return;
  if(ledgerKey(evt))return;
  if(!evt.isComposing && !evt.ctrlKey && !evt.altKey && !evt.metaKey && [' ','Enter'].includes(evt.key)
    && !evt.target.closest('input,textarea,button,a,[contenteditable]')){
    const cue=(dialog.open?dialog:game).querySelector('.line-next');
    if(cue && !cue.closest('[inert]')){
      evt.preventDefault();
      if(!evt.repeat)cue.click();
      return;
    }
  }
  if(dialog.open && dialog.classList.contains('clue-dialog') && !evt.ctrlKey && !evt.altKey && !evt.metaKey){
    const key=evt.key==='ArrowRight'?'clue-think':evt.key==='ArrowLeft'?'clue-reread':'';
    if(key){
      const control=dialog.querySelector('[data-do="'+key+'"]');
      evt.preventDefault();
      if(!evt.repeat && control?.getClientRects().length)control.click();
      return;
    }
  }
  if(atCover){
    if(dialog.open)return;
    if(evt.key==='Enter' && !evt.repeat && !evt.target.closest('button')){evt.preventDefault();act('open-game')}
    return;
  }
  if(inNewsfloor()){
    if(evt.repeat||evt.ctrlKey||evt.altKey||evt.metaKey)return;
    const wide=!$('.floor-wide').hidden;
    let action;
    if(evt.key==='Escape')action=wide?'floor-view':'floor-skip';
    else if(!wide&&evt.key==='ArrowLeft'&&floorState().beat>0)action='floor-back';
    else if(!wide&&evt.key==='ArrowRight'&&floorState().beat!==3)action='floor-next';
    else if(!wide&&floorState().beat===3&&['1','2'].includes(evt.key))action='floor-reply:'+(Number(evt.key)-1);
    if(action){evt.preventDefault();act(action)}
    return;
  }
  if(s.scene==='proof' && !dialog.open && !evt.ctrlKey && !evt.metaKey && !evt.altKey){
    const action={ArrowLeft:s.proofBeat?'proof-back':'',ArrowRight:s.proofBeat?'open-page':'proof-next',Escape:'open-page'}[evt.key];
    if(action){evt.preventDefault();if(!evt.repeat)act(action)}
    return;
  }
  if(s.step===0 && !watchingFilm() && !dialog.open && !evt.ctrlKey && !evt.metaKey && !evt.altKey){
    const action=s.scene==='arrival'?
      {ArrowLeft:'arrival-back',ArrowRight:s.arrivalBeat?'arrival-next':'give-letter',1:'first-mark:0',2:'first-mark:1'}[evt.key]:
      {ArrowLeft:'alley-back',1:'reader-answer:0',2:'reader-answer:1',ArrowRight:game.querySelector('[data-do="reader-answer:0"]')?'':game.querySelector('.speech-actions [data-do]:last-child')?.dataset.do||(!s.alley?'point:'+MENTOR:'')}[evt.key];
    if(action && game.querySelector('[data-do="'+action+'"]')){
      evt.preventDefault();if(!evt.repeat)act(action);
      return;
    }
  }
  if(s.scene||watchingFilm()){
    if(evt.key==='ArrowRight'&&!evt.repeat&&!evt.altKey&&!evt.metaKey&&!evt.ctrlKey){
      if(watchingFilm()){evt.preventDefault();advanceFilm();return}
      if(['office','night'].includes(s.scene)){evt.preventDefault();act('open-page');return}
    }
    if(watchingFilm() && evt.key==='Escape'){evt.preventDefault();advanceFilm(true)}
    else if(s.scene==='arrival' && evt.key==='Escape' && !evt.repeat){evt.preventDefault();finishArrival()}
    return;
  }
  if(s.walk && !dialog.open && !evt.ctrlKey && !evt.metaKey && !evt.altKey){
    const action={ArrowLeft:'walk-back',ArrowRight:'walk-next',1:'walk-answer:0',2:'walk-answer:1'}[evt.key];
    if(action){
      evt.preventDefault();
      if(!evt.repeat && (action==='walk-back' || game.querySelector('[data-do="'+action+'"]')))act(action);
      return;
    }
  }
  if(evt.key==='Escape'){
    evt.preventDefault();
    if(dialog.open)closeModal();else menu();
  }else if(!evt.ctrlKey&&!evt.metaKey&&!evt.altKey&&evt.key.toLowerCase()==='n'&&!dialog.open) showNotes();
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
if(location.search.includes('classic')||scenePreview)startGame();


