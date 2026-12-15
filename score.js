'use strict';
// 音量单独记忆，不随剧情回溯。切换场景时复用各曲的播放位置。
const soundtrack=(()=>{
  // 文件名、曲名、原作编号、使用场景、节选秒数
  const tracks=[["street","Wisps of Whorls","USUAN1200082","街头走访",144],
    ["desk","Meditation Impromptu 01","USUAN1100163","报馆日常",212],
    ["night","Long note One","USUAN1100418","夜半来电",180],
    ["wait","Evening Fall (Piano)","USUAN1100235","等信",165],
    ["home","Immersed","USUAN1600010","归家",248]];
  const key='jingbao.music.volume';
  const players=new Map();
  let volume=32, started=false;
  try {
    const v=localStorage.getItem(key);
    if(v!==null && Number(v)>=0 && Number(v)<=100)volume=Number(v);
  }catch{}
  function cue(){
    if(window.pressCue)return window.pressCue();
    if(atCover)return ['home',.6];
    if(s.step===9 && s.arc){
      const {scene}=arcNow();
      if(scene.end!==undefined)return [[0,1,2,7].includes(scene.end)?'home':'wait',.78];
      if(scene.day===3){
        if(!s.arc.path.length && !s.arc.beat)return ['',0];
        return scene.art==='desk'?['night',.42]:['wait',.55];
      }
      if(scene.day===4)return ['night',scene.type==='evidence' ? .55:.42];
      return ['home',.59];
    }
    if(s.scene==='night'||s.step===7)return ['night',.47];
    if(s.step===2)return ['street',s.walk?.spot>=0 ? .38:.53];
    if(s.step===0||watchingFilm())return ['home',.62];
    return ['desk',s.step===6 ? .45:.64];
  }
  function player(id){
    const path='assets/music/'+id+'.mp3';
    const media=new Audio(window.offlineArt?.[path]||path);
    media.loop=true;
    // file: 开发页直接播放。打包页及服务端用 GainNode，兼容系统接管音量的设备。
    let gain;
    if(window.offlineArt||location.protocol!=='file:'){
      try{
        const ctx=audioCtx ||= new AudioContext();
        const node=ctx.createGain();
        ctx.createMediaElementSource(media).connect(node).connect(ctx.destination);
        gain=node.gain;
      }catch{}
    }
    const item={media,gain,level:0,target:0,frame:0};
    level(item,0);
    players.set(id,item);
    return item;
  }
  function level(item,v){
    item.level=v;
    if(item.gain)item.gain.value=v;
    else item.media.volume=v;
  }
  function blend(item,v,duration){
    if(item.target===v && (v===0?item.media.paused:!item.media.paused) && duration)return;
    cancelAnimationFrame(item.frame);
    item.target=v;
    if(v && item.media.paused)item.media.play().catch(()=>{});
    const initial=item.level, start=performance.now();
    function tick(now){
      const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
      level(item,initial+(v-initial)*t*t*(3-2*t));
      if(t<1)item.frame=requestAnimationFrame(tick);
      else if(!v)item.media.pause();
    }
    tick(start);
  }
  function sync(quick=false){
    if(!started)return;
    const [id,mix]=cue();
    const audible=sound && volume>0 && !document.hidden;
    if(audible && id){
      if(!players.has(id))player(id);
      if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{});
    }
    const duck=document.querySelector('.press-run[open]')?.open;
    for(const [name,item] of players){
      const target=audible && name===id?volume/100*mix*(duck ? .13:1):0;
      blend(item,target,!audible?0:quick?90:duck?350:target?2200:1500);
    }
  }
  function start(){
    if(started)return;
    started=true;
    queueMicrotask(()=>sync());
  }
  document.addEventListener('visibilitychange',()=>sync());
  function panel(){
    const link=(href,name)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${name}</a>`;
    const current=cue()[0];
    modal('配乐',`<div class="music-sheet">
      <label for="music-level">配乐音量 <output>${volume}%</output></label>
      <input type="range" id="music-level" min="0" max="100" value="${volume}">
      <small>${sound?'调到零可单独关闭配乐，保留现场音效。':'游戏已静音。开启声音后，配乐会按这里的音量播放。'}</small>
      <ul>${tracks.map(([id,title,isrc,place])=>`<li class="${current===id?'playing':''}"><span>${place}</span>${link('https://incompetech.com/music/royalty-free/index.html?isrc='+isrc,title)}</li>`).join('')}</ul>
      <small>音乐　Kevin MacLeod（${link('https://incompetech.com/','incompetech.com')}）<br>
      ${link('https://creativecommons.org/licenses/by/4.0/','Creative Commons 署名 4.0 国际许可')}<br>游戏采用原曲选段，调整了音量、频响和淡入淡出，转为 MP3。</small>
    </div>`,'small music-dialog');
    dialog.querySelector('input').oninput=e=>{
      volume=Number(e.target.value);
      dialog.querySelector('output').textContent=volume+'%';
      try{localStorage.setItem(key,String(volume))}catch{}
      sync(true);
    };
  }
  return {sync,start,panel};
})();
