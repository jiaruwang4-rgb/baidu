'use strict';
// 封面不写入剧情存档。翻开游戏后才启动序片计时。
let atCover=false;
function cover(){
  atCover=true;
  soundtrack.sync();
  const resume=s.scene!=='film'||s.frame>0;
  const scene={film:'序章',arrival:'报到',office:'进编辑部',newsfloor:'编辑部',proof:'回馆核稿',night:'夜班来电'}[s.scene]||stages[s.step];
  const date=dayNames[s.step===8?2:s.day];
  const later=s.arc?arcNow().scene:null;
  const trial=arcLoad(tryKey,null);
  game.className='cutscene';
  game.innerHTML=`<section class="frontispiece">
    <nav><a href="?edition=six" class="cover-help" style="text-decoration:none">六条主线</a>${button('music','配乐','cover-help')}${button('guide',svg('question')+'玩法','cover-help')}${iconBtn('sound',sound?'speaker-high':'speaker-slash',sound?'静音':'开启声音','round')}</nav>
    <div class="cover-main">
      <div class="cover-kicker">北京　·　民国十五年三月</div>
      <h1 aria-label="京报 1926">京報<span class="seal">一九二六</span></h1>
      <h2>见报之前</h2>
      <p>“小王，排字房催第三回了。<br>街上传的那一千人，咱们登不登？”</p>
      <div class="cover-actions">${nextBtn('open-game',resume?'接着玩':'走进魏染胡同')}
        ${button(resume?'restart':'quick-start',resume?'重新开始':'直接报到','cover-alt')}</div>
      <div class="cover-status">${later?arcDates[later.day-3]+' · '+(later.title||'终章'):resume?'上回停在　'+date+' · '+scene:'三月十六日至二十日　／　两期晚报，一桩寻人启事'}</div>
      <div class="arc-links">${arcButton('trial',svg('caret-right')+(trial?'继续寻人篇':'从第三日试玩'))}${arcButton('book',svg('newspaper')+'结局簿　'+memoryBook.ends.length+'/8')}</div>
    </div>
    <div class="cover-foot"><span>北京　·　魏染胡同</span><span>历史背景下的虚构故事</span></div>
  </section>`;
}
// 玩家关掉交谈窗时，暂存的答复还没算作手记。离开本站前给一次补记机会。
function checkDrafts(action){
  const notes=Object.keys(s.pendingAnswers).filter(i=>s.seen.includes(+i)&&s.pendingAnswers[i]);
  if(!notes.length)return false;
  const names=notes.map(i=>lead().spots[i][0]).join('、');
  modal('还有几句没落笔',`<p>${names}的追问还没抄进本子。现在补记，核稿时就能翻到。</p>
    <div class="tools">${button('leave-drafts:'+action,'只留原话','back')}${nextBtn('save-drafts:'+action,'补记再走')}</div>`,'small drafts');
  return true;
}
function fileDrafts(saveNotes,action){
  if(s.step!==2||!dialog.open||!dialog.classList.contains('drafts')||!['quiz','next-visit'].includes(action))return;
  for(const [i,entry] of Object.entries(s.pendingAnswers)){
    if(saveNotes && entry && s.seen.includes(+i))s.questions[i]=entry;
  }
  s.pendingAnswers={};closeModal();act(action);
}

function dutyStrip(){
  if(![1,2,3,5,6,7].includes(s.step))return '';
  const line=['派稿','走访','核稿','排版','付印','出街'];
  const current=[1,2,3,5,7,6].indexOf(s.step);
  const status=[
    '亲访 '+visitIds().length+' 条 · 馆核 '+deskIds().length+' 条',
    visitIds().map(id=>leads[id].title+' '+(visitState(id)?.seen.length||0)+'/3').join('　'),
    '亲访稿已核 '+visitIds().filter(id=>visitState(id)?.solved).length+'/'+visitIds().length+' · 馆内待阅 '+unreadDesk().length+' 篇',
    fullySet()?'三栏排齐了，可以送审。':'空着的版位　'+slotNames.filter((_,i)=>s.slots[i]<0).join('、'),
    s.reaction<0?'开机前，记得接听桌上的电话。':needsWithdrawal()?'你已答应撤稿，集会稿还在版上。':responseNames()[s.reaction],
    '本期晚报已出街'
  ];
  return `<div class="duty"><div>${line.map((name,i)=>`<span class="${i>current?'later':i===current?'now':''}">${name}</span>`).join('')}</div>
    <small>${status[current]}</small></div>`;
}
function closingLine(){
  const yesterday=s.yesterday;
  if(s.reaction===2)return '你把手记摊在门房，贴上便条。“明日早起，有人来问，劳驾领他进来。”';
  if(yesterday.reaction===1&&printed(3))return '昨晚那通电话，在值班簿上占了半页。你把今天的集会消息剪下来，贴在它旁边。';
  if(s.heardReader||yesterday.heardReader){
    if(yesterday.plan[3]===2&&yesterday.slots.includes(3))return '门口，那位父亲让闺女挽着，正试着赶她的步子。“明儿早起，爹可走不了这么快。”';
    if(!printed(3)&&!yesterday.slots.includes(3))return '你想起门前那对父女。报上的三栏都排满了，偏偏没答上他们那一句。';
  }
  if(s.plan[3]===2 && yesterday.plan[3]===2 && s.firstMark)return '翻回头一页，“上千人报名”后头的'+(s.firstMark==='。'?'句号还留着擦痕':'问号还在')+'。你在空处添上“五校回信，三校应约”。';
  return '你在新的一页写下“三月十八日”，笔尖悬了一会儿，合上本子。';
}
function proofCopy(){
  const [title,body]=lead().report;
  return `<article class="approved-copy" role="status"><div>${svg('seal-check')} 核过　·　可送排字房</div><h3>${title}</h3><p>${body}</p><small>${Object.keys(s.questions).length?'补记和原话都收好了。':'还有工夫，回现场多问一句也成。'}</small></article>`;
}
const proofHints=[
  [['掌柜喊了声“贼”，可他瞧见谁伸手了吗？',null,'再听听街坊怎么说。簿子是从哪儿送到茶摊的？'],
   ['先来的那张写着初八。掌柜后来又送了什么？','再瞧瞧夹单上的更正。读者得知道哪天去。',null],
   ['两人都说起了那个学徒。再问一句，门口搁了什么？',null,'街坊看见箱子时，可瞧见孩子摔了？'],
   [null,'茶摊上那句“少说也有一千”，是照着名册念的吗？','学生手里还缺什么？再翻翻他的口述。'],
   ['写信人自己听见那一嗓子了。他赶到之前呢？','街口挤，双方都提了。谁先堵的，有人瞧见吗？',null],
   [null,'再看看朱批旁边，落款在哪儿？','“缓登”只说先搁下。谁查过那段话的真假？']],
  [[null,'谁见过伙计丢簿子的那一刻？','再听听街坊的话，解包袱和报数，哪件在先？'],
   ['送帖的在南街停了一回。那儿也挂了新匾吗？','再追一追裱匠，他把开张启事贴在哪头了？',null],
   ['这张单子是收货用的。柜上等什么进了门才记时？',null,'街坊路过那会儿，车上还有几只箱子没搬下来？'],
   [null,'其中两封信只问了一件事。学生代表是怎么说的？','“三”后面该跟个什么字？再看看收信单。'],
   ['她抱着孩子赶到时，街口已经是什么光景？','大嫂走过去了。她看得见身后所有人吗？',null],
   ['他二更到门口，可亲眼见到有人关门？',null,'另册上那个“已”字，再念一遍。']]
];
