'use strict';
// 初次进馆和菜单回看共用对白，回看时只改临时游标。
let floorReplay=null;
const inNewsfloor=()=>floorReplay!==null||s.scene==='newsfloor';
const floorState=()=>floorReplay||s;
const floorArt='assets/newsfloor.png';

// 只在玩家走进房间或拿起纸条时发声，刷新和读档不重播。
function floorSound(kind){
  if(!sound||!audioCtx)return;
  try{
    const ctx=audioCtx,now=ctx.currentTime;
    if(kind==='paper'){
      const noise=ctx.createBuffer(1,Math.ceil(.26*ctx.sampleRate),ctx.sampleRate);
      const channel=noise.getChannelData(0);
      for(let i=0;i<channel.length;i++){
        const t=i/channel.length;
        channel[i]=(Math.random()-.5)*Math.sin(Math.PI*t)**2*(.6+.3*Math.sin(30*t))*.09;
      }
      const page=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      page.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(3600,now);
      filter.frequency.exponentialRampToValueAtTime(950,now+.26);
      page.connect(filter).connect(ctx.destination);page.start();return;
    }
    for(let strike=1;strike<=6;strike++){
      const ding=ctx.createOscillator(),gain=ctx.createGain(),time=now+.08*strike;
      ding.frequency.value=strike%2===0?1150:1410;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.013,time+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,time+.26);
      ding.connect(gain).connect(ctx.destination);ding.start(time);ding.stop(time+.27);
    }
  }catch{}
}

function floorDialogue(){
  const marked=s.firstMark==='。'?'我那句号还没擦呢，这儿倒先打了个问号。':s.firstMark==='？'?'跟我本子上一样，连问号都在。':'这张条子，连个落款也没有。';
  const answer=floorState().floorReply;
  return [
    ['带教记者','坐吧。抽屉有点涩，往上托一把就开了。哎，你翻着什么了？','问起人数'],
    ['王同学','收稿簿。老师，您瞧，集会那一栏，怎么只填了日子？','走到桌前'],
    ['带教记者','昨晚值班的老许填的。桌上六张条子都归你。先念念中间那张。','拿起字条'],
    ['王同学','“十八日集会，上千人报名？”'+marked,''],
    ['带教记者',answer===0?
      '贴告示的学生。带上铅笔，趁浆糊没干，去把原文抄一份。要是有报名册，借来瞧瞧。':
      '你听我说，我听老许说，老许呢，没准儿就在胡同口站着。兜这么一圈，还是那一嗓子。','记在手记上'],
    ['带教记者','今明两天的晚报，你也来搭把手。挑一两件出门问，顶多三件。午后回来，咱们一块儿过稿。','分派六条消息']
  ];
}
function newsfloor(){
  const {beat}=floorState(), [speaker,line,next]=floorDialogue()[beat];
  const wang=speaker==='王同学',review=floorReplay!==null;
  const back=beat>0?backBtn('floor-back','上一句'):'';
  const slip=beat===2?button('floor-slip',`<span>${svg('hand-pointing')}拿起字条</span><i></i>`,'floor-target','aria-label="拿起桌上的集会预告"'):'';
  const card=beat===3||beat===4?`<aside class="dispatch-slip">
    <div><span>京報館　收稿簿</span><b>待核</b></div>
    <h2>集会预告</h2><p>十八日集会，<br><em>上千人</em>报名？</p>
    <small>${beat===4?'去街口　·　问学生代表':'来路　__________'}</small>
  </aside>`:'';
  const go=beat===3?`<div class="floor-choices" role="group" aria-label="选择一句话问老师">
    ${button('floor-reply:0','我该先去问谁？'+svg('caret-right'))}
    ${button('floor-reply:1','人人都说，能登吗？'+svg('caret-right'))}
    </div>`:[2,5].includes(beat)?nextBtn('floor-next',review&&beat===5?'返回游戏':next):lineNext('floor-next',next);
  const path=window.offlineArt?.[floorArt]||floorArt;
  return `<section class="newsfloor beat-${beat}" aria-label="京报馆编辑部 · 晨">
    <div class="floor-stage">
      <div class="floor-scroll"><div class="floor-scene">
        <img src="${path}" width="1672" height="941" alt="晨光照进京报馆。窗下的校对先生在改样，有人接电话，有人抱着稿纸经过。带教记者伸手指向桌上的六张消息条。" draggable="false">
        ${slip}</div></div>
      <div class="floor-head">
        <h1><span class="seal">京报</span>编辑部<small>三月十六日　晨</small></h1>
        <div>${button('floor-view',svg('arrows-out')+'看全景','floor-expand')}${button('floor-skip',(review?'返回游戏':'跳过对话')+svg('caret-double-right'))}</div>
      </div>
      ${card}
    </div>
    <section class="speech floor-talk">
      <div class="floor-speaker">${fieldPortrait(wang?'实习记者':'带教记者')}<div><h2>${speaker}</h2>
      <small>${wang?'实习记者 · 你':'京报馆'}</small></div></div>
      <p aria-live="polite">${esc(line)}${lineMark(line,['微笑','犹豫','疑惑','惊讶','认真','坚定'][beat])}</p>
      <div class="floor-answer">${go}</div>
      ${back?'<div class="floor-prev">'+back+'</div>':''}
    </section>
    <div class="floor-wide" hidden><img src="${path}" alt="京报馆编辑部全景">${button('floor-view',svg('arrows-in')+'返回对话')}</div>
  </section>`;
}
// 在窄屏上保留桌面落点与老师的脸，场景还能横向拖看。
function focusNewsfloor(){
  const view=$('.floor-scroll');
  if(!view)return;
  view.scrollLeft=(view.scrollWidth-view.clientWidth)*.55;
}
window.addEventListener('resize',focusNewsfloor);
function leaveNewsfloor(){
  if(floorReplay){floorReplay=null;draw();return}
  s.scene='';setStep(1);
}
function floorAction(action,n){
  if(action==='floor-replay'){
    closeModal();floorReplay={beat:0,floorReply:-1};draw();floorSound('phone');return;
  }
  if(!inNewsfloor())return;
  const state=floorState();
  switch(action){
    case 'floor-view':{
      const wide=$('.floor-wide'), opening=wide.hidden;
      wide.hidden=!opening;
      $('.floor-stage').inert=$('.floor-talk').inert=opening;
      (opening?wide.querySelector('button'):$('.floor-expand')).focus({preventScroll:true});
      return;
    }
    case 'floor-skip':leaveNewsfloor();return;
    case 'floor-back':
      if(state.beat===0)return;
      --state.beat;
      if(state.beat<=3)state.floorReply=-1;
      break;
    case 'floor-reply':
      if(state.beat!==3||![0,1].includes(n))return;
      state.floorReply=n;state.beat=4;break;
    case 'floor-slip':
    case 'floor-next':
      if(state.beat===3||action==='floor-slip'&&state.beat!==2)return;
      if(state.beat===5){leaveNewsfloor();return}
      if(state.beat===2)floorSound('paper');
      state.beat++;
      break;
    default:return;
  }
  draw();
}

