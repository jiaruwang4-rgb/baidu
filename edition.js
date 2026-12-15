'use strict';

const editionStamp = text => `<span class="ed-seal">${esc(text)}</span>`;
let editionPrintedAt = -Infinity, editionFrame;

// 同稿不能重登。移入一篇已经上版的稿件，原版位接收移出的稿件。
function editionSlots(slots,index,id){
  const next=slots.slice(), from=slots.indexOf(id);
  if(id>=0 && from>=0) next[from]=slots[index];
  next[index]=id;
  return next;
}

// 按栏均分，每栏自上而下读，避开行首的句读和行末的前引号。
function editionColumns(text,height,maxSize,count){
  const chars=Array.from(text), lines=[];
  for(let n=count;n>0 && chars.length;n--){
    let at=Math.ceil(chars.length/n);
    if(/[，。？！、：；”’）》]/.test(chars[at])) at++;
    if(at>1 && /[“‘（《]/.test(chars[at-1])) at--;
    lines.push(chars.splice(0,at).join(''));
  }
  const longest=Math.max(1,...lines.map(x=>Array.from(x).length));
  const size=Math.min(maxSize,height/longest);
  return `<span class="ed-columns" role="group" style="font-size:${size}cqw" aria-label="${esc(text)}">${lines.map(x=>`<span aria-hidden="true">${esc(x)}</span>`).join('')}</span>`;
}

// 选稿、看稿与见报沿用同一幅图，编余稿取自报头版画下的四格插图。
function editionArt(id){
  if(id<6)return ledgerPicture(ledgerArt((s.day-1)*6+id,3),'','art ed-photo');
  return `<span class="art ed-engraving ed-cut-${id}" aria-hidden="true"></span>`;
}

function editionStory(index,id){
  const [title,body]=article(id);
  const names=['頭條','短訊','邊欄'];
  const caption=`<span class="ed-caption">${esc(beatTag(id))}　◆　${esc(storyLabel(id))}</span>`;
  const figure=index===2?'':`<span class="ed-figure">${editionArt(id)}${index===0?caption:''}</span>`;
  const scale=[80,41,38][index]/Math.max(1,Array.from(title).length);
  const heading=`<span class="ed-heading"><b>${names[index]}</b><strong style="font-size:${Math.min(scale,[7.1,4.45,4.65][index])}cqw">${esc(title)}</strong></span>`;
  if(index===0)return heading+figure+editionColumns(body,36,3.68,Math.max(4,Math.ceil(body.length/9)));
  if(index===1)return heading+figure+editionColumns(body,20.4,3.14,Math.max(6,Math.ceil(body.length/6)));
  return heading+editionColumns(body,44,3.48,Math.max(4,Math.ceil(body.length/12)));
}

function editionBlank(index){
  return `<span class="ed-underprint" aria-hidden="true"></span>
    <span class="ed-vacancy">${svg('plus')}<strong>${slotNames[index]}</strong>
    ${index===0?'<span>选一篇作头条</span>':''}</span>`;
}

function newspaper(editing=false){
  const slot=(index)=>{
    const id=s.slots[index], active=editing && s.slot===index, occupied=id>=0;
    const classes='ed-place ed-place-'+index+(occupied?'':' ed-empty');
    const content=occupied?editionStory(index,id):editionBlank(index);
    if(!editing) return `<section class="${classes}">${content}</section>`;
    const label=slotNames[index]+(occupied?' · '+article(id)[0]:' · 空位');
    return button('slot:'+index,content,classes,`aria-label="${esc(label)}" aria-pressed="${active}" data-ed-index="${index}" ${occupied?'draggable="true" data-ed-id="'+id+'"':''}`);
  };
  return `<article class="ed-folio" aria-label="《京报》${dayNames[s.day]}头版">
    <div class="ed-page">
      <div class="ed-mast">
        <div class="ed-town"><h2>京<span>報</span></h2>${editionStamp('晚刊')}</div>
        <div class="ed-dateline"><span>民國十五年${dayNames[s.day]}</span><b>北　京</b><span>本埠新聞　第一版</span></div>
      </div>
      <div class="ed-grid">${slot(0)}${slot(1)}${slot(2)}</div>
      <div class="ed-imprint"><span>北京魏染胡同</span><b>京報館編印</b><span>社會　時事　新知</span></div>
    </div>
  </article>`;
}

function editionCard(id){
  const index=s.slots.indexOf(id);
  const status=index<0?'':`<b>${svg('check')}${slotNames[index]}</b>`;
  const match=issueGoal().tags.includes(beatTag(id));
  const personal=visitIds().includes(id)?'<span class="ed-visit">亲访</span>':'';
  const title=esc(article(id)[0]);
  return `<div class="ed-row${index>=0?' ed-placed':''}${index===s.slot?' ed-current':''}">
    ${button('replace:'+id,`${editionArt(id)}<span class="ed-row-text"><span><em class="${match?'ed-match':''}">${esc(beatTag(id))}</em>${esc(storyLabel(id))}${personal}${status}</span><strong>${title}</strong></span>`,
      'ed-pick',`draggable="true" data-ed-id="${id}" title="将《${title}》排入${slotNames[s.slot]}" `)}
    ${iconBtn('inspect:'+id,'magnifying-glass','看稿 · '+title,'ed-inspect')}
  </div>`;
}

// 目标栏与稿件列表分开。三栏排满即可送审清样，销量只决定进阶目标。
function editionGoals(printed=false,animate=false){
  const {sales}=issueScore(), {target,tags}=issueGoal(), full=fullySet();
  const filled=s.slots.filter(id=>id>=0).length, hit=sales>=target;
  const forecast=filled?sales:0;
  const volume=printed?
    `<b aria-hidden="true" data-ed-sales="${sales}">${animate?0:sales}</b><span class="ed-sr">${sales}</span>`:
    `<b>${forecast || '—'}</b>`;
  const cta=printed?nextBtn('after-press',s.copyById?(s.day===1?'去后门':'去南街'):(s.day===1?'转到次晨':'两期回顾')):
    button('pressure',svg('envelope-open')+'送审清样','ink '+(full?'red':'black'),full?'':'disabled title="先填好头条、短讯和边栏"');
  const mark=done=>done?svg('check-circle'):'<i aria-hidden="true"></i>';
  const progress=printed?'晚报已付印':full?'三栏已排齐':'还差 '+(3-filled)+' 个版位';
  return `<aside class="ed-goal${hit?' ed-hit':''}" aria-label="今日目标">
    <h2>${svg('seal-check')}今日目标</h2>
    <div class="ed-goal-list">
      <div class="${full?'done':''}">${mark(full)}<strong>基础</strong>${progress}</div>
      <div class="${hit?'done':''}">${mark(hit)}<strong>进阶</strong>销量达到 ${target} 份</div>
    </div>
    <div class="ed-preference"><span>读者爱看</span><b>${tags.join('　·　')}</b></div>
    <div class="ed-sales" role="status">
      <div><span>${printed?'本期销量':'预估销量'}</span>${volume} 份<em></em></div>
      <div class="ed-meter" aria-hidden="true"><i style="width:${Math.min(forecast/target*100,100)}%"></i></div>
    </div>
    <div class="ed-goal-foot">${cta}</div>
  </aside>`;
}
function layout(){
  const deck=deckIds(),occupied=s.slots[s.slot]>=0,filled=s.slots.filter(id=>id>=0).length;
  return `<section class="ed-room ed-edit">
    <div class="ed-board">
      ${newspaper(true)}
      <aside class="ed-tray paper" aria-label="候选报道">
        <div class="ed-tray-title"><h2>候选报道</h2><span>共 ${deck.length} 篇</span></div>
        <p class="ed-tip" aria-live="polite">点选${occupied?'替换':'填入'}<b>「${slotNames[s.slot]}」</b><span>，或拖到版面</span></p>
        ${s.market?'<span class="ix-bump">'+(s.south?(s.market.copies>=200?'发行处捎话，明早多备几捆。':s.market.copies<0?'今早又有几户来退报。':'柜上又有人预订了。'):s.market.label+'　'+(s.market.copies>0?'+':'')+s.market.copies+' 份')+'</span>':''}
        <div class="ed-articles">${deck.map(editionCard).join('')}</div>
      </aside>
      <div class="ed-commands">
        ${button('read',svg('magnifying-glass')+'预览','back',filled?'':'disabled')}
        ${button('undo-layout',svg('arrow-clockwise')+'撤销','back',s.edits?.length?'':'disabled')}
        ${button('withdraw',svg('x')+'撤下','back',occupied?'':'disabled')}
        ${button('swap',svg('swap')+'对调','back',occupied?'aria-pressed="false"':'disabled')}
        ${backBtn('quiz',s.copyById?'改稿':'核稿')}
      </div>
      ${editionGoals()}
    </div>
  </section>`;
}

function editionPreview(heading=''){
  const editing=!heading && !!$('.ed-edit');
  const text=s.slots.map((id,i)=>{
    if(id<0)return '';
    const [title,body]=article(id);
    return `<section><h3>${slotNames[i]}　${esc(title)}</h3><p>${esc(body)}</p></section>`;
  }).join('');
  modal(heading||(editing?'头版清样':'当日成报'),`${newspaper()}
    <div class="ed-transcript">${text}</div>
    <div class="tools">${backBtn('close',editing?'继续编排':'合上报纸')}${editing && fullySet()?nextBtn('pressure','送审清样'):''}</div>`,'ed-preview');
}

function printConfirmation(){
  if(!readyToPrint())return;
  if(needsWithdrawal())return pickSubstitute();
  if(!fullySet()){toast('请先排满头条、短讯和边栏');return}
  preparePress();
  const items=s.slots.map((id,i)=>`<li><b>${slotNames[i]}</b>${esc(article(id)[0])}<small>${esc(beatTag(id))}</small></li>`).join('');
  modal('确认付印',`${pressEditorNote()}<div class="ed-ticket">
    <p>${dayNames[s.day]} · 北京晚刊</p><ul>${items}</ul>
    <p>预计售出 <b>${result().sales} 份</b>，开印后不能再改稿。</p></div>
    <div class="tools">${backBtn('revise','再改一改')}${nextBtn('publish','开机付印')}</div>`,'small ed-confirm');
  const heading=dialog.querySelector('h2');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
}

function editionInspect(id){
  if(!deckIds().includes(id))return;
  const [title,body]=article(id);
  modal('看稿 · '+esc(beatTag(id)),`<div class="ed-copy">
    ${editionArt(id)}<h3>${esc(title)}</h3><p>${esc(body)}</p>
    </div><div class="tools">${backBtn('close','返回')}${nextBtn('place:'+id,'排入'+slotNames[s.slot])}</div>`,'small');
}

function editionRefresh(){
  const scroll=$('.ed-articles')?.scrollTop || 0;
  const focus=document.activeElement?.closest('.ed-edit [data-do]:focus-visible')?.dataset.do;
  if(s.refreshEdition)s.refreshEdition(s);else draw();
  const list=$('.ed-articles');
  if(list)list.scrollTop=scroll;
  if(focus){
    const anchor=$(`.ed-edit [data-do="${focus}"]:enabled`) || $(`[data-ed-index="${s.slot}"]`);
    anchor?.focus({preventScroll:true});
  }
}

function editionPlace(id,index=s.slot){
  if(!Number.isInteger(index)||index<0||index>2||id!==-1 && !deckIds().includes(id)) return;
  if(id===s.slots[index])return;
  (s.edits??=[]).push({slots:s.slots.slice(),slot:s.slot});
  if(s.edits.length>20)s.edits.shift();
  const before=s.slots.some(id=>id>=0)?result().sales:0;
  s.slots=editionSlots(s.slots,index,id);
  const vacant=s.slots.indexOf(-1);
  s.slot=id===-1||vacant<0?index:vacant;
  editionRefresh();
  const diff=result().sales-before, label=$('.ed-sales em');
  if(label && before && s.slots.some(id=>id>=0)){
    label.textContent=(diff>0?'+':'')+diff+' 份';
    label.classList.add(diff<0?'ed-down':'ed-up');
  }
  $(`[data-ed-index="${index}"]`)?.classList.add('ed-fresh');
}

function editionAction(action,n){
  if(action==='read'){editionPreview();return true}
  const room=$('.ed-edit');
  if(!room)return false;
  const swap=room.querySelector('[data-do="swap"]');
  switch(action){
    case 'undo-layout':{
      const previous=s.edits?.pop();
      if(previous){Object.assign(s,previous);editionRefresh()}
      break;
    }
    case 'slot':
      if(swap.getAttribute('aria-pressed')==='true'){
        editionPlace(s.slots[s.slot],n);
      }else{
        s.slot=n;
        editionRefresh();
      }
      break;
    case 'swap':{
      const on=swap.getAttribute('aria-pressed')!=='true';
      swap.setAttribute('aria-pressed',String(on));
      if(on) $('.ed-tip').textContent='点另一个版位，与「'+slotNames[s.slot]+'」对调';
      else editionRefresh();
      break;
    }
    case 'inspect':editionInspect(n);break;
    case 'place':closeModal();editionPlace(n);break;
    case 'replace':editionPlace(n);break;
    case 'withdraw':editionPlace(-1);break;
    default:return false;
  }
  return true;
}

// 只接受本编排桌内起拖的稿件。触屏和键盘也可直接点选版位与稿件。
let editionDrag=null;
document.addEventListener('dragstart',event=>{
  const piece=event.target.closest('.ed-edit [data-ed-id]');
  if(!piece)return;
  editionDrag=piece;
  event.dataTransfer.effectAllowed='move';
  event.dataTransfer.setData('text/plain',piece.textContent);
  piece.classList.add('ed-lifting');
});
document.addEventListener('dragover',event=>{
  if(!editionDrag?.isConnected)return;
  const target=event.target.closest('[data-ed-index]');
  const last=$('.ed-drop');
  if(last!==target)last?.classList.remove('ed-drop');
  if(!target)return;
  event.preventDefault();
  event.dataTransfer.dropEffect='move';
  target.classList.add('ed-drop');
});
document.addEventListener('dragend',()=>{
  editionDrag?.classList.remove('ed-lifting');
  $('.ed-drop')?.classList.remove('ed-drop');
  editionDrag=null;
});
document.addEventListener('drop',event=>{
  const target=event.target.closest('[data-ed-index]');
  if(!editionDrag?.isConnected||!target)return;
  event.preventDefault();
  const id=Number(editionDrag.dataset.edId);
  editionDrag=null;
  play();
  const place=target.closest('.ed-board')?.placeArticle||editionPlace;
  place(id,Number(target.dataset.edIndex));
});

// 沿用付印时刻，避免重复计数与盖章。
function editionCount(){
  const count=$('.ed-print [data-ed-sales]');
  if(!count)return;
  const part=Math.min(1,(performance.now()-editionPrintedAt)/1150);
  count.textContent=Math.round(Number(count.dataset.edSales)*(1-(1-part)**3));
  if(part<1)editionFrame=requestAnimationFrame(editionCount);
}

function printedPage(){
  const {sales,target,reach,rating}=result();
  const elapsed=performance.now()-editionPrintedAt;
  const animate=elapsed<1150 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  cancelAnimationFrame(editionFrame);
  if(animate)editionFrame=requestAnimationFrame(editionCount);
  return `<section class="ed-room ed-print">
    <div class="ed-board">
      ${newspaper()}
      <aside class="ed-tray paper">
        <div class="ed-tray-title"><h2>报纸出街</h2><span class="ed-rating${animate?' ed-strike':''}" style="animation-delay:${animate?-elapsed:0}ms">${esc(rating)}</span></div>
        <div class="ed-totals">
          <div>${sales>=target?'超出目标':'距目标还差'}<b>${Math.abs(sales-target)} 份</b></div>
          <div>传播度<b>${reach}</b></div>
        </div>
        <section class="ed-letter">
          <h3>${svg('newspaper')}报摊上</h3>
          <blockquote>${streetEcho()}</blockquote>
          <small>${responseNames()[s.reaction]}　·　${printed(3)?'集会稿见报':'集会稿未登'}</small>
          <p>${s.slots.map((id,i)=>slotNames[i]+'　'+esc(article(id)[0])).join('<br>')}</p>
        </section>
      </aside>
      <div class="ed-commands">${button('read',svg('magnifying-glass')+'放大','back','aria-label="放大阅读"')}
        ${button('press-replay',svg('arrow-clockwise')+'重播','back','aria-label="重播付印与送报"')}</div>
      ${editionGoals(true,animate)}
    </div>
  </section>`;
}
