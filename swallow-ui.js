'use strict';
const bookKey='jingbao.swallows.v1',tryKey=bookKey+'.trial';
function arcLoad(key,def){
 try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}
}
const memoryBook=arcLoad(bookKey,{ends:[],cast:[],read:[]});
let trialParent=null,arcAuto=0;
function keepArc(key,obj){
 if(scenePreview)return;
 try{localStorage.setItem(key,JSON.stringify(obj))}catch{localSave=false}
}
function arcTrial(){
 trialParent=s;
 s=secondDayPreview();
 Object.assign(s,{step:9,walk:null,solved:true,seen:[0,1,2],slots:[4,3,1],reaction:0,arc:arcLoad(tryKey,{path:[],beat:0})});
 Object.assign(s.yesterday,{heardReader:true,slots:[3,4,0]});
 leads=secondLeads;atCover=false;draw();
}
function arcCover(){
 stopArc();closeModal();
 if(trialParent){s=trialParent;trialParent=null;leads=s.day===1?firstLeads:secondLeads}
 cover();
}
function arcNow(){
 const a=s.arc,m=arcMemory(),scene=arcScene(a.path,m);
 return {a,m,scene,...arcState(a.path,m)};
}
function arcHistory(a,m){
 return a.path.map((id,i)=>{
   const sc=arcScene(a.path.slice(0,i),m);
   // 旧存档可能没有走过后来新增的追问，仍显示当时选过的那句话。
   let choice=sc.options?.find(o=>o.id===id);
   if(!choice){
     const earlier={quiet:'隐去姓名',plain:'只隐去门牌',walk:'替小满写完信',call:'接周先生过来',take:'先记下吴先生的说法'};
     choice={text:earlier[id]||arcEvidence[id]?.[0]||'继续走访'};
   }
   return {...sc,index:i,choice};
 });
}
function arcImage(art){
 return `<span class="a-pic pic-${art}" aria-hidden="true"></span>`;
}
const arcButton=(id,label,cls='',attr='')=>button('arc-'+id,label,cls,attr);
function arcTools(scene){
 return `<div class="a-top">
  <div class="a-date"><span>${arcDates[scene.day-3]}</span><b>${arcTitles[scene.day-3]}</b>${trialParent?'<small>独立试玩</small>':''}</div>
  <nav>${arcButton('notes',svg('notebook')+'<span>手记</span>','','aria-label="采访手记"')}
   ${arcButton('map',svg('files')+'<span>行迹</span>','','aria-label="浏览和回溯行迹"')}
   ${arcButton('book',svg('newspaper')+'<span>结局簿</span>','','aria-label="结局簿"')}
   ${arcButton('menu',svg('list'),'','aria-label="菜单"')}</nav></div>`;
}
function arcChoice(o,i,type){
 return arcButton('choose:'+o.id,
    (o.art?arcImage(o.art):'')+`<span class="a-copy"><b>${o.text}</b>${o.detail?'<small>'+o.detail+'</small>':''}</span><i>${i+1}</i>`,'a-option '+type);
}
function arcReadKey(scene,a){
 return scene.title+'|'+scene.lines[a.beat]?.[1];
}
// 走过的街角在原地盖章，余下的地点不重新排位。
function routeMap(scene){
  const early=scene.day===3;
  const places=early?
    [['tea','tea','街口茶摊'],['shop','shop','永顺商行'],['school','school','女校门房']]:
    [['yard','school','西院','找代笔人'],['door','father','周家','请周先生认信'],['desk','bag','报馆收发室','分送十三封信']];
  const budget=early?(scene.options.length===3?'日落前可走两处':'日落前还可走一处'):'十三封信';
  const pins=places.map(([id,art,name,act],pos)=>{
    const index=scene.options.findIndex(o=>o.id===id);
    return arcButton('choose:'+id,arcImage(art)+
      `<span class="pin-name">${name}${act?'<small>'+act+'</small>':''}</span>${index<0?'<em>已访</em>':''}`,
      'route-pin place-'+pos,index<0?'disabled':'aria-keyshortcuts="'+(index+1)+'"');
  }).join('');
  return `<section class="street-chart" aria-label="走访地图">
    <svg class="street-grid" viewBox="0 0 1100 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="courts" width="172" height="126" patternUnits="userSpaceOnUse">
          <g fill="#b6986a" fill-opacity=".16" stroke="#826746" stroke-width=".85">
            <path d="M0 0h99v50H0zM106 0h56v50h-56zM0 60h54v52H0zM60 60h102v52H60z"/>
            <path d="M5 5h33v39H5zM45 5h49v39H45zM112 5h44v39h-44zM6 65h42v42H6zM65 65h32v42H65zM104 65h52v42h-52z"/>
            <path fill="#f0dfbc" d="M10 14h22v23H10zM51 16h36v20H51zM120 14h28v24h-28zM12 75h30v25H12zM71 75h20v25H71zM112 75h37v25h-37z"/>
          </g>
        </pattern>
        <path id="lanes" d="M-45 276H316V247H700L754 303H1150M140 -60V670M530 -60V660M887 -40V680M-40 483H1140M321 483V680M695 -60V247"/>
      </defs>
      <g transform="rotate(-6 550 300)">
        <rect x="-200" y="-200" width="1500" height="1000" fill="url(#courts)"/>
        <use href="#lanes" stroke="#795835" stroke-width="32" fill="none"/>
        <use href="#lanes" stroke="#f5e9d1" stroke-width="29" fill="none"/>
        <use href="#lanes" stroke="#977a50" stroke-width="1" stroke-dasharray="2 5" fill="none"/>
        <g font-size="15" letter-spacing="9" fill="#422c17" stroke="#f5e9d1" stroke-width="6" paint-order="stroke">
          <text x="410" y="488">魏染胡同</text>
          <text x="743" y="488">南街</text>
          <text x="304" y="488">街口</text>
        </g>
      </g>
    </svg>
    <div class="route-heading"><h1>${scene.title}</h1><span>${budget}</span></div>
    <div class="route-compass" aria-hidden="true">北<span>✧</span></div>
    ${pins}
    <div class="route-imprint">京報　·　城南走訪圖</div>
    ${scene.lines.length?arcButton('prev','‹　重看上句','route-back'):''}
  </section>`;
}
function renderArc(){
 const {a,m,scene}=arcNow();
 if(scene.lines&&(a.beat>scene.lines.length||scene.options.length===1&&a.beat===scene.lines.length))a.beat=0;
 const end=scene.end!==undefined, narrating=!end&&a.beat<scene.lines.length;
 game.className='serial'+(end?' finale':narrating?' reading':' deciding');
 if(end){
  const variants=arcVariants(a.path,m);
  for(const [key,items] of [['ends',[scene.end]],['cast',variants.map((v,i)=>i*3+v)]]){
   for(const id of items)if(!memoryBook[key].includes(id))memoryBook[key].push(id);
  }
  keepArc(bookKey,memoryBook);
  const [name,art,one,two]=arcEndings[scene.end];
  game.innerHTML=arcImage(art)+arcTools(scene)+`<article class="a-ending"><div class="a-rubric">终章　／　结局 ${String(scene.end+1).padStart(2,'0')}　·　已见 ${memoryBook.ends.length} / 8</div>
  <h1>${name}</h1><p>${one}</p><p>${two}</p>
  <div class="a-actions">${arcButton('portraits','故人后记　'+svg('caret-right'),'a-primary')}${arcButton('map','回看分岔')}${arcButton('home','回到封面')}</div></article>`;
  return;
 }
 if(!narrating && scene.type==='route'){
   stopArc();
   game.classList.add('exploring-map');
   game.innerHTML=arcTools(scene)+routeMap(scene);
   return;
 }
 let content;
 if(narrating){
   const [role,line]=scene.lines[a.beat];
   const read=memoryBook.read.includes(arcReadKey(scene,a));
   content=`<div class="a-talk">
    <div class="a-sub">${arcPlaces[scene.art]}　／　${scene.title}</div>
    <div class="a-speaker"><b>${role}</b><span></span><small>${String(a.beat+1).padStart(2,'0')}　/　${String(scene.lines.length).padStart(2,'0')}</small></div>
    ${arcButton('next','<span aria-live="polite">'+line+'</span><i></i>','a-text')}
    <div class="a-base">${a.beat?arcButton('prev','‹　上一句'):'<span></span>'}
    <span>${read?arcButton('skip','快进已读 '+svg('caret-double-right')):''}${arcButton('auto',arcAuto?'暂停自动阅读':'自动阅读')}<small>轻点对白继续</small></span></div></div>`;
 }else{
   content=`<article class="a-panel">
    <div class="a-rubric">${arcPlaces[scene.art]}　／　第${nums[scene.day-1]}日</div>
    <h1>${scene.title}</h1>
    ${scene.lines.length?'<p class="a-quote">'+scene.lines.at(-1)[1]+'</p>':''}
    <p class="a-ask">${scene.ask}</p>
    <div class="a-options">${scene.options.map((o,i)=>arcChoice(o,i,scene.type)).join('')}</div>
    <div id="arc-hint" role="status"></div>
    ${scene.lines.length?arcButton('prev','‹　重看上句','a-again'):''}
    </article>`;
 }
 game.innerHTML=arcImage(scene.art)+arcTools(scene)+content;
 if(arcAuto&&narrating)scheduleArc();else stopArc();
}
function stopArc(){clearTimeout(arcAuto);arcAuto=0}
function scheduleArc(){
 const {a,scene}=arcNow();stopArc();
 arcAuto=setTimeout(()=>{if(!dialog.open&&!document.hidden)arcAct('next');else stopArc()},1350+scene.lines[a.beat][1].length*132);
}
function noteRead(){
 const {a,scene}=arcNow();
 const key=arcReadKey(scene,a);
 if(!memoryBook.read.includes(key)){memoryBook.read.push(key);keepArc(bookKey,memoryBook)}
}
function showArcBook(title,body){
 modal(title,body,'arc-dialog');
}
function fullStoryMap(){
 const {a,m,scene}=arcNow();
 const map=document.createElement('jingbao-map');
 map.context={day:scene.day,path:a.path.slice(),m,back:arcMap,
   early:[s.yesterday,s].map(issue=>({cases:visitIds(issue),reply:issue.reaction,follow:issue.followKind,result:issue===s?result().ending:null}))};
 dialog.className='map-dialog';
 dialog.replaceChildren(map);
 if(!dialog.open)dialog.showModal();
 map.shadowRoot.getElementById('view').focus({preventScroll:true});
}
function arcMap(){
 const {a,m,scene}=arcNow(),history=arcHistory(a,m);
 const first=[m.first,m.second].map((h,i)=>`<div class="a-earlier">第${nums[i]}日　·　头条　《${esc(h)}》</div>`).join('');
 const days=arcTitles.map((title,i)=>{
  const rows=history.filter(h=>h.day===3+i&&h.options?.length>1);
  const current=scene.day===3+i;
  return `<section class="a-day"><h3>${arcDates[i]}　${title}</h3>
    ${scene.day>=3+i?arcButton('rewind:'+history.filter(h=>h.day<3+i).length,'从此日重读','a-rewind'):'<small>尚未抵达</small>'}
    ${rows.map(r=>arcButton('rewind:'+r.index,
       `<b>${r.title}</b><span>${r.choice.text}</span><small>另有 ${r.options.length-1} 种选择</small>`,'a-node')).join('')}
    ${current?'<strong>◆　'+(scene.end!==undefined?arcEndings[scene.end][0]:scene.title)+'</strong>':''}</section>`;
 }).join('');
 showArcBook('五日行迹',`${arcButton('fullmap','查看完整剧情树　·　含剧透','a-primary')}<p>点已走过的选择可以回溯。两期晚报保留原样。</p>${first}${days}`);
}
function showCast(all){
 const variants=s.arc&&arcScene(s.arc.path,arcMemory()).end!==undefined?arcVariants(s.arc.path,arcMemory()):null;
 const rows=arcCast.map(([name,art,texts],i)=>{
  const open=texts.filter((t,j)=>all?memoryBook.cast.includes(3*i+j):variants?.[i]===j);
  return `<div class="a-entry">${arcImage(art)}<div><b>${name}</b>${open.map(t=>'<p>'+t+'</p>').join('')||'<small>　还没有消息</small>'}</div></div>`;
 }).join('');
 showArcBook(all?'人物册　'+memoryBook.cast.length+' / 24':'故人后记',rows);
}
function showEndBook(){
 const rows=arcEndings.map(([name,art],i)=>memoryBook.ends.includes(i)?
 arcButton('ending:'+i,arcImage(art)+'<b>'+name+'</b>','a-unlocked'):
 `<div class="a-locked">${String(i+1).padStart(2,'0')}　未揭页</div>`).join('');
 showArcBook('结局簿　'+memoryBook.ends.length+' / 8',`<div class="a-shelf">${rows}</div>
  <div class="tools">${arcButton('people','翻看人物册　'+memoryBook.cast.length+' / 24')}${arcButton('close','合上','a-primary')}</div>`);
}

function arcAct(action,id){
 if(arcAuto&&!['auto','next'].includes(action)){stopArc();renderArc()}
 if(action==='book'){showEndBook();return}
 if(action==='people'){showCast(true);return}
 if(action==='close'){closeModal();return}
 if(action==='ending'&&memoryBook.ends.includes(+id)){
   const [name,art,p,q]=arcEndings[+id];
   showArcBook(name,arcImage(art)+'<p>'+p+'</p><p>'+q+'</p>'+arcButton('book','‹　结局簿'));return;
 }
 if(action==='trial'&&atCover){arcTrial();return}
 if(action==='start'&&s.step===9&&!s.arc){s.arc={path:[],beat:0};draw();return}
 if(atCover||!s.arc)return;
 const {a,scene,notes}=arcNow();
 switch(action){
 case 'next':
   if(!scene.lines||a.beat>=scene.lines.length)return;
   noteRead();a.beat++;
   if(a.beat===scene.lines.length&&scene.options.length===1){
     a.path.push(scene.options[0].id);a.beat=0;floorSound('paper');
   }
   break;
 case 'skip':
   if(!scene.lines)return;
   while(a.beat<scene.lines.length&&memoryBook.read.includes(arcReadKey(scene,a)))a.beat++;
   if(a.beat===scene.lines.length&&scene.options.length===1){a.path.push(scene.options[0].id);a.beat=0}
   break;
 case 'prev':a.beat=Math.max(0,a.beat-1);break;
 case 'auto':if(arcAuto)stopArc();else scheduleArc();break;
 case 'choose':{
   if(!scene.options||a.beat!==scene.lines.length||!scene.options.some(o=>o.id===id))return;
   const hints={slip:'吴先生凑近了看。“您这儿说她有个包。可没说她昨儿把包给谁了。”',
    proof:'“您让我再说一遍，我也只能说见过一只包。昨儿谁经手过它，您问过没有？”'};
   if(scene.type==='evidence'&&hints[id]){
     const hint=$('#arc-hint');hint.textContent=hints[id];hint.scrollIntoView({block:'nearest'});return;
   }
   a.path.push(id);a.beat=0;floorSound('paper');break;
 }
 case 'notes':showArcBook('采访手记',!notes.length?'<p>本子刚翻到新的一页。先听周先生把话讲完。</p>':notes.map(id=>{
   const [title,who,copy,art]=arcEvidence[id];
   return `<div class="a-entry">${arcImage(art)}<div><b>${title}</b>　<small>${who}</small><p>${copy}</p></div></div>`;
 }).join(''));return;
 case 'map':arcMap();return;
 case 'fullmap':fullStoryMap();return;
 case 'portraits':showCast(false);return;
 case 'rewind':
   if(!Number.isInteger(+id)||+id<0||+id>a.path.length)return;
   showArcBook('从这里重读？',`<p>这之后的选择会重写。已收集的结局和后记会保留。</p><div class="tools">${arcButton('map','返回行迹')}${arcButton('jump:'+id,'回到这一页','a-primary')}</div>`);return;
 case 'jump':
   if(!dialog.open||!Number.isInteger(+id)||+id<0||+id>a.path.length)return;
   closeModal();a.path.length=+id;a.beat=0;break;
 case 'home':arcCover();return;
 case 'menu':showArcBook('魏染胡同',`<div class="menu-list">
  ${arcButton('close','继续阅读')}${arcButton('map','回溯选择')}${arcButton('notes','翻看手记')}
  ${arcButton('people','人物册')}${arcButton('font',document.documentElement.classList.contains('easy')?'恢复原字体':'切换清晰字体')}
  ${button('music','配乐')}${arcButton('sound',sound?'静音':'开启声音')}${arcButton('history','史实与虚构')}${arcButton('home','返回封面')}</div>
  <small>空格或右方向键翻句，数字键做选择，N 翻手记。${trialParent?'此处单独存档。':'三月十八日起的寻人故事为虚构。'}</small>`);return;
 case 'history':showArcBook('史实与虚构',`<p>一九二六年三月十八日，北京发生“三一八”惨案。请愿群众在执政府门前遭到枪击。</p><p>周家父女、小顺、寻人启事、西院写信处及本篇其他人物经历均属虚构。玩家的选择只改变故事中人物的去向。</p><p><a href="https://cpc.people.com.cn/GB/33837/2533899.html" target="_blank" rel="noopener noreferrer">历史背景资料 · 人民网</a></p>${arcButton('menu','‹　返回菜单')}`);return;
 case 'sound':sound=!sound;save();soundtrack.sync();arcAct('menu');return;
 case 'font':toggleEasy();arcAct('menu');return;
 default:return;
 }
 draw();game.scrollTop=0;
}
function arcKey(evt){
 if(atCover||!s.arc||evt.ctrlKey||evt.altKey||evt.metaKey)return false;
 if(dialog.open)return false;
 const key=evt.key,active=evt.target.closest('button');
 if(active&&['Enter',' '].includes(key))return true;
 const code={ArrowLeft:'prev',ArrowRight:'next',Enter:'next',' ':'next',Escape:'menu',n:'notes',N:'notes'}[key];
 const target=code?game.querySelector('[data-do="arc-'+code+'"]'):game.querySelectorAll('.a-option,.route-pin:not(:disabled)')[Number(key)-1];
 if(target){evt.preventDefault();if(!evt.repeat)target.click()}
 return true;
}
function toggleEasy(){
 const on=document.documentElement.classList.toggle('easy');
 keepArc(bookKey+'.font',on);
}
document.documentElement.classList.toggle('easy',arcLoad(bookKey+'.font',false));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&arcAuto){stopArc();renderArc()}
});
