'use strict';

// 每篇三幅现场图、一幅馆核图。校订图集按左上、右上、左下、右下排列。
const ledgerPanels={};
for(const [file,keys] of Object.entries({
  continuity:['8-1','9-2','9-3','10-1'],
  students:['3-1','4-1','9-1','11-1'],
  neighbors:['5-0','5-2','11-0','11-2']
}))keys.forEach((key,cell)=>{ledgerPanels[key]={file,cell}});
function ledgerArt(series,cell){
  const key=series+'-'+cell, panel=ledgerPanels[key];
  const path='assets/ledger-'+(panel?panel.file+'.png':key+'.jpg');
  return {url:window.offlineArt?.[path]||path,cell:panel?.cell};
}
// 同一格用于目录、核稿、放大和见报，方形缩图也取所选格的正中。
function ledgerPicture({url,cell},alt='',cls=''){
  const pos=cell===undefined?'':` style="--col:${cell%2};--row:${cell>>1}"`;
  return `<span class="ledger-image ${cell===undefined?'':'ledger-quad '}${cls}"${pos}><img src="${url}" alt="${esc(alt)}"></span>`;
}
function ledgerPreview(){
  const [,,question,answer]=firstLeads[3].spots[0];
  return {...fresh(),scene:'',step:2,tutor:-1,firstMark:'？',seen:[0,1],active:0,deskNotes:[0,1,2],questions:{0:{question,answer,source:''}}};
}
// 口信与电话记在采访簿上。只有拆信和查存稿才展示纸件。
function morningArt(issue){
  if(issue.revisiting)return issue.followKind===1?3:0;
  return issue.followKind===0?2:0;
}
const tipBriefs=[
  '掌柜领回了账簿，去茶摊问问认领的经过。',
  '送贺帖的人走错了门，得问清新铺在哪儿。',
  '货单上的时辰，怎么比街坊见到木箱还晚？',
  '街口新贴了收信单，去看看各校怎么回的信。',
  '一位大嫂抱着孩子过了街，去看看她走的那条路。',
  '旧手记找到了，拿来和校样逐字对一对。'
];

// 目录先按走访顺序分稿，每篇内再按现场位置排序。不同稿件可以有同名受访者。
function ledgerSpots(){
  return visitIds().flatMap(id=>(visitState(id)?.seen||[]).slice().sort((a,b)=>a-b)
    .map(spot=>({id,spot})));
}
function ledgerSpotIndex(spot,id=mainId()){
  return ledgerSpots().findIndex(entry=>entry.id===id && entry.spot===spot);
}
function ledgerEntries(past){
  const notes=[];
  const series=(s.day-1)*6;
  if(s.step>=2){
    // 初见对白会随走访次序、玩家回应改变，必须在各自原稿的上下文里还原。
    for(const {id,spot} of ledgerSpots())readVisit(id,()=>{
      const brief=clueLines[s.day][id];
      const [name,line,,answer]=lead().spots[spot];
      const object=isObject(name), question=s.questions[spot];
      // 只在确实记下这句答复后显示细节，不能把预写的追问答案当成自由提问所得。
      const turns=dialogueTurns(question);
      const checked=turns.some(turn=>turn.answer===answer);
      const talk=object?null:walkLines(lead(),spot);
      const reply=s.walkReplies?.[spot] ?? -1;
      const conversation=(talk||[]).flatMap((frame,idx)=>{
        const more=s.walkReplies?.more?.[spot];
        if(talk.extra&&idx===3&&more==null)return [];
        const row=walkLine(frame,spot,reply);
        const chosen=typeof frame[2]==='function'?(more!=null&&frame[2](reply)[more]):Array.isArray(frame[2])&&frame[2][reply];
        return chosen?[row,['王同学',chosen]]:[row];
      });
      const pencil=checked && s.day===1 && id===3 && spot===0;
      notes.push({name,line,spot,object,turns,conversation,pencil,visit:id,topic:lead().title,
        kind:object?'现场物证':lead().retells?.[spot]?'学生转述':'人物口述',art:ledgerArt(series+id,spot),
        brief:checked?brief.detail[spot]:brief.spots[spot]});
    });
    for(const id of s.deskNotes){
      notes.push({deskId:id,name:leads[id].title,line:leads[id].desk[1],kind:'馆内核实',
        brief:clueLines[s.day][id].desk,art:ledgerArt(series+id,3)});
    }
    if(past && s.feedback){
      const first=s.feedback.match(/^[^。！？\n]{1,25}[。！？]/u)?.[0];
      notes.push({name:'读者来信',line:s.feedback,signature:s.letterSignature,source:s.feedbackSource,kind:s.letterSignature?'付印前来信':'读者来信',
        brief:first||'读者给报馆捎来一封信。',art:ledgerArt(12,2)});
    }else if(!past && s.followSaved && s.follow && s.follow!==s.tip){
      notes.push({name:'次日记录',line:s.follow,kind:'走访续记',source:s.followSource,
        brief:tipBriefs[newTipId()],art:ledgerArt(12,morningArt(s))});
    }
  }
  if(s.tip)notes.push({name:'昨日线索',line:s.tip,kind:'上期手记',source:s.yesterday?.followSource,
    brief:tipBriefs[s.tipLead],art:ledgerArt(12,morningArt(s.yesterday))});
  return notes;
}
function ledgerTranscript(note){
  if(note.spot!=null && !note.object){
    const talk=note.conversation.map(([who,words])=>{
      if(who==='王同学')return chatQuestion(words);
      if(who===note.name)return chatAnswer(who,words,reaction(words));
      return `<aside>${esc(words)}</aside>`;
    }).join('');
    const source=note.turns.some(t=>t.source==='AI 生成')?'<small>含 AI 生成对白</small>':'';
    return `<div class="chat-log">${talk}${chatAnswer(note.name,note.line,reaction(note.line))}${chatHistory(note.name,note.turns)}${source}</div>`;
  }
  const line=(label,words,source)=>`<p><b>${esc(label)}</b>${esc(words)}${credit(source)}</p>`;
  const follow=(note.turns||[]).map(t=>line('细查',t.question)+line('所见',t.answer,t.source)).join('');
  return line(note.object?'初看':note.signature||note.name,note.line,note.source)+follow;
}
function ledgerPage(note){
  const field=note.spot!=null;
  const title=field?(note.object?'查阅记录':'回看对话'):'查看原文';
  const review=field?button('clue-review:'+note.spot,svg('magnifying-glass')+'重看特写','note-closeup',
    `data-visit="${note.visit}"`):'';
  const topic=field?`<span class="ledger-topic">${note.topic}</span>`:'';
  const sentence=esc(note.brief).replace(/「[^」]+」/g,match=>'<strong>'+match+'</strong>');
  return `<article class="ledger-page">
    <div class="ledger-caption">${topic}<h3>${note.name}</h3><small>${note.kind}</small></div>
    <button type="button" class="clue-picture" data-do="ledger-zoom" aria-label="放大查看${note.name}插图">
      <span class="ledger-print">${ledgerPicture(note.art,note.name)}${note.pencil?'<em>千人</em>':''}</span><i>${svg('arrows-out')}</i>
    </button>
    <p class="clue-brief" aria-live="polite">${sentence}</p>
    <div class="ledger-tools">
      <details class="clue-records${note.conversation?.length?' walk-log':''}">
        <summary>${svg('book-open')}<span>${title}</span><span>收起记录</span>${svg('caret-down')}</summary>
        <div class="ledger-transcript" tabindex="0">${ledgerTranscript(note)}</div>
      </details>${review}
    </div>
  </article>`;
}

function showNotes(idx=0,past=false){
  if(past && !s.yesterday)return;
  const entries=past?readIssue(s.yesterday,()=>ledgerEntries(true)):ledgerEntries(false);
  const day=past?1:s.day;
  const count=entries.length;
  const title=past?'昨日手记':'线索本';
  const unread=past?[]:unreadDesk();
  const links=past?button('notes','今日线索')+button('yesterday-read','昨日成报'):
    (unread.length?button('clue-desk',svg('envelope-open')+'馆内来稿 '+unread.length):'')+
    (s.yesterday?button('yesterday-notes',svg('archive')+'昨日手记'):'');
  const heading=title+`<small>${dayNames[day]}</small>`;
  if(!count){
    if(unread.length)return showIncoming(unread[0]);
    const line=s.firstMark?'胡同里传的「上千人报名」，还得去问个明白。':'听过口述或看过物证，点「想一想」，再点「记入线索本」。';
    modal(heading,`<div class="ledger-empty">${ledgerPicture(ledgerArt(12,0))}<h3>王同学的手记</h3><p>${line}</p></div>`,'field-ledger ledger-blank');
    return;
  }
  const selected=Math.min(Math.max(idx,0),count-1);
  const index=entries.map((note,i)=>button('note:'+i,
    `${ledgerPicture(note.art)}<span>${note.name}${note.topic?`<small class="ledger-source">${note.topic}</small>`:`<small>${note.kind}</small>`}</span>${svg('caret-right')}`,
    'note-item'+(i===selected?' picked':''),`aria-pressed="${i===selected}"`)).join('');
  const turn=(delta,label,icon)=>iconBtn('note:'+((selected+delta+count)%count),icon,label);
  const paging=count>1?turn(-1,'上一条','caret-left')+turn(1,'下一条','caret-right'):'';
  const oldList=dialog.querySelector('.ledger-list');
  const same=oldList && dialog.classList.contains('ledger-past')===past;
  const oldTop=same?oldList.scrollTop:0,oldLeft=same?oldList.scrollLeft:0;
  modal(heading,`<div class="field-book ledger-spread">
    <section class="ledger-nav" aria-label="线索目录">
      <div class="ledger-pager"><h3>目录</h3>${paging}</div>
      <div class="ledger-list">${index}</div>
    </section>${ledgerPage(entries[selected])}
  </div>`,'field-ledger ledger-dialog'+(past?' ledger-past':''));
  if(links)dialog.querySelector('.dialog-head h2').insertAdjacentHTML('afterend','<div class="ledger-links">'+links+'</div>');
  const list=dialog.querySelector('.ledger-list'), item=list.querySelector('.picked');
  list.scrollTop=oldTop;list.scrollLeft=oldLeft;
  item.focus({preventScroll:true});
  item.scrollIntoView({block:'nearest',inline:'nearest'});
}

function ledgerZoom(){
  const image=dialog.querySelector('.clue-picture .ledger-image');
  if(!image)return;
  const zoom=dialog.querySelector('.ledger-zoom');
  if(zoom){
    zoom.remove();
    dialog.querySelector('.dialog-sheet').inert=false;
    image.closest('button').focus({preventScroll:true});
    return;
  }
  dialog.querySelector('.dialog-sheet').inert=true;
  dialog.insertAdjacentHTML('beforeend',button('ledger-zoom',svg('x'),'ledger-zoom','aria-label="收起插图"'));
  const viewer=dialog.querySelector('.ledger-zoom');
  viewer.prepend(image.parentElement.cloneNode(true));
  viewer.focus({preventScroll:true});
}
function ledgerKey(evt){
  if(!dialog.open || !dialog.classList.contains('ledger-dialog') || evt.ctrlKey || evt.altKey || evt.metaKey)return false;
  if(dialog.querySelector('.ledger-zoom')){
    if(evt.key==='Escape'){evt.preventDefault();ledgerZoom()}
    return true;
  }
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(evt.key))return false;
  if(evt.target.closest('.ledger-transcript'))return false;
  const items=dialog.querySelectorAll('.ledger-list .note-item');
  const i=Array.from(items).findIndex(item=>item.classList.contains('picked'));
  const d=evt.key==='ArrowLeft'||evt.key==='ArrowUp'?-1:1;
  evt.preventDefault();
  items[(i+d+items.length)%items.length].click();
  return true;
}
