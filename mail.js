'use strict';

// 当天只有一封原信。换版时保留来信与口信，另请编辑在新清样上落笔。
function prepareLetter(){
  if(!s.letterSignature){
    const {letter,signature}=pressMail();
    s.letterDraft=letter;
    s.letterSignature=signature;
  }
  // 旧的启动器只会生成读过成报后的回信，沿用当前的印前原信。
  if(!s.feedback && (!ai || !prepressLetters))useOriginalLetter();
}
function useOriginalLetter(){
  cancelRequest('scene');
  s.feedback=s.letterDraft;
  s.feedbackSource='本地剧情';
}
async function fetchLetter(){
  const reply=await narration('feedback',{日期:dayNames[s.day],来信原稿:s.letterDraft,署名:s.letterSignature,
    写信情境:'今晚的报纸还没印。街坊没见过清样，想托报馆捎个话。按原信写正文，保留原意。'});
  if(!reply || s.step!==7 || s.feedback)return;
  const text=reply.text?.trim();
  if(text && text.length<=80 && !/读了贵报|看了贵报|出街后|刊登了|读罢|读过贵报|今日报上|读了《/.test(text)){
    s.feedback=text;s.feedbackSource=reply.source;
  }else useOriginalLetter();
  // 不要在玩家拿起电话、查看笔记时重绘场景。
  if(s.voice===0 && !s.scene && !inNewsfloor() && !watchingFilm())draw();
  else save();
}

function needsWithdrawal(){
  return !s.legacyPrinted && s.reaction===1 && printed(3);
}
function pickSubstitute(){
  const place=slotNames[s.slots.indexOf(3)];
  const choices=deckIds().filter(id=>!printed(id)).map(id=>button('substitute:'+id,
    '<small>'+beatTag(id)+'</small>'+esc(article(id)[0])+svg('caret-right'))).join('');
  modal('换下《'+leads[3].title+'》',`<p>电话里应了人家，${place}就得另挑一篇。换好后还能再改。</p>
    <div class="menu-list substitutes">${choices}</div>
    <div class="tools">${backBtn('close','重选答复')}${button('revise','自己排版','back')}</div>`,'small');
}
const readyToPrint=()=>s.step===7 && !s.scene && !s.legacyPrinted && s.phoneAnswered && [0,1,2].includes(s.reaction);
function mailAction(action,n){
  if(action==='pressure'){
    if(s.step!==5 || !fullySet())return true;
    if(!s.nightIntro){s.nightIntro=true;s.scene='night';floorSound('phone')}
    setStep(7);
    return true;
  }
  if(s.step!==7 || s.scene)return false;
  switch(action){
    case 'voice':
      if(s.legacyPrinted || ![0,1,2,3].includes(n) || n===s.voice)return true;
      s.voice=n;
      if(n!==3 || !s.phoneAnswered)floorSound(n===3?'phone':'paper');
      break;
    case 'pick-up':
      if(s.voice!==3 || s.phoneAnswered)return true;
      s.phoneAnswered=true;
      break;
    case 'respond':
      if(!s.phoneAnswered || s.voice!==3 || ![0,1,2].includes(n))return true;
      s.reaction=n;s.revisiting=n===2;
      break;
    case 'archive-call':
      if(s.legacyPrinted && s.reaction>=0)setStep(s.day===1?8:9);
      return true;
    case 'use-letter':
      if(s.legacyPrinted || s.feedback)return true;
      useOriginalLetter();
      break;
    case 'revise':
      if(s.legacyPrinted)return true;
      if(!s.feedback)useOriginalLetter();
      setStep(5);
      return true;
    case 'print':
      if(readyToPrint()){
        if(needsWithdrawal())pickSubstitute();else printConfirmation();
      }
      return true;
    case 'substitute':
      if(!readyToPrint()||!needsWithdrawal()||!dialog.open||!deckIds().includes(n)||printed(n))return true;
      s.slot=s.slots.indexOf(3);editionPlace(n);
      printConfirmation();
      return true;
    case 'publish':
      if(needsWithdrawal() || !readyToPrint() || !fullySet() || !dialog.open || !dialog.classList.contains('ed-confirm'))return true;
      if(!s.feedback)useOriginalLetter();
      editionPrintedAt=-Infinity;
      setStep(6);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)startPressRun();
      return true;
    default:return false;
  }
  const keyboard=document.activeElement?.matches(':focus-visible');
  draw();
  if(keyboard){
    const focus=action==='pick-up'?'respond:0':action==='use-letter'?'voice:0':action+':'+n;
    game.querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
  }
  return true;
}

function readerSheet(){
  const line=s.feedback?'<p>'+esc(s.feedback)+'</p>':
    '<div class="mail-wait" role="status">正在展开来信……'+button('use-letter','直接读原信','back')+'</div>';
  return `<article class="mail-letter">
    <div class="mail-stamp" aria-hidden="true">京報館<span>收訖</span></div>
    <h2>京报馆诸位先生</h2>
    ${line}
    <div class="mail-by">${esc(s.letterSignature)}<small>${dayNames[s.day]}</small></div>
    ${s.feedbackSource==='AI 生成'?credit(s.feedbackSource):''}
  </article>`;
}
function studentSlip(line){
  return `<article class="mail-note">
    <span class="mail-clip" aria-hidden="true"></span>
    <div><h2>小王先生，</h2><p>${esc(line)}</p><p class="mail-sign">学生代表　留</p></div>
  </article>`;
}
function editorProof(line){
  const rows=s.slots.map((id,i)=>`<div><b>${slotNames[i]}</b><span>${esc(article(id)[0])}</span></div>`).join('');
  return `<article class="mail-proof">
    <h2><b>京報</b>　${dayNames[s.day]} 晚刊<span>待校</span></h2>
    <div class="mail-rows">${rows}</div>
    <p>${esc(line)}</p>
    <div class="mail-sign">值班编辑</div>
  </article>`;
}
function deskCall(line){
  if(!s.phoneAnswered)return `<article class="mail-line mail-ringing">
    <div class="mail-bell" aria-hidden="true">${svg('bell')}</div>
    <h2>报馆来电</h2>
    <p>“喂？请接编辑室。”</p>
    <small>接线员说，对方不肯留姓名。</small>
    ${nextBtn('pick-up','接起听筒')}
  </article>`;
  const responses=['这事儿，您替报馆做不了主。','好，今晚不登这条。',s.day===1?'我明儿再跑一趟，问清了再说。':'有疑处，明儿来馆里翻我的本子。'];
  const options=responseNames().map((label,i)=>button('respond:'+i,
    '<b>'+label+'</b><span>'+responses[i]+'</span>'+(s.reaction===i?svg('check'):''),
    'mail-answer','aria-pressed="'+(s.reaction===i)+'"')).join('');
  return `<article class="mail-line">
    <h2>匿名来电 <small>${s.reaction<0?'通话中':'还没挂断 · 可改口'}</small></h2>
    <p>“${esc(line)}”</p>
    <div class="mail-options" role="group" aria-label="选择你的答复">${options}</div>
  </article>`;
}
function pressure(){
  if(s.legacyPrinted)return `<section class="mail-archive">
    <p>本期晚报已出街，值班簿上还差一条答复。</p>
    ${deskCall('喂，京报馆吗？今天的晚报我看过了。往后别再登各校的消息了，能答应吗？')}
    ${s.reaction>=0?nextBtn('archive-call',s.day===1?'转到次晨':'查看结局'):''}
  </section>`;
  const {student,editor,call}=pressMail(),idx=s.voice;
  const labels=['读者来信','学生留言','编辑批注',s.phoneAnswered?'通话记录':'报馆来电'];
  const objects=labels.map((label,i)=>button(i===3 && idx===3 && !s.phoneAnswered?'pick-up':'voice:'+i,
    '<span class="mail-object obj-'+i+'" aria-hidden="true"></span><span class="mail-tag">'+label+'</span>',
    'mail-prop',i===3 && idx===3 && !s.phoneAnswered?'aria-label="拿起电话"':'aria-pressed="'+(idx===i)+'"')).join('');
  const view=[readerSheet,()=>studentSlip(student),()=>editorProof(editor),()=>deskCall(call)][idx]();
  const concerns=['写信的人还在等今晚这份报。',
    s.day===1?'学生盼着报馆帮忙传信':'学生还在为明早的集会奔忙',
    '按批注核对清样，付印前仍可改版',
    s.reaction<0?'电话那头等着你回话':needsWithdrawal()?'集会稿还在'+slotNames[s.slots.indexOf(3)]+'，得换一篇':s.reaction===1?'清样上已没有集会稿':s.reaction===2?(s.day===1?'明早接着查，今晚的稿照旧':'明日可来馆里查阅手记'):'版面由你定，开机前还能改'];
  const hint=idx===3&&!s.phoneAnswered?'桌上的电话还在响':concerns[idx];
  const forward=idx<3?nextBtn('voice:'+(idx+1),['读学生留言','看编辑批注',s.phoneAnswered?'查看答复':'去接电话'][idx]):
    readyToPrint()?nextBtn('print',needsWithdrawal()?'挑稿替换':'确认付印'):'';
  return `<section class="mail-room${idx===3?' by-phone':''}${s.phoneAnswered?' picked':''}" aria-label="付印前的案头">
    <div class="mail-items" role="group" aria-label="桌上的来信、留言、批注和电话">${objects}</div>
    <div class="mail-read" aria-live="polite">${view}</div>
    <div class="mail-controls">${backBtn('revise','返回改版')}
      <span>${hint}</span>
      ${forward}
    </div>
  </section>`;
}
