'use strict';

// 取景框使用现场原图的像素坐标。人物与物件由名称索引，两天的稿题可以不同。
const fieldCrops = {
  送货箱:   ['shop', 578, 562, 151],
  木箱夹单: ['shop', 563, 592, 191],
  门边木箱: ['shop', 545, 565, 223],
  缺角茶凳: ['notice', 1398, 747, 190],
  街头告示: ['notice', 127, 243, 407],
  告示墙边: ['notice', 202, 521, 390],
  读报人:   ['street', 44, 494, 211],
  京报馆:   ['street', 286, 91, 260],
  带教记者: ['roles', 229, 146, 289],
  实习记者: ['reporter', 1510, 233, 370],
  报馆校样: ['A08', 260, 651, 308],
  来信:     ['A09', 1060, 160, 319]
};

// 在相应物件上叠印纸条、朱批和凳脚印，避免在小图中混淆同一地点的材料。
const fieldMarks = {
  木箱夹单: `<g transform="rotate(-12 54 51)">
    <path d="M29 9 83 11 83 81 71 90 28 88Z" fill="#291506" opacity=".38"/>
    <path d="M24 6 81 8 80 77 67 87 26 85Z" fill="var(--slip,#f2e0ba)" stroke="#6c472e"/>
    <path d="m67 87 1-12 12 2" fill="#bb9065" stroke="#896a48"/>
    <path d="M72 14v46m-7-46v34m-7-33v43m-7-43v31m-7-31v45m-7-45v25" stroke="#3e2b20" stroke-width="2.8" stroke-dasharray="4 1.5 1 1 2 1"/>
    <path d="M32 61h14v14H32zm4 3v8m4-8v8m3-8v8m-10-3h12" stroke="#a12e1b" stroke-width="1.8"/>
  </g>`,
  报馆校样: `<path d="M59 16Q55 52 61 81l5-1" stroke="#a42d18" stroke-width="2.6"/>
    <text x="8" y="90" font-size="19" font-family="KaiTi,serif" fill="#961d10" transform="rotate(-5 8 90)">缓登</text>`,
  告示墙边: `<path d="m41 93 6-2 5 2-6 3zm33-13 6-1 4 2-6 2zm-21 5 6-1 5 1-7 3zm11 6 6-2 4 2-6 3Z" fill="#503627" stroke="#e4bf94" stroke-width=".8"/>`
};

const returnVisitMarks={
  门边木箱:`<path d="M21 44 39 62" stroke="#f4ecd9" stroke-width="1.7"/>
    <path d="m64 58 13-2 -2 18-13 2z" fill="#e3c89a" stroke="#423222"/>
    <path d="m70 58 2-9m-5 14 7-1m-8 5 6-1m-6 5 6-1" stroke="#674128"/>`,
  街头告示:`<g transform="rotate(-6 56 76)">
    <path d="M14 55H61V93H14Z" fill="#ebdbb9" stroke="#51301c"/>
    <path d="M21 63V81m8-18v23m8-23v19m8-19v23m8-23v18" stroke="#44392a" stroke-width="3" stroke-dasharray="4 1 2 1 3 2"/>
  </g>`,
  报馆校样:`<path d="M65 30Q45 16 43 35T61 50T65 30" stroke="#aa3020" stroke-width="2"/>`
};

function fieldPortrait(name,overlay=''){
  if(!overlay && name!=='实习记者' && Object.hasOwn(castCells,name))return speakingPortrait(name);
  const revisit=s.day===2;
  const crop=fieldCrops[name];
  if(!crop)return '';
  const [file,x,y,size]=crop, path='assets/'+file+'.png';
  const [w,h]=['street','notice','shop'].includes(file)?[1672,941]:[2047,1152];
  const style=`background-image:url(${window.offlineArt?.[path]||path});background-size:${w/size*100}% ${h/size*100}%;background-position:${x/(w-size)*100}% ${y/(h-size)*100}%`;
  const detail=(revisit && returnVisitMarks[name])||fieldMarks[name];
  const marks=detail?`<svg viewBox="0 0 100 100" fill="none" style="--slip:${revisit?'#dc8367':'#f2e0ba'}">${detail}</svg>`:'';
  const square=isObject(name)||name==='来信'||name==='京报馆';
  return `<span class="evidence-thumb ${square?'specimen':'portrait'}${overlay?' speaking-thumb':''}" style="${style}" aria-hidden="true">${marks}${overlay}</span>`;
}
function evidenceThumb(leadId,index){
  return fieldPortrait(leads[leadId].spots[index][0]);
}

// 目录按现场编号排序，不能把收集顺序或热点编号直接当页码。
const fieldNoteIndex = index => ledgerSpotIndex(index);
// 交谈进度与线索分开保存。看完或跳过对话后仍需玩家决定是否落笔。
function newWalk(spot=-1,replay=false){
  return {spot,beat:0,reply:-1,replay};
}
function walkLines(item,spot){
  return spot===-1 ? item.walk.arrival : item.walk.talks[spot];
}

// 每日依派稿编号排列。小王会引用已记下的材料，原始证词和物证仍须当面查验。
// 内层依次为这次谈话的人、先前记下的线索，两者都用本案 spots 的下标。
const linkedQuestions=[
  {0:{1:'有人捡到本蓝皮簿子。您先说说，几时发觉少了账本的？'},
   1:{0:'掌柜说遭了贼。您说不能这么登，是今早瞧见什么了？'}},
  {0:{1:'送稿的街坊认出了写着初八的这一张。劳您指一下，该登哪张？'},
   1:{0:'掌柜说送过两回稿子。劳您瞧瞧，您踩进泥坑那天，手里拿的哪一张？'}},
  {0:{1:'有位街坊说，他经过时门槛旁搁着木箱。孩子摔着那会儿，门口是什么光景？'},
   1:{0:'掌柜说那会儿门口收拾得干净。咱们就说您经过的那一刻，门槛边上什么样？'}},
  {1:{0:'十八日上午，我照告示抄下来了。可街上传的“上千人报名”，你们收到了这么多名字吗？',
      2:'茶摊师傅说，有人念完告示，随口就估了一千。你们这儿，真有这么多人报了名？'},
   2:{0:'我抄了墙上的告示，日子写得清楚。“一千”这个数，您听街坊是怎么说起来的？',
      1:'那学生还在等回信呢。师傅，您听谁先说的“一千”？'}},
  {0:{1:'写信的同学只听见您扯着嗓子喊。我想听您说说，当时您正忙什么呢？'},
   1:{0:'大叔说他挪了凳子，给抱孩子的人让道。你赶到街口时，亲眼看见、亲耳听见的有哪些？'}},
  {0:{1:'我这张校样上有两段话。劳您翻到巷口那件事，报上登了哪几句？',
      2:'老先生说，当年记下的话足有一页。您帮我翻翻，那天的报纸上登了多少？'},
   2:{0:'老周说报上只登了店家的话。当年记者来问您，手记上可曾动过笔？',
      1:'我带来的校样上还有第二段。那天老周停下来的时候，您等着听哪几句？'}},
  {0:{1:'街坊记得那簿子原先还包着呢。到了茶摊，您是怎么认出自家账本的？'},
   1:{0:'掌柜提起一笔白布账。您也在场，劳您想想，包袱解开前谁先开了口？'}},
  {0:{1:'那位送帖的先生从南街跑到了桥东。明儿个看揭匾，究竟该往哪儿去？'},
   1:{0:'掌柜说南街收帖。您亲自跑了一趟，在哪儿交的帖子，又在哪儿瞧见开张的字样？'}},
  {0:{1:'街坊经过时，车上还有货，门口已落了两只箱子。您单子上记的，是哪一趟的时辰？'},
   1:{0:'掌柜说末一箱进了铺才记时辰。您那会儿从车边上绕，货卸到哪儿了？'}},
  {1:{0:'我顺着墙上的单子抄下了五个校名。咱们把信一封封摊开，听听他们各自怎么说？',
      2:'师傅还记得他们趴在桌上抄告示。那几封回信里，有人专为这事来信吗？'},
   2:{1:'收信的同学说，有人想多抄几张告示。刚才那两位借您的桌子，是来做什么的？'}},
  {0:{1:'学生说，大嫂只肯在过路那句底下签名。我站她站的地方，您再比划一下，凳子是怎么挪的？'},
   1:{0:'大叔给我比划了大嫂走的那几步。你念到哪儿，大嫂才肯接笔？'}},
  {0:{1:'校样和手记差一个字。咱们先把它俩搁一旁，您照着报纸，把关门那一句再念给我听听？',
      2:'老先生还记得推门那一声响。您念念，报上是怎么写关门的时辰的？'},
   2:{1:'咱们先不看纸。您走到门前，碰着什么了，才知道没走错？',
      0:'我把旁人念的先搁下。那晚这么黑，您怎么认出这道门来的？'}}
];

// 初见聊得投机，或曾经把对方的话听完，都能成为日后再开口的理由。
function walkChoices(frame,reply){
  return typeof frame[2]==='function'?frame[2](reply):frame[2];
}
function warmExchange(talk,record,i){
  const first=record.walkReplies?.[i], second=record.walkReplies?.more?.[i];
  return talk.extra&&second!=null?talk.extra[first]?.[4]===second:first===talk.warm;
}
function spokeFreely(issue,id,i){
  const record=visitState(id,issue);
  const talk=(issue.day===1?firstLeads:secondLeads)[id].walk.talks[i];
  if(!record?.seen.includes(i)||!talk)return false;
  return warmExchange(talk,record,i)||dialogueTurns(record.questions?.[i]).some(t=>t.reconciled);
}
function knowsWitness(person,issue=s){
  return visitIds(issue).some(id=>(issue.day===1?firstLeads:secondLeads)[id].spots.some(
    ([name],i)=>name===person&&spokeFreely(issue,id,i)));
}
const secondThought={
 掌柜:['您先忙。有什么我能搭把手的？','帮我把柜上那沓单子压住，风一来，又要满街追了。'],
 街坊:['我问岔了。您刚才说到哪儿了？','我也让你问糊涂了。你挑一件问吧。'],
 学生代表:['本子合上了。刚才是我问得太急。','那劳你替我抱会儿这摞纸。打早起到这会儿，头一回腾出两只手来。'],
 卖茶人:['我自个儿来。您也喝一碗吧？','那你替我看一眼火。我坐下歇歇腿。'],
 写信学生:['这张纸还给你。我等你看完。','我再看一遍。……您往这边坐，别叫风把纸吹走了。'],
 读报人:['那行我自己念一遍，您听听。','慢着。你手往下一点儿。对，就从这儿。'],
 老街坊:['不着急，我陪您坐会儿。','那你往这边挪挪。这边有太阳。']
};
function nearbyNotes(spot){
  const current=mainId(), person=lead().spots[spot][0];
  const same=s.seen.filter(i=>i!==spot).reverse().map(i=>({id:current,i}));
  const other=visitIds().filter(id=>id!==current && leads[id].scene===lead().scene)
    .flatMap(id=>(visitState(id)?.seen||[]).map(i=>({id,i}))).reverse();
  const familiar=other.find(({id,i})=>leads[id].spots[i][0]===person);
  return {same,familiar,nearby:other[0]};
}
function walkBridges(spot){
  const {same,familiar}=nearbyNotes(spot);
  const series=(s.day-1)*6+mainId(), lines=walkLines(lead(),spot);
  const prompts=linkedQuestions[series][spot];
  const prior=same.find(({i})=>prompts[i]);
  const changes={};
  // 再碰见时接上次的话。只改第一句，保留下一句里能追问的由头。
  const again=[
    {0:'您先别弯腰，我替您捡。您找的单子在脚底下呢。',1:'先生，刚才您叫我别走，是为这张启事？'},
    {0:'还有一声恭喜，刚才在门口替您收的。',1:'嗐，我这手记还得替您记礼簿？我在《京报》可没学过这个。'},
    {0:'我再替您搭把手。方才您想叫谁来搬布？',1:'您先等等。鞋底还拖着根麻绳呢。'},
    {2:'刚才那碗我还没喝。是这一碗么？'},
    {0:'给墙根那同学留了一碗，这儿怎么还有一碗凉的？'},
    {},{0:'这回柜上的账可算能接着记了吧？',1:'您方才躲着掌柜，是怕他拉您进屋？'},
    {0:'对了，明儿揭匾，您还守这边么？',1:'刚才您拉我一把，我还没来得及道谢呢。这梯子可真长。'},
    {0:'单子搁我这儿吧，您先接货。',1:'哎，快躲躲，后头又来了一辆！'},
    {2:'师傅，您把凳子挪了，怎么碗也排到一头去了？'},
    {0:'您再领我走一趟。我怎么照着图走，还撞上炉子了？'},{}
  ];
  if(familiar&&again[series][spot])changes[0]=again[series][spot];
  if(prior)changes[lines.length-1]=prompts[prior.i];
  return changes;
}
function walkAction(action,n){
  if(s.step!==2 || s.scene)return;
  if(action==='walk-replay' && !s.walk){
    closeModal();
    s.walk=newWalk(-1,true);
    draw();return;
  }
  const stage=s.walk;
  if(!stage)return;
  const lines=walkLines(lead(),stage.spot);
  const choices=walkChoices(lines[stage.beat],stage.reply);
  switch(action){
    case 'walk-back':
      if(stage.beat===0)return;
      stage.beat--;
      if(typeof lines[stage.beat][2]==='function')delete stage.more;
      else if(Array.isArray(lines[stage.beat][2]))stage.reply=-1;
      break;
    case 'walk-answer':
      if(!Array.isArray(choices) || !choices[n])return;
      if(typeof lines[stage.beat][2]==='function')stage.more=n;
      else stage.reply=n;
      stage.beat++;
      break;
    case 'walk-next':
    case 'walk-skip':
      if(action==='walk-skip' && stage.spot!==-1)return;
      if(action==='walk-next'){
        if(Array.isArray(choices))return;
        if(++stage.beat<lines.length)break;
      }
      if(!stage.replay){
        s.walkReplies[stage.spot]=stage.reply;
        if(stage.more!=null)(s.walkReplies.more??={})[stage.spot]=stage.more;
        // 留住对话发生时的问法，后来补收的证词不改写此前的手记。
        if(stage.spot>=0)(s.walkReplies.bridges??={})[stage.spot]=walkBridges(stage.spot);
      }
      s.walk=null;
      if(stage.spot!==-1){
        draw();
        showClue(stage.spot);
        return;
      }
      break;
    default:return;
  }
  draw();
}
function walkLine(frame,spot,reply){
  const [role,text]=frame;
  const speaker=role==='对方'?lead().spots[spot][0]:
    role==='心声'||(role==='我' && spot===-1)?'王同学 · 心声':role==='我'?'王同学':role;
  const changes=spot>=0 ? (s.walk?.spot===spot?walkBridges(spot):s.walkReplies?.bridges?.[spot]) : null;
  const linked=changes?.[walkLines(lead(),spot).indexOf(frame)];
  const more=s.walk?.spot===spot?s.walk.more:s.walkReplies?.more?.[spot];
  return [speaker,linked??(typeof text==='function'?text(s,reply,more):text)];
}
function walkScene(scene,coords){
  const {spot,beat,reply,replay}=s.walk;
  const lines=walkLines(lead(),spot), frame=lines[beat], action=walkChoices(frame,reply);
  const [speaker,line]=walkLine(frame,spot,reply);
  const portrait=speaker.startsWith('王同学')?'实习记者':speaker;
  const feeling=portrait!=='实习记者'?reaction(line):null;
  const latest=lines.slice(0,beat+1).findLast(row=>row[0]==='对方');
  const mood=latest?guessMood(walkLine(latest,spot,reply)[1]):'认真';
  const focus=spot>=0?spot:lead().spots.findIndex(([name])=>name===speaker);
  const center=coords[focus]?.[0] ?? (mainId()===4?77:({shop:38,notice:37,street:23})[scene]);
  const next=Array.isArray(action)?
    `<div class="walk-choices" role="group" aria-label="你怎么回应">${action.map((text,i)=>
      button('walk-answer:'+i,esc(text)+svg('caret-right'))).join('')}</div>`:
    replay && beat===lines.length-1?nextBtn('walk-next','回到现场'):lineNext('walk-next',action||'下一句');
  const controls=spot===-1 || beat>0?`<div class="walk-controls">
    ${beat>0?backBtn('walk-back','上一句'):''}
    ${spot===-1?button('walk-skip',(replay?'结束回看':'跳过开场')+svg('caret-double-right'),'back'):''}
  </div>`:'';
  return `<div class="world" role="group" aria-label="走访场景"><div class="view ${scene}" data-focus="${center}"></div></div>
    ${spot>=0?walkCloseup(lead().spots[spot][0],beat,mood):''}
    <div class="field-bar">
      <section class="speech field-speech walk-speech" aria-label="${lead().title} · ${spot<0?'初到现场':lead().spots[spot][0]}">
        ${speakingPortrait(portrait,feeling)}<div class="speaker">${speaker}</div>
        <p aria-live="polite">${esc(line)}${feeling?expressionMark(feeling):''}</p><div class="speech-actions">${next}</div>
        ${controls}
      </section>
    </div>`;
}
function field(opening=false){
  const id=mainId(), scene=opening?'street':lead().scene;
  const positions=pinLocations[scene];
  // 两条街口走访共用底图。人物名牌跟随画中人，物证位置随日期变化。
  const coords=!opening && id===4?[positions[2],positions[1],s.day===2?[86,68]:[25,59]]:positions;
  if(!opening && s.walk)return walkScene(scene,coords);
  const labels=opening?coords.map((_,i)=>alleyPeople[i]):lead().spots.map(spot=>spot[0]);
  const showReader=opening && readerAvailable();
  const guideReader=showReader && s.alley.intro;
  const pins=coords.map(([x,y],i)=>{
    const label=labels[i];
    if(!label || (opening && i===READER && !showReader))return '';
    const seen=!opening && s.seen.includes(i);
    const selected=opening && s.alley?.person===i;
    const symbol=seen?'check':isObject(label)?'magnifying-glass':'chat-circle-dots';
    const target=opening && i===(guideReader || (!s.heardReader && s.alley?.person===READER)?READER:MENTOR);
    const hint=opening && !s.alley?'<span class="alley-hint" id="alley-hint">找老师报到</span>':'';
    const guide=guideReader && i===READER?' meet-reader':'';
    return button('point:'+i,`<i>${svg(symbol)}</i><b>${label}</b>${hint}`,
      'spot '+(label==='缺角茶凳'?'tea-pin ':'')+(seen?'visited ':'')+(selected?'current ':'')+(target?'target':'')+guide,
      `style="--px:${x}%;--py:${y}%"`+(hint?' aria-label="带教记者" aria-describedby="alley-hint"':''));
  }).join('');
  const world=`<div class="world" role="group" aria-label="走访场景"><div class="view ${scene}">${pins}</div></div>`;
  if(opening && !s.alley)return world;
  if(!opening){
    const station=visitIds().length>1?'第'+nums[visitIds().indexOf(id)]+'站 · ':'';
    const destination=ready()?nextField():undefined;
    const leave=!ready()?'':destination!==undefined?nextBtn('next-visit','下一站 · '+leads[destination].title):nextBtn('quiz','回馆核稿');
    return world+`<div class="field-status">
      <span role="status">${station}${lead().title}<b>已记 ${s.seen.length} / ${labels.length}</b></span>
      ${leave||'<small class="pan-tip">'+svg('swap')+' 左右滑动</small>'}
    </div>`;
  }
  const [speaker,words,right,mood]=alleyDialogue();
  const feeling=speaker==='王同学'?null:reaction(words,mood);
  const thumb=speaker==='读报人'?fieldPortrait(speaker,castImage(speaker,feeling.mood)):
    speakingPortrait(feeling?speaker:'实习记者',feeling);
  return `${world}
    <div class="field-bar">
      <section class="speech field-speech">
        ${thumb}<div class="speaker">${speaker}</div>
        <p aria-live="polite">${esc(feeling?spokenLine(speaker,words):words)}${feeling?expressionMark(feeling):''}</p>
        ${right?'<div class="speech-actions">'+right+'</div>':''}
      </section>
    </div>`;
}

// 线索本与昨日手记共用 ledger.js。

// 现场可一直接着问。预设问题逐条用完，手动收录前的对话保留在当前人物名下。
const greetings={
  掌柜:'您问吧。柜上那几笔账，迟一会儿再算。',街坊:'您先别往本子上写，容我想想。',
  学生代表:'你等我把这摞纸压住。好了，你说。',卖茶人:'您往这边坐。那头正冲着炉子，熏眼睛。',
  写信学生:'您想问信里哪句话？',读报人:'报纸就在这儿，您想听哪一段？',
  老街坊:'小伙子，你慢慢问，我慢慢想。'
};
// 受访者和他提到的人分别交代，避免把信件、家话和旁人经历说成自己的事。
const witnessRoles={
  掌柜:'永顺商行的男掌柜。妻子要为分号揭匾，母亲想去看。伙计与摔伤的学徒是两个人。',
  街坊:'戴礼帽的男街坊，途经商行的邻居。不是掌柜、伙计、车夫或脚夫。',
  学生代表:'贴集会告示的男学生，给母亲写过家信。向报馆写信说街口拥堵的是另一位同学。',
  卖茶人:'在街口摆摊的老师傅。抱孩子过路的是一位大嫂，写信的学生和贴告示的学生是两个人。',
  写信学生:'给报馆写信的男学生。大叔是卖茶的师傅。抱孩子过路的是一位大嫂。贴告示的是另一位同学。',
  读报人:'给隔壁老哥念旧报的老周。隔壁老哥是当年受访的老街坊。',
  老街坊:'当年接受采访的老人。隔壁老周给你念过报，当年记笔记的是报馆的记者。'
};
function interviewOptions(i,turns){
  const [, ,question,answer]=lead().spots[i];
  const pairs=[[question,answer],...fieldFollowups[(s.day-1)*6+mainId()][i]];
  const moods=presetMoods[(s.day-1)*6+mainId()][i];
  const [person]=lead().spots[i], [repair,response]=secondThought[person];
  const known=warmExchange(lead().walk.talks[i],s,i) || turns.some(t=>t.reconciled) ||
    knowsWitness(person) || (s.yesterday&&knowsWitness(person,s.yesterday));
  // 两份独立的现场材料也能让人相信你做了功课。保留先前的闲话，重访时不再问一遍。
  const backed=s.seen.filter(j=>j!==i).length>=2;
  // 各人不愿细说的地方不同。写信学生避谈涂改，掌柜避谈自己当时站在哪里。
  const topic=guardedTopic((s.day-1)*6+mainId(),i);
  const options=pairs.map(([q,a],index)=>[q,a,moods[index]]);
  const [privateQuestion]=options.splice(topic,1);
  if(turns.length&&(known||backed))options.unshift(privateQuestion);
  if(!known)options.splice(backed?options.length:1,0,[repair,response,'认真',true]);
  return options.filter(([q])=>!turns.some(t=>t.question===q));
}
// 至多两条已经落笔的摘要。不把他人的自由提问、未收录的答复或其他案的底稿交给受访人。
function interviewNotes(spot){
  const {same,familiar,nearby}=nearbyNotes(spot);
  return [same[0],familiar||same[1]||nearby].filter(Boolean).map(({id,i})=>{
    const [name,,,detail]=leads[id].spots[i];
    const brief=clueLines[s.day][id];
    const recorded=dialogueTurns(visitState(id)?.questions?.[i]).some(t=>t.answer===detail);
    return {稿件:leads[id].title,出处:name,摘记:recorded?brief.detail[i]:brief.spots[i]};
  });
}
// 先交谈再收录时，当前人物不一定是现场最后一次确认的 s.active。
function conversationSpot(){
  const index=dialog.querySelector('.face-dialog .dialog-sheet')?.dataset.index;
  return index===undefined?s.active:Number(index);
}
function ask(state={},i=conversationSpot(),choice=0){
  const [person]=lead().spots[i];
  if(isObject(person))return showClue(i,true);
  const turns=dialogueTurns(s.pendingAnswers[i]||s.questions[i]);
  const options=interviewOptions(i,turns);
  const suggestions=options.slice(0,2).map(([q],index)=>suggestion('ask-default:'+index,q)).join('');
  showConversation({person,spot:i,turns,greeting:greetings[person],suggestions,
    fallback:options.length?button('ask-local:'+choice,'听原答','back'):'',...state});
}
async function interview(custom,local=false,choice=0){
  const i=conversationSpot();
  if(s.step!==2||s.walk||!dialog.open||requests.has('dialog')||
    !(s.seen.includes(i)||Object.hasOwn(s.walkReplies,i)))return;
  const [person,base]=lead().spots[i];
  if(isObject(person))return showClue(i,true);
  const turns=dialogueTurns(s.pendingAnswers[i]||s.questions[i]);
  const preset=interviewOptions(i,turns)[choice];
  const question=custom||preset?.[0];
  if(!question || (custom && (!ai || local)))return;
  let answer=preset?.[1],source=local?'本地剧情':'',mood=preset?.[2];
  const reconciled=!!(!custom&&preset?.[3]);
  if(ai && !local && !reconciled){
    ask({pending:question},i,choice);
    const words=walkLines(lead(),i).filter(([role])=>role==='对方').map(frame=>walkLine(frame,i,s.walkReplies[i])[1]);
    const facts=interviewOptions(i,turns).filter(t=>!t[3]).map(([问,答])=>({问,答}));
    const story=s.day+'-'+mainId(), witness=lead().retells?.[i];
    const reply=await narration('interview',{日期:dayNames[s.day],受访者:person,问题背景:lead().title,
      身份:witnessRoles[person],转述对象:witness && (witness+'已经离开。你替她念信，她只在过路那句下面签名。'),
      仅限此人口述:[...words,base,...facts],王同学手记:interviewNotes(i),此前对话:recentDialogue(turns)},question);
    const sheet=dialog.querySelector('.face-dialog .dialog-sheet');
    if(!reply || !dialog.open || sheet?.dataset.story!==story || sheet.dataset.index!==String(i))return;
    if(reply.error)return ask({retry:question},i,choice);
    answer=spokenLine(person,reply.text);
    source=reply.source;
    mood=reply.mood;
    // 即便回答照抄了信里的第一人称，也不能让学生的小像替大嫂作证。
    if(witness && /我(?:就是|是|当时|那天|那会儿|一手|正)?(?:那位|那个)?抱着?(?:孩子|娃|小孩)|我(?:是|就是)(?:那位|那个)?(?:妇人|大嫂)/u.test(answer)){
      answer='我替大嫂念的信。抱着孩子从墙边走过的是她，我只见她在那一句底下签了名。';
      source='本地剧情';
      mood='认真';
    }
  }
  s.pendingAnswers[i]={question,answer,source,reconciled,...reaction(answer,mood,turns),previous:turns};
  save();
  ask();
}
