'use strict';

// 显示本期真实版位。印前先取回两张画，慢网不阻止刊发和读信。
const pressArt=['assets/press-room.png','assets/paper-route.png'];
let pressPictures;
function preparePress(){
  if(pressPictures)return;
  pressPictures=pressArt.map(path=>{
    const image=new Image();
    image.src=window.offlineArt?.[path]||path;
    image.decode().catch(()=>{});
    return image;
  });
}
function pressEditorNote(){
  const slot=s.slots.indexOf(featureId());
  const line=s.reaction===1?
    '集会稿没上版。等学生来问，这话得咱们自己当面说。':
    s.reaction===2?(s.day===1?'明早别睡过头，今儿答应了再查的。今晚先照这张印？':'明儿来查手记的人，我领到你桌前。今晚就照这张印？'):
    slot===0?
    (s.day===2 && s.tipLead===featureId()?'早上送来的信儿，晚上就上了头条。你来喊开机吧。':'头条是你跑来的。看准了，朝楼下喊一声。'):
    slot>0?'小王，你跑的稿子放在'+slotNames[slot]+'了。再看一眼，没错就送下楼。':
    '小王，你跑的稿子，今晚先压下了。就照这三篇出报，定了吗？';
  return `<div class="press-editor">${fieldPortrait('带教记者')}<div><strong>带教记者</strong><p>${line}${lineMark(line,slot===0 && s.reaction!==1?'微笑':'认真')}</p></div></div>`;
}


// 以报馆为起点的街巷示意图。线路远近跟随本期传播度，不改变销量和结局。
function deliveryMap(reach){
  const roads=[
    ['茶摊',94,199,'M230 174 H180 V199 H94',0],
    ['书铺',336,91,'M230 174 V124 H295 V91 H336',-8],
    ['学堂',140,64,'M230 174 H180 V104 H140 V64',-7],
    ['前门',418,150,'M230 174 H363 V150 H418',-7],
    ['车站',340,263,'M230 174 V232 H285 V263 H340',0]
  ].slice(0,reach>=82?5:reach>=70?4:3);
  const paths=roads.map(([name,x,y,d,dy],i)=>{
    const delay=3450+i*375;
    return `<g style="--send:${delay}ms;--arrive:${delay+575}ms">
      <path class="pr-track" d="${d}" pathLength="1"/>
      <circle class="pr-rider" r="6" style="offset-path:path('${d}')"/>
      <g transform="translate(${x} ${y})">
        <g class="pr-stop">
          <circle r="9" fill="#ffedc2" stroke="#9d2816" stroke-width="3"/><circle r="4.5" fill="#9d2816"/>
          <g transform="translate(0 ${dy?dy-24:30}) rotate(${i%2?3:-3})">
            <rect x="-33" y="-17" width="66" height="34" rx="2" fill="#f6e1b9" stroke="#893017" stroke-width="1.4"/>
            <text y="9">${name}</text>
          </g>
        </g>
      </g>
    </g>`;
  }).join('');
  return `<div class="pr-map"><svg viewBox="0 0 500 335" role="img" aria-label="晚报从京报馆送往${roads.map(r=>r[0]).join('、')}">
    <defs>
      <pattern id="pr-lanes" width="88" height="73" patternUnits="userSpaceOnUse">
        <path fill="none" stroke="#765032" d="M1 1H87V72H1ZM1 16H68V1M19 16V30H87M41 30V72M41 48H73V72M1 59H19V35M51 48V37M58 48V39"/>
        <path fill="none" stroke="#624028" stroke-width="3" d="M5 5H21M30 5H65M5 20H14M23 25H48M46 34H82M22 68H36M76 54V69M63 61V70M5 53V29"/>
      </pattern>
    </defs>
    <g opacity=".36" fill="none" stroke="#805a37">
      <rect x="16" y="15" width="468" height="305" fill="url(#pr-lanes)" opacity=".64"/>
      <path d="M21 70H180V309M40 201H185M15 146H418V303M48 124H441M295 20V232M28 262H465M24 174H475M230 20V311M363 16V290M180 104H112V36M58 235H464" stroke-width="7" stroke="#f5ddad"/>
      <path d="M19 76H177V315M17 198H177M16 143H421V314M48 120H449M299 23V228M22 267H465M19 170H470M234 25V315M367 19V305M176 100H110V31M28 240H463" stroke-width="1.2"/>
      <path d="M15 280Q98 244 151 288T285 294T428 280L484 267" stroke="#9a764f" stroke-width="10"/>
      <path d="M15 280Q98 244 151 288T285 294T428 280L484 267" stroke="#fbebce" stroke-width="7"/>
      <path d="M18 57H487M20 60H477" stroke-width="2"/>
      <path d="M19 52H485" stroke-dasharray="6 3" stroke-width="5"/>
    </g>
    <g stroke="#55351e" stroke-width="1.8" fill="none" transform="translate(54 62)">
      <circle r="19"/><path d="M0 -26V26M-26 0H26M-6 0L0-25 6 0 0 16Z" fill="#452e1c"/>
      <path d="M-4 0L0 15 4 0" fill="#efd1a2"/>
    </g>
    <g text-anchor="middle" font-family="var(--title)" font-size="26" fill="#732112">
      ${paths}
      <g transform="translate(230 174)"><circle r="10" fill="#9a2316" stroke="#ffe3b8" stroke-width="3"/>
        <path d="M-52 17H-8L0 7 8 17H52V54H-52Z" fill="#912618"/><text y="45" fill="#fff3d8" font-size="28">京報館</text></g>
    </g>
  </svg></div>`;
}

function pressScenes(){
  const copy=newspaper(), {reach}=issueScore();
  const headline=article(s.slots[0])[0].replace(/[。！？]$/,'');
  const sheets=[-.8,.9,-1.6,.55,-.25,.19].map((angle,i)=>
    `<div class="pr-batch" style="--out:${235+420*i}ms;--yaw:${angle}deg;--pile:${(5-i)*.78+3}%">${copy}</div>`).join('');
  const chapter=label=>`<h2 class="pr-title"><span class="seal">京報</span>${label}</h2>`;
  const call=(who,line)=>`<div class="pr-call"><b>${who}</b><p>${esc(line)}</p></div>`;
  return `<div class="pr-stage">
    <section class="pr-shop">
      <div class="pr-machine" aria-hidden="true">
        <div class="pr-roller"></div>
        <div class="pr-tray">${sheets}</div>
      </div>
      ${chapter('开机付印')}
      ${call('印刷师傅',s.day===1?'小王，头一份给你留着！':'小王，照老规矩，头一份是你的！')}
    </section>
    <section class="pr-city">
      ${chapter('晚报出街')}
      ${deliveryMap(reach)}
      ${call('卖报人','卖报喽！'+headline+'！')}
    </section>
    <span class="pr-dust" aria-hidden="true"></span>
    <div class="pr-actions">
      ${iconBtn('press-sound',sound?'speaker-high':'speaker-slash',sound?'静音':'开启声音')}
      <button type="button" class="pr-skip">跳过${svg('caret-double-right')}</button>
    </div>
  </div>
  <div class="pr-return" aria-hidden="true">${copy}</div>`;
}


// 只在开机确认或成报页重播时播放。短片独立于 draw()，重绘不会令印刷机重转。
function startPressRun(onMute){
  if(!$('.ed-print')||$('.press-run'))return;
  preparePress();
  const run=document.createElement('dialog');
  run.className='press-run';
  run.setAttribute('aria-label','京报晚刊付印与送报');
  run.innerHTML=pressScenes();
  document.body.append(run);
  const paper=run.querySelector('.pr-return'), mute=run.querySelector('[data-do="press-sound"]');
  let stopAudio=()=>{}, revealTimer, endTimer;
  function placePaper(){
    const page=$('.ed-print .ed-folio');
    if(!page)return;
    const box=page.getBoundingClientRect(),width=page.offsetWidth;
    paper.style.width=width+'px';
    paper.style.left=box.left+(box.width-width)/2+'px';
    paper.style.top=box.top+(box.height-page.offsetHeight)/2+'px';
  }
  function reveal(){
    const stamp=$('.ed-print .ed-rating');
    if(!stamp)return;
    placePaper();
    editionPrintedAt=performance.now();
    stamp.style.animationDelay='0ms';
    stamp.classList.add('ed-strike');
    cancelAnimationFrame(editionFrame);
    editionCount();
  }
  function finish(skip=true){
    if(!run.isConnected)return;
    clearTimeout(revealTimer);
    clearTimeout(endTimer);
    window.removeEventListener('resize',placePaper);
    document.removeEventListener('visibilitychange',onVisibility);
    stopAudio();
    run.close();
    run.remove();soundtrack.sync();
    if(skip){
      editionPrintedAt=-Infinity;
      cancelAnimationFrame(editionFrame);
      $('.ed-print .ed-rating')?.classList.remove('ed-strike');
      editionCount();
    }
  }
  function onVisibility(){if(document.hidden)finish()}
  function cue(offset=0){
    try{stopAudio=startPressAudio(offset)}catch{/* 没有音频设备时照常出报。 */}
  }
  run.addEventListener('click',event=>event.stopPropagation());
  run.querySelector('.pr-skip').onclick=()=>finish();
  run.oncancel=e=>{e.preventDefault();finish()};
  mute.onclick=()=>{
    sound=!sound;soundtrack.sync();
    if(typeof onMute==='function')onMute();
    else {save();$('header nav').innerHTML=gameTools()}
    mute.innerHTML=svg(sound?'speaker-high':'speaker-slash');
    mute.title=sound?'静音':'开启声音';
    mute.setAttribute('aria-label',mute.title);
    if(sound){play();cue((performance.now()-start)/1000)}
    else stopAudio();
  };
  // 重播前把桌面移回报纸的落点，小屏也能看清最后一张。
  const stage=$('.ed-print').closest('.ix-stage');
  if(stage)stage.scrollTop=0;
  if($('.ed-print .ed-folio').getBoundingClientRect().top<0){game.scrollTop=0;window.scrollTo(0,0)}
  run.showModal();soundtrack.sync();
  placePaper();
  const start=performance.now();
  cue();
  window.addEventListener('resize',placePaper);
  document.addEventListener('visibilitychange',onVisibility);
  revealTimer=setTimeout(reveal,6290);
  endTimer=setTimeout(()=>finish(false),7180);
}

