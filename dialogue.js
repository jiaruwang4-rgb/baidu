'use strict';

// 印在话尾的小表情。每个神态有三种笔势，重看同一句时保持不变。
// 依次为立绘、眉、眼、嘴、神态细节，路径使用 40 × 40 的印面。
const expressions={
  微笑:['warm','M9 14q3-3 7-2m8 0q4-1 7 2','M10 20q3-5 6 0m8 0q3-5 6 0','M13 26q7 8 14 0','M8 24l1-1m21 1 1-1'],
  感激:['warm','M9 14l7-3m8 0 7 3','M10 18q3 5 6 0m8 0q3 5 6 0','M15 26q5 5 10 0','M30 21q-4 5 0 5t0-5'],
  会心:['warm','M9 14q3-4 7-2m8 1 7-1','M10 20q3-5 6 0m8 0 6-2','M13 25q7 10 14-1q-6 2-14 1','M8 23l2-1m19 1 2-1'],
  惊讶:['','M9 12q3-5 7-2m8 0q4-3 7 2','M13 17v3m14-3v3','M17 28a3 4 0 1 1 6 0a3 4 0 1 1-6 0','M19 5v4'],
  疑惑:['','M9 14l7 1m7-4q4-4 8 0','M13 19v2m14-5v2','M15 28q6-4 10-1','M31 5q3-5 6-1t-3 6v2m0 3v.3'],
  犹豫:['pensive','M9 14l7-3m8 0 7 3','M11 19h5m8 0h5','M15 27l5-1 5 1','M28 25h.2m3 0h.2m3 0h.2'],
  担忧:['pensive','M9 15q6-1 7-5m8 0q2 4 7 5','M13 19v2m14-2v2','M14 29q5-6 12 0','M32 6q-5 7 0 7t0-7'],
  难过:['pensive','M8 15q5 0 8-4m8 0q3 4 8 4','M10 19q3 3 6 0m8 0q3 3 6 0','M15 30q5-4 10 0','M11 22q-4 6 0 6t0-6'],
  不平:['pensive','M9 11l7 4m8 0 7-4','M10 19h6m8 0h6','M14 29q6-6 12 0','M18 11l-1-3m5 3 1-3'],
  坚定:['','M9 13l7 2m8 0 7-2','M13 18v2m14-2v2','M14 26q7 2 12-1','M18 30h4'],
  回想:['calm','M8 14q4-4 8-2m8-1q4-2 7 1','M15 17v2m14-3v2','M14 27q6-2 11 0','M29 29h.1m3-3h.1m2-4h.1'],
  认真:['','M9 13l7 .7m8 0 7-.7','M13 18v2m14-2v2','M15 27h10','M19 30h2']
};
function guessMood(line){
  const cues=[
    ['难过',/难过|难受|心酸|可惜|受了伤|震碎|震破|开炮|接不上|落泪|一个字也没提|想家/],
    ['不平',/凭什么|哪儿来的|遭了贼|冤|怪我|怎么说我|急了|气人|听明白了吧/],
    ['担忧',/怕|伤着|担心|烫着|喊疼|着急|险些|当心|发愁|不踏实|摔的|怎能放心/],
    ['会心',/哈哈|同喜|您猜|猜怎么着|笑|烧水去|一袖子墨|认岔|哟|嚯/],
    ['感激',/多谢|谢了|谢谢|感激|辛苦您|劳您费心/],
    ['犹豫',/说不[上清准好]|不敢|说不准|没看[清见]|没瞧见|不知道|不晓得|答不上|不清楚|没定|记不[得清]|不敢断/],
    ['微笑',/高兴|留得好|喝口|喝碗|茶还热|留了|道喜|好啊|好嘞|您坐|恭喜|放心|不碍事|别客气/],
    ['惊讶',/竟|不料|没想到|怎么会|咦|哎呀|吓一跳/],
    ['坚定',/一定|就是|亲眼|绝不|一字不差|没造过|不能|只写|说好|可得|千真万确|没错|确实|不写这个数/],
    ['疑惑',/怎么|[?？]|谁数的|谁知道/],
    ['回想',/记得|那天|那晚|那夜|那会儿|当时|当年|以前|昨[天夜儿]|后来|回去|头一|点灯|那阵|半晌|上回|一早|过的时候/]
  ];
  return cues.find(([,pattern])=>pattern.test(line))?.[0]||'认真';
}
function reaction(line,mood,history=[]){
  if(typeof mood!=='string'||!Object.hasOwn(expressions,mood))mood=guessMood(line);
  let hash=0;
  for(const char of line)hash=(hash*31+char.codePointAt(0))>>>0;
  const used=history.slice(-2).filter(t=>t.mood===mood).map(t=>t.variant);
  const variant=[0,1,2].map(i=>(hash+i)%3).find(v=>!used.includes(v));
  return {mood,variant};
}
function expressionMark({mood,variant=0}){
  const [,brows,eyes,mouth,detail]=expressions[mood];
  const angle=[-5,6,-10][variant], tilt=[0,-2,2][variant];
  return `<span class="expression" data-mood="${mood}" title="${mood}" role="img" aria-label="${mood}" style="--tilt:${angle}deg">
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M30 5C17-2 3 6 2 19S14 40 26 37Q40 33 37 18M5 26Q0 15 10 8" stroke-width="1.75"/>
      <path d="${brows}" transform="translate(0 ${tilt/2})"/><path d="${eyes}" stroke-width="2.9"/>
      <path d="${mouth}" transform="rotate(${tilt*3} 20 27)"/><path d="${detail}" stroke-width="1.65"/>
      ${variant===1?'<path d="M34 5l2-3m0 7 3-2"/>':variant===2?'<path d="M3 5l3 2M8 2l1 3"/>':''}
    </svg></span>`;
}
function lineMark(line,mood){
  return expressionMark(reaction(line,mood));
}

// 原图和三张神态图集均为四列两行。无论在线还是单文件模式，都只用本地图片。
const castCells={掌柜:0,街坊:1,学生代表:2,卖茶人:3,写信学生:4,读报人:5,老街坊:6,实习记者:7};
function castImage(person,mood){
  const cell=castCells[person], pose=mood?(expressions[mood]?.[0]||'calm'):'';
  const name=person==='带教记者'?'arrival':'witnesses'+(pose?'-'+pose:'');
  const path='assets/'+name+'.png';
  const position=cell==null?'left top':(cell%4*100/3)+'% '+(cell>=4?100:0)+'%';
  return `<span aria-hidden="true" class="cast-image" style="background-image:url(${window.offlineArt?.[path]||path});background-position:${position}"></span>`;
}
function speakingPortrait(name,feeling){
  if(!Object.hasOwn(castCells,name))return fieldPortrait(name);
  return `<span class="evidence-thumb portrait speaking-thumb" aria-hidden="true">${castImage(name,feeling?.mood)}</span>`;
}

// 先前版本每人只有一答，读取时把它作为第一轮，仍按人物而非追问次数计分。
function dialogueTurns(record){
  if(!record)return [];
  const {previous=[],...last}=record;
  return [...previous,last];
}
function recentDialogue(turns){
  return turns.slice(-4).map(t=>[t.question,t.answer]);
}
function spokenLine(person,line){
  // 也兼容还在运行的旧服务和旧存档。保留人物在正文里转述的原话。
  return line.trim().replace(new RegExp('^(?:'+person+'|受访者|答复|回答|答|对方)(?:说|答道)?[：:]\\s*'),'')
    .replace(/^[（(【][^）)】]{1,16}[）)】]\s*/u,'').trim()||line;
}
function chatQuestion(text){
  return `<div class="chat-mine" aria-label="王同学"><p>${esc(text)}</p>${speakingPortrait('实习记者')}</div>`;
}
function chatAnswer(person,text,feeling){
  return `<div class="chat-theirs" aria-label="${person}"><p>${esc(spokenLine(person,text))}${expressionMark(feeling)}</p></div>`;
}
function chatHistory(person,turns){
  const past=[];
  return turns.map(t=>{
    const feeling=reaction(t.answer,t.mood,past);
    past.push(feeling);
    return (t.question?chatQuestion(t.question):'')+chatAnswer(person,t.answer,feeling);
  }).join('');
}
function chatArt(person,mood){
  return `<div class="chat-art ${person==='带教记者'?'teacher':''}" aria-hidden="true">${castImage(person,mood)}</div>`;
}
function scrollConversation(){
  const log=dialog.querySelector('.chat-log');
  if(!log)return;
  const update=()=>{
    log.classList.toggle('has-earlier',log.scrollTop>8);
    log.dataset.atEnd=log.scrollHeight-log.clientHeight-log.scrollTop<4?'yes':'no';
  };
  log.scrollTop=log.scrollHeight;
  update();
  log.addEventListener('scroll',update,{passive:true});
}
// 横竖屏切换时跟住最新答复。正在回读上文时保留阅读位置。
window.addEventListener('resize',()=>{
  if(!dialog.open||!dialog.classList.contains('face-dialog'))return;
  const log=dialog.querySelector('.chat-log[data-at-end="yes"]');
  if(log)log.scrollTop=log.scrollHeight;
});
function suggestion(action,question){
  return button(action,`<span>${esc(question)}</span>${svg('arrow-right')}`,'chat-suggest');
}
function showConversation({person,spot,turns,greeting,suggestions,pending,retry,fallback,epilogue=false}){
  const last=turns.at(-1);
  const mood=pending?'犹豫':last?.mood||guessMood(last?.answer||greeting);
  const messages=last?chatHistory(person,turns):pending?'':chatAnswer(person,greeting,reaction(greeting));
  const waiting=pending?chatQuestion(pending)+`<div class="chat-theirs"><p class="listening" aria-label="正在思考"><i></i><i></i><i></i></p></div>`:'';
  const form=ai&&!pending?askForm(retry?'再问一次':'写下你想问的话…',epilogue?'epilogue-custom':'ask-custom'):'';
  const cancel=button(epilogue?'epilogue':'ask-cancel','取消等待','back');
  const actions=pending?`<div class="chat-alternative">${cancel}${fallback}</div>`:
    (retry?`<div class="chat-alternative"><span role="alert">没听清答复，可以再问一次。</span>${fallback}</div>`:suggestions)+form;
  const unsaved=!epilogue && s.pendingAnswers[spot];
  const recorded=s.seen.includes(spot);
  const notes=epilogue?'<small>不改变结局</small>':!recorded?button('clue-base','返回','back'):
    button('note:'+fieldNoteIndex(spot),svg('notebook')+'线索本','back');
  const done=unsaved?button('clue-save',svg('notebook')+(recorded?'补记到线索本':'记入线索本'),'ink red'):
    nextBtn('close',epilogue?'回到结局':'回到现场');
  const aiMessage=turns.some(t=>t.source==='AI 生成')?'含 AI 生成对白':ai&&!turns.length?'请勿填写个人信息':'';
  modal(person,`${chatArt(person,mood)}
    <section class="chat-log ${turns.length<2?'repose':''}" role="log" tabindex="0" aria-label="与${person}的交谈">${messages}${waiting}</section>
    <div class="chat-replies">${actions}</div>
    <div class="chat-footer">${pending?'':unsaved?button('clue-base','回看口述','back'):notes}${aiMessage?'<small class="chat-notice">'+aiMessage+'</small>':''}
      ${pending?'':done}</div>`,'face-dialog');
  if(!epilogue)Object.assign(dialog.querySelector('.dialog-sheet').dataset,{index:spot,story:s.day+'-'+mainId(),deep:'1'});
  scrollConversation();
  if(retry){
    const input=dialog.querySelector('input');
    input.value=retry;
    input.focus({preventScroll:true});
  }
}
