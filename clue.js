'use strict';

function walkCloseup(name,beat,mood){
  return `<div class="walk-portrait${beat===0?' arriving':''}" aria-hidden="true">
    <div class="clue-photo">${castImage(name,mood)}</div></div>`;
}

// 物证留在走访现场。翻句只更新下方沿用的纸质对白，特写和取景不动。
function clueScene({name,kind,art,words,thought,mode,source='',actions,extra='',meta,closeLabel='回到现场',thinking=false}){
  dialog.className='clue-dialog clue-still';
  dialog.innerHTML=`<section class="dialog-sheet clue-scene field-bar">
    <div class="clue-top">
      <div class="scene-head"><h1 id="modal-title"><span class="seal">${kind}</span>${esc(name)}</h1></div>
      <div class="clue-nav">${backBtn('clue-reread','上一句')}${extra}${iconBtn('close','x',closeLabel,'round')}</div>
    </div>
    <div class="clue-focus"><div class="clue-photo">${art}</div></div>
    <section class="speech field-speech clue-voice" aria-live="polite" aria-atomic="true"></section>
  </section>`;
  const card=dialog.querySelector('.clue-scene');
  Object.assign(card.dataset,{story:s.day+'-'+mainId(),...meta});
  const talk=card.querySelector('.clue-voice');
  const read=reflect=>{
    card.dataset.thinking=reflect?'1':'0';
    talk.innerHTML=`${speakingPortrait('实习记者',{mood:reflect?'回想':'认真'})}
      <div class="speaker">王同学 · ${reflect?'心声':mode}</div>
      <p class="clue-words" tabindex="-1">${esc(reflect?thought:words)}${reflect?'':credit(source)}</p>
      <div class="speech-actions clue-controls">${reflect?actions:lineNext('clue-think','想一想')}</div>`;
    if(dialog.open)talk.querySelector('p').focus({preventScroll:true});
  };
  card.showThought=read;
  read(thinking);
  if(!dialog.open)dialog.showModal();
  talk.querySelector('p').focus({preventScroll:true});
}

// 人物口述沿用采访纸页。原话和观察在同一页，追问与落笔都可直接操作。
function witnessPage(i,onsite,archived,deep){
  const [person,line,,answer]=lead().spots[i];
  const pending=onsite && s.pendingAnswers[i], record=pending||s.questions[i];
  const recorded=s.seen.includes(i);
  const detail=deep && record;
  const words=detail?record.answer:line;
  const feeling=reaction(words,detail?record.mood:undefined);
  const thought=!detail?fieldSightings[s.day][mainId()][i]:
    words===answer?clueLines[s.day][mainId()].detail[i]:'这句话得照原样记，连我刚才怎么问的也写上。';
  let follow='';
  if(onsite){
    const label=record?'接着聊':'再问一句';
    follow=button('clue-question',`<span>${svg('chats')}${label}</span>${ai?`<small>可自己输入问题</small>`:''}`,'ink red clue-ask');
  }else if(record){
    follow=detail?backBtn('clue-base','回看原话'):button('clue-detail',svg('chats')+'查看答复','back');
  }
  const file=archived?button('clue-return',svg('notebook')+'返回手记','back clue-book'):
    onsite && (!recorded || pending)?button('clue-save',svg('notebook')+(recorded?'补记到线索本':'记入线索本'),'back clue-book'):
    button('note:'+fieldNoteIndex(i),svg('notebook')+'翻看线索本','back clue-book');
  dialog.className='clue-dialog witness-dialog';
  dialog.innerHTML=`<section class="paper dialog-sheet clue-scene" data-story="${s.day}-${mainId()}" data-index="${i}" data-deep="${pending||detail?1:0}">
    <div class="clue-photo">${castImage(person,feeling.mood)}</div>
    <div class="dialog-head"><h2 id="modal-title" tabindex="-1"><span class="seal">${!detail && lead().retells?.[i]?'转述':'口述'}</span>${esc(person)}</h2>${iconBtn('close','x','关闭')}</div>
    <div class="clue-prose" tabindex="0">
      <p>${esc(spokenLine(person,words))}${expressionMark(feeling)}${detail?credit(record.source):''}</p>
      <details open><summary>${svg('caret-right')}我留意到的事</summary><p>${esc(thought)}</p></details>
    </div>
    <div class="clue-controls">${follow}${file}</div>
  </section>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('#modal-title').focus({preventScroll:true});
}

function clueIllustration(series,spot){
  return ledgerPicture(ledgerArt(series,spot),'','clue-letter');
}
function showClue(i,deep=false,thinking=false,archived=false){
  const [name,line,question,answer]=lead().spots[i];
  const onsite=!archived && s.step===2 && !s.walk && !s.scene;
  if(!isObject(name))return witnessPage(i,onsite,archived,deep);
  const recorded=s.seen.includes(i), addition=s.questions[i];
  const detail=deep && (addition || (onsite && {question,answer,source:''}));
  const controls=[];
  if(detail)controls.push(backBtn('clue-base','回看原物'));
  else if(addition || onsite){
    const label=addition?'查验记录':name==='街头告示'?(s.day===1?'细查纸角':'细查小字'):'细查';
    controls.push(button('clue-detail',svg('magnifying-glass')+label,'back'));
  }
  if(archived){
    controls.push(button('clue-return',svg('notebook')+'返回手记','ink red'));
  }else if(onsite && (detail?!addition:!recorded)){
    controls.push(button('clue-save',svg('notebook')+(recorded?'补记到线索本':'记入线索本'),'ink red'));
  }else{
    controls.push(button('note:'+fieldNoteIndex(i),svg('notebook')+'翻看线索本','ink red'));
  }
  clueScene({name,kind:'物证',art:detailObjectArt(i,!!detail),words:detail?detail.answer:line,
    thought:detail?detailThoughts[s.day][mainId()]:fieldSightings[s.day][mainId()][i],
    mode:detail?'细查':'观察',actions:controls.join(''),extra:detail?backBtn('clue-base','初看'):'',
    meta:{index:i,deep:detail?'1':'0'},closeLabel:onsite?'回到现场':'收起特写',thinking});
}

// 旧稿与昨日手记只读。细查和回看也按原先的日期、稿件、现场编号重新取景。
function reviewLedgerClue(id,i,past,deep=false,thinking=false){
  const issue=past?s.yesterday:s;
  if(!issue || !visitState(id,issue)?.seen.includes(i))return;
  if(!past && id===mainId())return showClue(i);
  const page=readIssue(issue,()=>ledgerSpotIndex(i,id));
  if(page<0)return;
  readIssue(issue,()=>readVisit(id,()=>showClue(i,deep,thinking,true)));
  const card=dialog.querySelector('.clue-scene');
  card.ledgerAction=action=>{
    if(action==='clue-return')return showNotes(page,past);
    if(action==='clue-think'||action==='clue-reread')return card.showThought?.(action==='clue-think');
    if(action==='clue-detail'||action==='clue-base')reviewLedgerClue(id,i,past,action==='clue-detail',action==='clue-base');
  };
}

// 派稿只决定报馆核实哪些材料。读过并确认的来稿才计入个人手记。
function unreadDesk(){
  return s.step<2?[]:deskIds().filter(id=>!s.deskNotes.includes(id));
}
function showIncoming(id){
  const morning=id===-1, unread=unreadDesk();
  if(morning ? (s.step!==8 || !s.follow || s.followSaved) : !unread.includes(id))return;
  const name=morning?followTypes()[s.followKind]:leads[id].title;
  const art=morning?clueIllustration(12,morningArt(s)):clueIllustration((s.day-1)*6+id,3);
  const words=morning?s.follow:leads[id].desk[1];
  const thought=morning?tipBriefs[newTipId()]:deskSightings[s.day][id];
  const extra=!morning && unread.length>1?
    button('clue-desk:'+unread[(unread.indexOf(id)+1)%unread.length],'下一份'+svg('caret-right'),'back'):'';
  clueScene({name,kind:morning?'次晨':'馆核',art,words,thought,mode:morning?'手记':'读稿',
    source:morning?s.followSource:'',extra,closeLabel:'稍后再记',meta:{incoming:id},
    actions:button('clue-save',svg('notebook')+'记入线索本','ink red')});
}
function saveIncoming(id){
  if(id===-1){
    if(s.step!==8 || !s.follow || s.followSaved)return;
    s.followSaved=true;
    closeModal();
    draw();
    toast('已记入线索本 · '+secondLeads[newTipId()].title);
    return;
  }
  if(!unreadDesk().includes(id))return;
  s.deskNotes.push(id);
  draw();
  showNotes(ledgerEntries(false).findIndex(entry=>entry.deskId===id));
}
function clueAction(action,n){
  if(action==='clue-morning')return showIncoming(-1);
  if(action==='clue-desk')return showIncoming(Number.isInteger(n)?n:unreadDesk()[0]);
  if(!dialog.open)return;
  if(action==='clue-review'){
    const link=dialog.querySelector('.note-closeup[data-visit]');
    if(link && link.dataset.do==='clue-review:'+n)
      reviewLedgerClue(Number(link.dataset.visit),n,dialog.classList.contains('ledger-past'));
    return;
  }
  const card=dialog.querySelector(':is(.clue-dialog,.face-dialog) .dialog-sheet');
  if(card?.ledgerAction)return card.ledgerAction(action);
  if(!card || card.dataset.story!==s.day+'-'+mainId())return;
  if(action==='clue-think'||action==='clue-reread')return card.showThought?.(action==='clue-think');
  if(action==='clue-save' && !card.querySelector('[data-do="clue-save"]'))return;
  if(card.dataset.incoming!==undefined){
    if(action==='clue-save')saveIncoming(Number(card.dataset.incoming));
    return;
  }
  const i=Number(card.dataset.index), deep=card.dataset.deep==='1';
  if(action==='clue-base')return showClue(i,false,deep || dialog.classList.contains('face-dialog'));
  if(action==='clue-detail')return showClue(i,true);
  if(s.step!==2 || s.walk || s.scene)return;
  if(action==='clue-question' && !isObject(lead().spots[i][0]))return ask({},i);
  if(action!=='clue-save')return;
  const [name,,question,answer]=lead().spots[i];
  const recorded=s.seen.includes(i);
  if(deep){
    const entry=isObject(name)?{question,answer,source:''}:s.pendingAnswers[i];
    if(!entry || (isObject(name) && s.questions[i]))return;
    s.questions[i]=entry;
    delete s.pendingAnswers[i];
  }
  if(!recorded)s.seen.push(i);
  s.active=i;
  closeModal();
  floorSound('paper');
  draw();
  const extra=deep && !recorded?(isObject(name)?'（含细查）':'（含追问）'):'';
  toast((recorded?'已补记':'已记入线索本')+' · '+name+extra);
}
