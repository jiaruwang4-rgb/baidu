'use strict';
// 从三月十六日的北京走到魏染胡同。前三幕有史料依据，最后一幕进入虚构采访。
const filmCuts=[
  {place:'一九二六年 · 三月十六日 · 北京',title:'一纸通牒',scene:'press',ms:11800,
    line:'北洋军阀混战。四天前，日本军舰在天津大沽口开火。今天，日本等八国向北京政府发出最后通牒，要求撤除大沽口的防务。',
    tail:'北京的学生们正商量着上街抗议。'},
  {place:'魏染胡同 · 京报馆',title:'为谁办报',scene:'lane',ms:11500,
    line:'茶摊上，一张报纸已经传了三桌。有人喊住念报的先生，“劳驾，往下再念两行。政府怎么回的话？”',
    tail:'在《京报》的创刊词里，邵飘萍写过这样一句话。',quote:'“必使政府听命于正当民意之前。”'},
  {place:'《京报》编辑室 · 邵飘萍题字',title:'铁肩辣手',scene:'archive',ms:10500,
    line:'《京报》曾因揭露当局腐败被查封，邵飘萍被迫远走日本。回国后，他又把报纸办了起来。',
    tail:'推开编辑室的门，抬头就能看见他的题字。'},
  {place:'魏染胡同 · 你的第一天',title:'千人赴会？',scene:'door',ms:8400,
    line:'“十八号集会，已经有上千人报名啦！”胡同口传来一声吆喝。',
    tail:'循着介绍信上的地址，你找到了京报馆。门口那人一招手，你背了一路的开场白，忽然全忘了。'}
];
const responseNames=()=>s.day===1?['拒绝干涉','答应不登','明早再查']:['拒绝干涉','答应不登','公开手记'];
const filmPhotoSource='https://commons.wikimedia.org/wiki/File:Site_of_Peking_Press_%2820221103143728%29.jpg';
function pressPhoto(){
  const path='assets/press-2022.jpg';
  return `<figure class="archive-photo">
    <img src="${window.offlineArt?.[path]||path}" width="1280" height="906" alt="北京魏染胡同京报馆旧址正门，门楣留有京报馆三字">
    <figcaption><span>京报馆旧址今貌　·　2022 年摄</span>
      <small><a href="${filmPhotoSource}" target="_blank" rel="noopener noreferrer">N509FZ</a>　·　<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></small>
    </figcaption></figure>`;
}

// 回看只使用临时帧号，原存档和手记始终不变。
let filmTimer,filmPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let replayFrame=null,filmStarted=0,filmRemaining=0;
const watchingFilm=()=>!atCover&&(replayFrame!==null||s.scene==='film');
const currentFrame=()=>replayFrame??s.frame;
function film(){
  const i=currentFrame(),{place,title,line,tail,scene,quote,ms}=filmCuts[i];
  const replay=replayFrame!==null, last=i===filmCuts.length-1;
  filmRemaining=ms;
  return `<section class="reel shot-${scene} ${filmPaused?'paused':''}" style="--film-length:${ms}ms" aria-label="序章 · ${title}">
    ${scene==='archive'?pressPhoto():'<div class="frame-art"></div>'}
    <div class="movie-top"><span>北京　·　京報　一九二六</span>${button('skip-film',(replay?'返回游戏':'跳过序片')+' '+svg('caret-double-right'))}</div>
    <div class="frame-words"><div class="film-date">${place}</div>
      <h1>${title}<em>京報</em></h1><p>${line}</p><p>${tail}</p>
      ${quote?'<blockquote>'+quote+'<cite>邵飘萍《京报》创刊词</cite></blockquote>':''}</div>
    <div class="movie-controls">${button('pause-film',filmPaused?'自动播放':'暂停','film-toggle')}
    <div class="reel-track">${filmCuts.map((item,n)=>button('film-frame:'+n,'<i></i>',n===i?'current':n<i?'past':'','aria-label="'+item.title+'"'+(n===i?' aria-current="step"':''))).join('')}</div>
    ${nextBtn('film-next',last?(replay?'返回游戏':'走进胡同'):'下一幕')}</div></section>`;
}
function playFilm(){
  clearTimeout(filmTimer);
  if(!watchingFilm())return;
  const paused=filmPaused||document.hidden;
  $('.reel')?.classList.toggle('paused',paused);
  if(filmStarted)filmRemaining=Math.max(1,filmRemaining-(performance.now()-filmStarted));
  filmStarted=paused?0:performance.now();
  if(!paused)filmTimer=setTimeout(()=>advanceFilm(),filmRemaining);
}
function selectFrame(index){
  if(!watchingFilm()||!filmCuts[index])return;
  if(replayFrame!==null)replayFrame=index;
  else s.frame=index;
  draw();
}
function advanceFilm(skip=false){
  if(!watchingFilm())return;
  if(!skip&&currentFrame()<filmCuts.length-1){selectFrame(currentFrame()+1);return}
  if(replayFrame!==null){replayFrame=null;draw();return}
  startArrival();
}
document.addEventListener('visibilitychange',()=>{if(watchingFilm())playFilm()});

// 报到由玩家推进。看完和跳过序片都从递信开始，回看序片不重置手记。
const arrivalLines=[
  ['王同学','请问……是京报馆吧？我姓王，学校介绍来实习的。这信，路上叫我攥皱了。','递上介绍信'],
  ['带教记者','信皱点儿不碍事。小王，你都从我跟前走过三趟了。怎么，咱们报馆的门有那么难进？','说句实话'],
  ['王同学','三趟？我还当您没瞧见呢。路上背了半天，胡同口一嚷嚷，倒全忘了。','抬头看老师'],
  ['带教记者','我来那天，在这树底下站了半个钟头。往后你跟我跑。哎，胡同口嚷什么来着？','回想那声吆喝'],
  ['王同学','“十八号集会，已经有上千人报名啦！”……咦，这句我倒一个字都没忘。','接过手记'],
  ['带教记者','这本子给你。头一行就记这句。写完“上千人报名”，你打算怎么点？']
];
function startArrival(){
  s.scene='arrival';s.arrivalBeat=0;setStep(0);
}
function finishArrival(mark){
  if(s.scene!=='arrival')return;
  if(mark){
    if(s.arrivalBeat!==arrivalLines.length-1)return;
    s.firstMark=mark;
    s.alley=null;s.heardReader=false;
  }
  s.scene='';setStep(0);
}
function arrival(){
  const beat=s.arrivalBeat, [speaker,line,next]=arrivalLines[beat];
  const mentor=speaker==='带教记者';
  const choices=['。','？'].map((mark,i)=>button('first-mark:'+i,
    '上千人报名<em>'+mark+'</em>','first-line','aria-label="上千人报名，写'+(i?'问号':'句号')+'"')).join('');
  return `<section class="arrival ${mentor?'speaking-mentor':'speaking-wang'}" aria-label="魏染胡同 · 到京报馆报到">
    <div class="arrival-top"><div><span class="seal">北京</span><h1>魏染胡同</h1><span class="arrival-date">民国十五年三月十六日　晨</span></div>
      <div class="arrival-controls">
        ${beat?backBtn('arrival-back','上一句'):''}
        ${button('skip-arrival','跳过对话 '+svg('caret-double-right'))}
      </div></div>
    <div class="arrival-cast" aria-hidden="true">
      <div class="actor actor-mentor"></div><div class="actor actor-wang"></div>
    </div>
    <section class="speech arrival-speech">
      <div class="arrival-name">${mentor?'<h2>带教记者</h2>':'<h2>王同学<span>你</span></h2><small>《京报》实习记者</small>'}</div>
      <p aria-live="polite">${line}${lineMark(line,['犹豫','会心','惊讶','回想','微笑','疑惑'][beat])}</p>
      ${next?lineNext(beat?'arrival-next':'give-letter',next,beat===0):'<div class="first-lines" role="group" aria-label="手记第一页，选择第一句">'+choices+'</div>'}
    </section>
  </section>`;
}
function alleyGreeting(mark){
  if(mark==='。')return '先别描黑。待会儿要是找不着报名册，咱们还得擦呢。';
  if(mark==='？')return '问号底下再空两行，留着记谁数的、在哪儿数的。';
  return '小王，刚才胡同口有人喊，十八号的集会已经有上千人报名了。你说，这一千人是谁数的呢？';
}

// 老师指给小王看之后，才开放读报人的名牌。听完他的来意，回来才会谈起他和女儿。
function readerAvailable(){
  return !!s.alley && (!s.alley.intro || s.alley.beat===alleyLines().length-1);
}
function readerLines(state){
 const {opening,follow}=state.alley;
 return [
  ['王同学','劳驾，您把那张报借我看一眼？我在找一条消息。','等他翻过来'],
  ['读报人','那咱俩一人一头。我找个日子，找两遍了。',null,'回想', ['我先帮您找。哪一天？','您也找那一千人？']],
  ['读报人',opening===0?'十八。日子倒是知道，就不知道几点钟。':'一千？呵，我就找个时辰。十八号，几点出门合适？','把报铺平'],
  ['王同学','他把报往我这边推了推，又拿手指按住一行小字。那是今早的车次。',null,null, ['您要赶车？','这一千人，您打哪儿听来的？']],
  ['读报人',follow===0?'赶不上也得赶。我闺女嫌我腿脚慢，昨儿说不等我，今早又把车钱搁我碗底下了。':'茶摊上听来的。念告示那位嘴快，我就没听明白，上午还是下晌。','把报还给他'],
  ['王同学',follow===0?'是去集会吧？我听人说有上千人呢。':'行，我去问个准信。您一个人去？','等他收好报'],
  ['读报人',follow===0?'茶摊上倒是有人这么念。到底几点钟，你要问着了，劳驾登一下。我俩好赶车。':'两个人。我闺女等我回话呢。劳驾，问准了给登一行。','','微笑']
 ];
}
const mentorReturn=[
  ['王同学','老师，他找的是个时辰。我跟他把报翻了个遍，没找着。','听老师说'],
  ['带教记者','那就欠他一句话。今晚得让这爷俩知道，后天用不用起个大早。走吧。']
];
const mentorDirect=[
  ['王同学','老师，您头一回出去采访，也怕问错了话，叫人笑话吗？','听老师说'],
  ['带教记者','怕呀。头一回我把问题全写在手心里，等见着人，手心里只剩一团墨了。走，先进馆，咱们一起想想怎么问。','','会心']
];
function alleyLines(state=s){
  if(state.alley.intro)return [
    ['带教记者',alleyGreeting(state.firstMark),'顺着目光看去'],
    ['带教记者','瞧，门边那位先生把报纸翻了好几遍了。去跟他打声招呼吧，先问问他在找什么。','','微笑']
  ];
  return state.alley.person===READER?readerLines(state):state.heardReader?mentorReturn:mentorDirect;
}
function answerReader(n){
 if(s.step!==0||s.scene||s.alley?.person!==READER||!alleyLines()[s.alley.beat][4]?.[n])return;
 s.alley[s.alley.beat===1?'opening':'follow']=n;
 s.alley.beat++;
}
function advanceAlley(){
  if(alleyLines()[s.alley.beat][4])return;
  const last=alleyLines().length-1;
  if(s.alley.beat<last)s.alley.beat++;
  if(s.alley.person===READER && s.alley.beat===last){s.heardReader=true;s.shoeStory=s.alley.follow===0}
}
function alleyDialogue(){
  const {person,beat,intro}=s.alley;
  const [speaker,line,next,mood,questions]=alleyLines()[beat];
  if(questions)return [speaker,line,'<div class="walk-choices">'+questions.map((q,i)=>button('reader-answer:'+i,q+svg('caret-right'))).join('')+'</div>',mood];
  if(intro)return [speaker,line,next?lineNext('alley-next',next):nextBtn('point:'+READER,'问问读报人'),mood];
  const go=next?lineNext('alley-next',next):person===READER?nextBtn('point:'+MENTOR,'回去找老师'):nextBtn('enter','进馆接稿');
  return [speaker,line,(beat&&next?'<span class="floor-prev">'+backBtn('alley-back','上一句')+'</span>':beat?backBtn('alley-back','上一句'):'')+go,mood];
}

function portrait(person){
  return '<span class="sitter '+person+'" aria-hidden="true"></span>';
}
function proofReturn(){
  const {day,proofBeat}=s, story=lead();
  const done=visitIds().filter(id=>id!==mainId() && visitState(id)?.solved).length;
  const greeting=done===2?'还剩最后一篇了，小王。把《'+story.title+'》的手记摊开吧。':
    done===1?'好，上一份我收下了。来，咱们接着看《'+story.title+'》。':
    day===1?'小王，回来啦？先喝口茶，排字房还等着咱们的稿呢。':
    '小王，今儿也辛苦了。茶刚沏好，咱俩把稿子过一遍。';
  const line=proofBeat?story.editorPrompt:greeting;
  return `<section class="newsfloor proof-return beat-${proofBeat}" aria-label="京报馆编辑部 · 午后">
    <div class="floor-stage">
      <div class="floor-head">
        <h1><span class="seal">京报</span>编辑部<small>${dayNames[day]}　午后</small></h1>
        ${proofBeat?'':`<div>${button('open-page','跳过对话'+svg('caret-double-right'))}</div>`}
      </div>
    </div>
    <section class="speech floor-talk">
      <div class="floor-speaker">${portrait('editor')}<div><h2>报馆编辑</h2><small>${story.title}</small></div></div>
      <p aria-live="polite">${esc(line)}${lineMark(line,proofBeat?'认真':'微笑')}</p>
      <div class="floor-answer">${proofBeat?nextBtn('open-page','开始核稿'):lineNext('proof-next','递上手记')}</div>
      ${proofBeat?'<div class="floor-prev">'+backBtn('proof-back','上一句')+'</div>':''}
    </section>
  </section>`;
}
function chapterCopy(){
  if(s.scene==='office')return {
    seal:'第一章',name:'初进编辑部',action:'往里走',
    opening:'“借光，借光！”一摞校样擦着你的鼻尖过去，最上头那张飘到了地上。',
    turn:'你拾起来递给他。满纸朱笔，竟没一行是干净的。<br>“头天来？往里走，靠窗那张桌子。”'
  };
  // 旧版若正停在这页，保留已出街的报纸，接着补完原来的电话。
  if(s.legacyPrinted)return {
    seal:s.day===1?'第二章':'次夜',name:s.day===1?'油灯下的来电':'又一通电话',action:'听听来电',
    opening:'晚报已经出街。油灯下，读者的来信和学生捎来的字条搁在一起。学生盼着报馆接着登各校的消息。',
    turn:'值班簿上却记着一通来电，要报馆就此收笔。<br>桌角的电话又响了。'
  };
  if(s.day===1)return {
    seal:'第二章',name:'油灯下的来电',action:'拆开来信',
    opening:'“再等一刻钟。”编辑冲楼下喊了一声，把清样推给你。纸上还有两样东西，一封来信，一张从练习簿上撕下来的字条。',
    turn:printed(3)?'字条上，“十八日”三个字描了两遍。<br>你正要往下读，电话铃响了。':'“还能匀几行吗？”学生在字条上问。<br>你数了数边栏的行数。电话铃响了。'
  };
  const last=['你没让电话那头的人替你定版面。','你答应当晚不登集会稿。','你决定再查一遍。'][s.yesterday.reaction];
  return {
    seal:'次夜',name:'又一通电话',action:'拆开来信',
    opening:'新排的清样搁在昨天的晚报旁。你翻开值班簿，昨夜的答复还在。'+last,
    turn:'收发室又送来一封信。明早就是集会的日子，今晚的版面还来得及改。<br>你刚拿起红笔，桌角的电话就响了。'
  };
}
function sceneSpread(){
  if(s.scene==='proof')return proofReturn();
  const night=s.scene==='night',copy=chapterCopy();
  return `<section class="spread chapter${night?' nocturne':''}" aria-labelledby="chapter-name">
    <div class="office-view"><span>北京　·　魏染胡同</span></div>
    <div class="office-page">
      <div class="chapter-text">
        <div class="office-time">民国十五年${dayNames[s.day]}　·　${night?(s.legacyPrinted?'夜':'傍晚'):'晨'}</div>
        <h1 id="chapter-name"><span class="seal">${copy.seal}</span>${copy.name}</h1>
        <p>${copy.opening}</p>
        <p>${copy.turn}</p>
        <div class="spread-btn">${nextBtn('open-page',copy.action)}</div>
      </div>
    </div>
  </section>`;
}
function dispatchHelp(){
  const hint=[
    ['先看消息','集会那张我替你挑出来了。其余五张，你也过过目。'],
    ['分派任务','你亲自跑哪几处？留在馆里的条子，我替你分给大伙儿。'],
    ['出门前','照下面的次序走。每站记全三条，别把本子落在茶摊上。']
  ];
  if(s.tutor<0)return '';
  return `<aside class="teaching">${portrait('mentor')}<div><b>带教记者</b><p>${hint[s.tutor][1]}${lineMark(hint[s.tutor][1],['微笑','认真','坚定'][s.tutor])}</p></div>
    <div class="coach-btn">${button('tutor-next',s.tutor===2?'知道了':'继续'+svg('caret-right'))}${s.tutor!==2?button('tutor-skip','跳过'):''}</div></aside>`;
}
function tutorAction(action){
  if(s.tutor<0 || s.step!==1)return;
  if(action==='tutor-next')s.tutor=s.tutor===2?-1:s.tutor+1;
  if(action==='focus' && s.tutor===0)s.tutor=1;
  if(action==='plan')s.tutor=2;
  if(action==='tutor-skip'||action==='depart')s.tutor=-1;
}
// 报摊只回应实际见报的内容。第二日的口述与馆核稿分别处理。
function streetEcho(){
  if(s.day===1 && s.heardReader){
    return !printed(3)?'门口那位父亲把报纸翻了个面，又翻回来。“走，咱们自己去看告示。”':
      s.plan[3]===2?'“上午！”报馆门口那位先生折起报纸，隔着半条街喊他闺女，“后天咱俩可得早起！”':
      '“十八号是准了。几时去，报上没写。”他把那行字折在外头，揣进衣袋。';
  }
  if(s.day===2 && printed(3))return s.plan[3]===2?
    '“五家都去？”念报的人把纸往灯底下挪了挪。“我念快了，回信的五家，肯派人的三家。”':
    '“五封回信，信里怎么说的？”卖报的把那几行又念一遍。“这上头可没写。”';
  if(s.yesterday?.reaction===1 && !printed(3))return '“昨晚就没找着。”一个学生翻到末栏，掏钱买了一份，夹进书里。';
  if(!printed(3) && s.reaction===1)return '学生挤到报摊前，一栏一栏地找。报童问他找哪条。“算啦，借我支笔，我自己抄几份。”';
  return ['一个人把手伸进袖筒，摸了摸自己的账本，又把头版看了一遍。','“明儿去道喜？”“先把日子圈上，回去给东家看。”','两个学徒合买了一张，蹲在门槛上，把永顺那几行轮着念。','“十八日。”一个学生借了报童的铅笔，把日子抄在手背上。','“就咱们常坐的那家茶摊！”有人端着碗，喊店里的人出来看。','有人买了两份，说一份拿回去，夹进旧报里。'][s.slots[0]]||
    '报童喊出“'+article(s.slots[0])[0]+'”，有个已经走过街口的人又折了回来。';
}
const nightGroups=['民众','革命派','报馆内部','施压方'];
function followTypes(){
  const types=s.revisiting?['登门补访','翻查存稿','请教同事']:['拆开来信','接待来客','接听来电'];
  return types.slice(0,followDestinations().length);
}
function localFollow(){
  const leadin=(s.revisiting?['刚到门口，就有人认出了我的手记。','昨儿那叠底稿里，多夹了一页。','值夜的同事在我桌上压了张条子。']:['信封没粘牢，抖出来一张薄纸。','客人没落座，先把事情说了。','电话里杂音大，我听了两遍才记全。'])[s.followKind];
  return leadin+secondLeads[newTipId()].bridge;
}
// 物件跟着消息来源走，夹在便条上的照片取自昨日走访，避免提前透露新证据。
function morningOffer(label,i,id){
  const prop=(s.revisiting?['photo','proof','note']:['letter','photo','phone'])[i];
  const cell={letter:0,photo:1,note:1,proof:2,phone:3}[prop];
  const photo=prop==='photo'?`<span class="morning-photo">${ledgerPicture(ledgerArt(id,id===3?1:0))}</span>`:'';
  const from=firstLeads[id].title,to=secondLeads[id].title;
  const art=`<span class="morning-prop prop-${prop}" aria-hidden="true">
    <span class="mail-object obj-${cell}"></span>${photo}</span>`;
  return button('follow:'+i,art+`<span class="morning-label">
    <span class="mail-tag">${label}${svg(i===s.followKind?'check':'caret-right')}</span>
    <span class="morning-route">${from}${svg('arrow-right')}<b>${to}</b></span></span>`,
    'morning-offer',`aria-label="${label}，从${from}追到${to}" aria-pressed="${i===s.followKind}" ${s.followKind>=0?'disabled':''}`);
}
function morningMessage(count){
  const news=s.revisiting?[
    '昨儿那件事有了新眉目。趁人还在，带上手记再去问问吧。',
    '有人约你再去一趟。编辑也翻出一份旧稿，搁桌上了。你先查哪头？',
    '有人约你再去一趟，编辑翻出了旧稿，同事也有话捎给你。先查哪头？'
  ]:[
    '门房送来一封信，说是给昨儿出门采访的那位小先生。快拆开瞧瞧。',
    '今早送来一封信。茶还没沏好，又有人指名要见你。先听哪一桩？',
    '门房捎来一封信，还有位客人在等你。电话又响了，先听哪一桩？'
  ];
  const last=['昨夜那人又打了一回。我说，甭问了，小王已经回过您了。','昨晚你应下了，今儿学生再来问，我可怎么跟人家说呢？','昨晚说好再跑一趟。给你留了两个烧饼，路上吃。'][s.reaction];
  return `<h2>小王，</h2><p>${last}</p><p>${news[count-1]}</p>`;
}
function tomorrow(){
  const destinations=followDestinations(),picked=s.followKind>=0,pending=picked&&!s.follow;
  const offers=followTypes().map((name,i)=>morningOffer(name,i,destinations[i])).join('');
  const message=picked?`<h2>${secondLeads[newTipId()].title}${credit(s.followSource)}</h2>
    <p>${pending?'编辑正在整理今早的消息……':esc(s.follow)}</p>`:morningMessage(destinations.length);
  const hint=!picked?(destinations.length>1?'选一条线索带进编辑部，派稿时可再调整。':'点取桌上的线索，接着昨天的报道查下去。'):
    pending?'稍候，也可以直接读原稿。':s.followSaved?'已记入线索本，派稿时可再调整。':'记下这条线索，再进馆派稿。';
  const next=pending?button('local','使用本地剧情','back'):!picked?'':s.followSaved?
    nextBtn('new-day','去排今天的差事'):nextBtn('clue-morning','查看次晨线索');
  return `<section class="tomorrow${picked?' picked':''}" aria-label="次晨 · 街巷回音">
    <div class="morning-options" role="group" aria-label="选择一条续访线索">${offers}</div>
    <div class="morning-stack" aria-live="polite">
      <article class="mail-note morning-note">
        <span class="morning-stamp">京報館<span>第二期</span></span>
        ${message}
        <div class="morning-by">${picked?'采访手记':'带教记者　留'}<small>${dayNames[2]}　晨</small></div>
      </article>
      <span class="mail-clip" aria-hidden="true"></span>
    </div>
    <div class="mail-controls">${picked&&!s.followSaved&&destinations.length>1?backBtn('choose-again','另选线索'):button('yesterday-read',svg('newspaper')+'昨日成报','back')}
      <span>${hint}</span>${next}</div>
  </section>`;
}
function finish(){
  const r=result(), [type,summary]=endings[r.ending];
  const issues=[r.prev,r];
  const editionLines=issues.map((v,i)=>{
    const paper=i?s:s.yesterday;
    const h=readIssue(paper,()=>article(s.slots[0])[0]);
    return button(i?'read':'yesterday-read','<small>'+dayNames[i+1]+' · '+(i?'今日':'昨日')+'晚刊</small><span>《'+h+'》</span><small>'+v.sales+' 份 · 传播度 '+v.reach+' · '+v.rating+'</small>'+svg('caret-right'),'archive-line')
  }).join('');
  return panel('见报之前','前两日　·　两期晚刊合计 '+r.total+' 份',
    `<div class="final"><div class="last-page"><div class="last-art" aria-hidden="true"></div><h3>《${r.ending}》</h3><b>${type}</b><p>${summary}</p>
    <p>${closingLine()}</p></div>
    <div class="results">${editionLines}
    ${r.values.map((v,i)=>'<div class="gauge"><span>'+nightGroups[i]+'</span><meter min="0" max="100" value="'+v+'"></meter>'+v+'</div>').join('')}
    <small>两日亲访 ${r.visitCount+r.prev.visitCount} 篇　收录 ${r.seen+r.prev.seen} 条　深查 ${r.deep+r.prev.deep} 次　销量达标 ${issues.filter(v=>v.sales>=v.target).length} 期</small></div></div>`,
    button('yesterday-notes',svg('notebook')+'昨日手记','back')+button('epilogue','听老师说','back')+nextBtn('arc-start','走进第三日'),'ending');
}
const echoQuestions=['老师，有人看咱们的头条吗？','还有哪篇稿子没登？','明儿，我还坐靠窗那张桌子吗？'];
function echoHistory(){
  return s.echoes||(s.epilogue?[{question:'',answer:s.epilogue,source:s.epilogueSource}]:[]);
}
function afterword(state={}){
  const turns=echoHistory();
  const options=echoQuestions.map((q,i)=>turns.some(t=>t.question===q)?'':suggestion('echo:'+i,q));
  showConversation({person:'带教记者',turns,epilogue:true,
    greeting:'小王，坐吧。两期报纸都在这儿。你还有哪件事惦记着？',
    suggestions:options.join(''),...state});
}
async function echo(idx,custom,local=false){
  if(s.step!==9 || !dialog.open || requests.has('dialog'))return;
  const turns=echoHistory(),question=custom||echoQuestions[idx];
  const draft=()=>{
    const id=newsIds().find(i=>!printed(i));
    return id===undefined?'':storyLabel(id);
  };
  const missing=draft()||readIssue(s.yesterday,draft);
  const today=article(s.slots[0])[0],last=readIssue(s.yesterday,()=>article(s.slots[0])[0]);
  let answer=idx===2?(s.reaction===2?'自然。说好了给人看手记，你得早到。抽屉里有一盒新铅笔，替我也削两支。':'早给你留好了。抽屉我拿蜡蹭过了，明儿你试试，还涩不涩？'):idx===1?(missing?'你拉开抽屉瞧瞧。《'+missing+'》的底稿还在，信封上那个“候”字，是编辑写的。':
    '两天的采访稿都上了版。倒是那些没能逐字印出来的原话，你可得替人家收好了。'):
    '一个老先生买了今晚这张，指着《'+today+'》问我，跟昨儿写《'+last+'》的是不是一个人。'+
    '我说呀，排头条的是一个人。';
  let source=local?'本地剧情':'',mood=idx===1?'认真':s.reaction===1?'担忧':'微笑';
  if(ai&&!local){
    const fallbackIndex=custom?echoQuestions.findIndex(q=>!turns.some(t=>t.question===q)):idx;
    const fallback=fallbackIndex<0?'':button('echo-local:'+fallbackIndex,'改用预设问答','back');
    afterword({pending:question,fallback});
    const reply=await narration('epilogue',{...context(),本局走向:result().ending,此前对话:recentDialogue(turns)},question);
    if(!reply||!dialog.open||s.step!==9)return;
    if(reply.error)return afterword({retry:question,fallback});
    answer=spokenLine('带教记者',reply.text);
    source=reply.source;
    mood=reply.mood;
  }
  s.echoes=[...turns,{question,answer,source,...reaction(answer,mood,turns)}];
  save();
  afterword();
}
