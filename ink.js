'use strict';
// 六条主线独立存档。沿用两期记者采访底稿、十二组物证和寻人篇原有的分支函数。
if(!location.search.includes('classic')&&!scenePreview)(()=>{
 const key='jingbao.six.shun.press2', old=arcLoad(key,null);
 let g=old?.game||null,history=old?.history||[],book=arcLoad(key+'.book',[]),onCover=true;
 let buttons=[],actions=[],busy=false,canSave=true;
 const paper=i=>i===1?firstLeads:secondLeads;
 const echo=()=>cityEcho[g.id],root=()=>cityBeats[g.id], issue=()=>g.days[Math.min(g.day,2)-1], current=()=>paper(g.day)[g.id];
 const day=d=>'三月'+['','十六','十七','十八','十九','二十'][d]+'日';
 const ord=['一','二','三','四','五','六'];
 const src=id=>{let path='assets/ledger-'+id+'.jpg';return window.offlineArt?.[path]||path};
 const cardImg=id=>'<img draggable="false" src="'+src(id)+'" alt="">';
 const southPhoto=id=>{
   const path='assets/'+id+'.jpg';
   return '<img draggable="false" src="'+(window.offlineArt?.[path]||path)+'" alt="">'
 };
 const art=id=>/^south-[a-z]+$/.test(id)?'<span class="a-pic sheetArt sc-photo" data-still="'+id+'">'+southPhoto(id)+'</span>':
    /^\d+-\d+$/.test(id)?'<span class="a-pic sheetArt">'+cardImg(id)+'</span>':arcImage(id);
 const mark=(label,f,cls='',more='')=>'<button type="button" class="'+cls+'" data-ink="'+(buttons.push(f)-1)+'" '+more+'>'+label+'</button>';
 const option=(label,fn,cls='',more='')=>{const index=actions.push(fn);return mark('<span>'+label+'</span>',fn,'ix-opt '+cls,more+' aria-keyshortcuts="'+index+'"')};
 const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{canSave=false}};
 const state=()=>JSON.parse(JSON.stringify(g));
 function saveNow(){
   if(onCover)return;
   try{localStorage.setItem(key,JSON.stringify({game:g,history}))}
   catch{history=history.slice(-8);set(key,{game:g,history})}
 }
 function keep(label){
   history.push({label,day:g.day,game:state()});
   if(history.length>80)history.shift();
 }
 function decide(label,fn){return ()=>{keep(label);fn()}}
 function change(page,params={}){
   if(page==='parting'&&g.shun?.modern&&!g.final.south){
     southEnd(g);
     for(const line of g.final.after)thought('散账以后',line,'后来');
     if(g.final.after.length)page='southLater'
   }
   Object.assign(g,{page,beat:0},params);render()}
 function record(kind,who,t,tag='',pic=''){
   if(!g[kind].some(x=>x.who===who&&x.text===t))g[kind].push({day:g.day,who,text:t,tag,pic})
 }
 const fact=(...args)=>record('facts',...args),thought=(...args)=>record('notes',...args);
 function dayState(){return {seen:[],spent:1,printed:null,side:[],quiz:false,booked:false,out:false}}
 function start(){
   g={lead:{},id:null,day:1,beat:0,page:'prologue',days:[dayState(),dayState()],facts:[],notes:[],path:[],moments:{},guesses:{},meeting:-1,news:-1,reply:-1};
   onCover=false;history=[];render()
 }
 function resume(){onCover=false;render()}
 function onTop(label){
  return '<div class="ix-nav"><div class="ix-place"><b>京報</b><span>'+label+'<small>'+day(g.day)+(g.page==='field'?'　'+['','上午','午后','申时','傍晚'][issue().spent]:'')+'</small></span></div><div class="ix-journals">'+
   mark(svg('files')+'手记',()=>journal(false))+mark(svg('notebook')+'线索本',()=>journal(true))+
   '</div><div class="ix-knobs">'+mark(svg(sound?'speaker-high':'speaker-slash'),toggleSound,'','aria-label="'+(sound?'静音':'开启声音')+'" title="声音"')+mark(svg('list'),settings,'','aria-label="设置" title="设置"')+'</div></div>';
 }
 function toggleSound(){
   sound=!sound;try{localStorage.setItem(key+'.sound',String(sound))}catch{}
   soundtrack.sync();render();toast(sound?'声音已开启':'游戏已静音')
 }
 sound=arcLoad(key+'.sound',true);
 window.pressCue=()=>{
  if(onCover)return ['home',.54];
  if(g.page==='print')return ['desk',.18];
  if(g.page==='call'||g.day===4)return ['night',.46];
  if(g.day===3)return ['wait',.5];
  if(g.day===5)return ['home',.56];
  return ['field','talk','bargain','wait','look','meet2','threshold','interview','firstAnswer','offer','returnVisit','entrust'].includes(g.page)?['street',.45]:['desk',.57]
 };
 function sheet(title,inner,wide=false){
   modal(title,'<div class="ix-doc">'+inner+'</div>',wide?'ix-wide':'ix-modal')
 }
 function menuRows(rows){return '<div class="ix-list">'+rows.map(([t,f])=>mark(t+svg('caret-right'),f)).join('')+'</div>'}
 function settings(){
  sheet('设置',menuRows([
   ['回到游戏',closeModal],['配乐与音量',()=>soundtrack.panel()],
   ['行迹与回溯',timeline],['结局簿',album],
   ['玩法说明',help],[document.documentElement.classList.contains('easy')?'恢复原字体':'换用清晰字体',()=>{toggleEasy();render()}],
   ['返回封面',()=>{saveNow();onCover=true;render()}]
  ])+'<p class="ix-foot">'+(canSave?'当前进度自动保存在本机。':'浏览器无法保存，请先不要关掉这一页。')+'</p>')
 }
 function southTimeline(){
   const a=g.shun,days=g.days;
   const actual=(d)=>days[d-1].printed?.map(row=>row[0]);
   const copy=d=>{
     const f=days[d-1],pos=f.board?.slots.indexOf(g.id);
     return !actual(d)?'尚未开机':pos<0?'南街的稿子留在了抽屉里。':slotNames[pos]+'《'+actual(d)[pos]+'》'
   };
   const notes=[
     [copy(1),a.advice==null?'':shunAdvice[a.advice],a.window==='listen'?'隔着柜台，掌柜认出了报数的声音。':a.window==='blame'?'街坊提着菜篮子走了。':a.window==='shown'?'站在柜台后面，看不见门槛。':''],
     [copy(2),a.stand==='follow'?'陪保人走到东四，记下了门牌。':a.stand==='card'?'名片夹进了报纸。':'',a.sourceBurned?'报里出现了老许的姓。':a.xu==='quiet'?'老许折了一张对票。':'',a.pledge==='stand'?'永顺退了半版广告。':a.pledge==='yield'?'为了留下广告，我抽掉了稿子。':''],
     [({hand:'我去了一趟东四。回到南街，春生已走。',bundle:'把报夹进了去东四的报捆。',courier:'托卖报的照门牌找人，念给他听。',stay:'我留在了南街。'})[a.delivery],a.invited?'让保人亲自去问小顺。':'',a.visits.includes('signed')?'春生承认替父签领。':a.sourceBurned&&a.visits.includes('southProof')?'春生不肯再说落款的事。':''],
     [a.apology?'当着马四的面认下那篇稿。':a.father==='known'?'马四知道了谁在替他搬货。':a.father==='wait'?'让春生自己同父亲解释。':'',a.visits.includes('count')?'掌柜承认曾经催过两箱一块儿搬。':''],
     [g.final?.title,...(g.final?.after||[])]
   ];
   const path=notes.slice(0,g.day).map((items,i)=>{
     const entries=history.flatMap(({label,day:d},ix)=>d===i+1?[[label,()=>rewind(ix)]]:[]);
     const lines=items.filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('');
     return '<section><b>'+day(i+1)+'</b>'+(lines||'<p>这一天的手记还没写完。</p>')+
       (entries.length?'<details><summary>翻回这一天　'+entries.length+' 处</summary>'+menuRows(entries)+'</details>':'')+'</section>'
   }).join('');
   sheet('南街行迹','<div class="sc-path">'+path+'</div>',true)
 }
 function rewind(i){
   const {label}=history[i];
   sheet('从这里重读？','<p>回到“'+esc(label)+'”之前。之后的进度将重写，见过的结局仍会保留。</p>'+menuRows([['确定回溯',()=>{g=history[i].game;history.length=i;render()}],['再想想',timeline]]))
 }
 function timeline(){
   if(g.shun?.modern)return southTimeline();
   sheet('行迹',history.length?menuRows(history.map(({label,day:d},i)=>[day(d)+'　'+esc(label),()=>rewind(i)]).reverse()):'<p>做出选择后，可以从这里回去重读。</p>')
 }
 function favour(){
    const n=neighbour(),[title,narrator,ask,...ways]=smallFavours[g.id];
    return chain(n.place,n.art,[['临走时',narrator],[g.id===0?'小宝':n.who,ask]],null,()=>
      ways.map(([act,reply,heading,letter,signature])=>option(act,decide(act,()=>{
        g.letter={title,act,reply,heading,letter,signature};
        thought(title,act+' '+reply,'闲事');change('keepsake')
      }))).join('')+option('误了时辰，先走一步',decide('告辞',()=>change('field'))))
 }
 function postmark(obj){
    const {title,act,heading,letter,signature}=obj;
    sheet('四月里的一封信','<div class="ix-letter"><small>京報館　王先生收</small><h3>'+heading+'</h3><p>'+letter+'</p><div>'+signature+'</div></div><h4>三月十七日 · '+title+'</h4><p>'+act+'</p>',true)
 }
 function album(){
    const entries=book.slice().reverse().map(x=>'<article><div>'+(x.shun?art(southEndPic(x)):'')+'<small>'+x.arc+'</small><h3>'+x.title+'</h3><p>'+x.body+'</p>'+(x.after||[]).map(line=>'<p>'+esc(line)+'</p>').join('')+'<p>'+x.words+'</p><p>'+x.delivery+'</p>'+(x.letter?mark('拆阅来信 · '+x.letter.title,()=>postmark(x.letter),'ix-link'):'')+'</div></article>');
    sheet('结局簿',entries.join('')||'<p>晚报出街后，故事会慢慢有回音。</p>',true)
 }
 function journal(clues=false){
   let body='<div class="ix-tabs">'+mark('手记',()=>journal(false),clues?'':'ix-on')+mark('线索本',()=>journal(true),clues?'ix-on':'')+'</div>';
   if(!clues&&g.id!=null){
     body+='<h3>正在追访　'+firstLeads[g.id].title+'</h3>'+editionsInJournal();
     if(g.day>=2&&g.shun?.modern&&(g.shun.hint||g.shun.lie)){
       body+='<details class="sc-scenes"><summary>昨日的晚报 · 街头剪影</summary><div>'+
         [['tea','茶摊'],['teacher','学堂门口'],['crumple','永顺柜台'],['wall','街口墙边']].map(([id,title])=>
           '<figure>'+southPhoto('south-'+id)+'<figcaption>'+title+'</figcaption></figure>').join('')+'</div></details>'
     }
     if(g.page==='field'&&g.day===1&&!g.days[0].seen.length&&g.days[0].spent===1&&g.meeting<0&&g.asking==null&&!g.shun?.visits.length)body+=mark('改跟另一张稿签',()=>{g.notes=[];g.id=null;delete g.shun;g.near=false;delete g.asking;g.days[0]=dayState();change('dispatch')},'ix-link');
   }
   if(g.shun?.modern&&g.page!=='inquiry'&&g.page!=='parting'&&g.page!=='final'&&g.page!=='southLater'&&g.page!=='shunEnd'){
     body+=mark(svg('files')+' 对照两页材料　'+southClips(g).length+' 件',()=>openCase('pair'),'ix-link sc-start');
     if(!clues)for(const [k,v] of Object.entries(g.shun.theory||{}))body+='<p><b>'+southThreads[k][0]+'</b>　'+v.line+'</p>'
   }
   let rows=[...g[clues?'facts':'notes']];
   if(clues)for(const k of arcState(g.path,g.memory||{}).notes){
     const [who,person,t,im]=arcEvidence[k];rows.push({day:g.found?.[k]||g.day,who,text:t,tag:person,im})
   }
   if(!rows.length)body+='<p>'+(clues?'新本子还没落笔。收下的口述、物证和报纸会按日期放在这里。':'报馆发了个新本子。扉页上，我试了两笔墨。')+'</p>';
   for(let d=g.day;d>=1;d--){
     const ofDay=rows.filter(r=>r.day===d);if(!ofDay.length)continue;
     body+='<h4>'+day(d)+'</h4>';
     for(const r of ofDay.reverse()){
       body+='<article>'+(r.pic||r.im?art(r.pic||r.im):'')+'<div><b>'+esc(r.who)+'</b>　<small>'+esc(r.tag)+'</small><p>'+esc(r.text)+'</p></div></article>'
     }
   }
   if(!clues&&g.id!=null&&g.day>=2&&g.notes.some(n=>n.tag==='主观猜测')&&!g.rethink)body+=mark('给早先的猜测添一句',()=>sheet('我现在怎么想',menuRows(['还说不准，得再听听别人怎么讲。','我大概想岔了，把这句先圈起来。','我还是这样想。写稿时得另找凭据。'].map(t=>[t,()=>{g.rethink=t;thought('重读旧页',t,'感想');saveNow();journal()}]))),'ix-link');
   sheet(clues?'线索本':'采访手记',body,true);
 }
 function help(){
  sheet('办报须知','<p>六张稿签任选一条追到第五天。前两天点人问话、点物看细节。每次外出有四段工夫，到场算一段，等人和跑腿才另占时间。读字不赶钟。左上角的路签可去另一处，每天有一次机会。看看现场的物件再去，也许能换个问法。</p><p>右下角随时可以回馆。收据、口述和私话各有来处，核稿题可以跳过。选好要登的文字，再排好头条、短讯、边栏。点版位再点稿件，也能直接拖动。换下自己的稿子，就算暂缓刊登。排版时能看预估销量，付印后到手记里翻成报、查销量。没达标也能接着走访。遇到可能泄露身份或没核实的稿子，付印前可以拿红笔改。若采访吃了闭门羹，可以回去当面认错。</p><p>第二天还可以折回去。倘若顺手帮个小忙，收笔后记得查看四月来信。若不曾见上面，十八日可以请小孟去捎口信。十九日赴约，第二天就有机会看到他们的下文。</p><p>选《学徒受伤》，手记里可对照两条材料，写下推测。去找春生或掌柜时，自己挑一页出示。回馆可自拟题目和引文。第二天找卖报人，看看你的稿子传到了谁手里。每天经过永顺，都能在门前看看新来的人和东西。同一个人，见过别的物件再问，可能还会开口。第三天寻人只够另访两处，顺路回永顺不占名额。请在对话中选择问法、出示证据。空格或回车翻句，数字键选择，J 看手记，N 查线索，Esc 进设置。</p><p>全篇采用预写选项，断网也可游玩。设置里可查看行迹、重选或调节配乐。</p>')
 }
 function coverPage(){
   let currentSave=g?day(g.day)+'　'+(g.id==null?'报到':firstLeads[g.id].title):'三月十六日至二十日　　北京';
   return '<section class="frontispiece"><nav>'+mark('玩法',help,'cover-help')+mark('配乐',()=>soundtrack.panel(),'cover-help')+mark(svg(sound?'speaker-high':'speaker-slash'),toggleSound,'cover-help','aria-label="声音"')+'</nav><div class="cover-main"><div class="cover-kicker">民国十五年　北京</div><h1>京報<span class="seal">一九二六</span></h1><h2>见报之前</h2><p>“这话我能跟您说。<br>您可别一转身，就给我印出来。”</p><div class="cover-actions">'+mark((g?'接着玩':'走进报馆')+svg('arrow-right'),g?resume:start,'ink red')+
     (g?mark('重新开局',()=>sheet('重新开局？','<p>仅替换六条主线的当前进度。结局簿和原版存档保留。</p>'+menuRows([['重新开始',start],['取消',closeModal]])),'cover-alt'):mark('直接看稿签',()=>{start();change('dispatch')},'cover-alt'))+'</div><div class="cover-status">'+currentSave+'</div></div><div class="cover-foot"><span>学徒受伤　　两吊钱　　南街追访版</span><a href="?classic=1">原五日篇　›</a></div></section>'
 }
 function stage(place,im,body,cls=''){
   return onTop(place)+'<div class="ix-stage '+cls+'">'+(im?art(im):'')+body+'</div>'
 }
 function talk(place,im,speaker,words,opts='',tail=''){
   return stage(place,im,'<section class="ix-talk"><div class="ix-who"><b>'+speaker+'</b><small>'+tail+'</small></div><p aria-live="polite">'+words+'</p><div class="ix-options">'+opts+'</div></section>','ix-speaking')
 }
 const next=(fn,t='继续')=>option(t+svg('caret-right'),fn,'ix-next');
 function chain(place,im,lines,finish,opts,label=''){
   const [who,t]=lines[g.beat];
   const last=g.beat===lines.length-1;
   return talk(place,im,who,t,last&&opts?opts():next(last?finish:()=>{g.beat++;render()},last&&label?label:'继续'),(g.beat+1)+' / '+lines.length)
 }
 function dispatch(){
   return stage('京报馆','floor','<div class="ix-assign"><h1>早班来件</h1><p>三月十六日　　挑一件出门打听，傍晚回馆交稿。</p><div class="ix-grid">'+cityBeats.map((r,i)=>option(cardImg(r.art)+'<b>'+firstLeads[i].title+'</b><em>'+r.lead+'</em>',decide(firstLeads[i].title,()=>{
     g.id=i;if(i===2)g.shun={visits:[],modern:true};else delete g.shun;thought('今天的派稿',r.lead,'记事');change('arrival')
   }),'ix-ticket')).join('')+'</div></div>','ix-table')
 }
 function street(){
   if(g.day===2&&!issue().arrived&&g.id!=null){change('arrival');return}
   change('field')
 }
 function arrival(){
   const c=calls[g.id];
   return chain(c.at,g.shun?.modern&&g.day===2?southYard(g):c.art,g.day===1?c.start:[['王同学',c.return]],()=>{
     issue().arrived=true;change('field')
   },null,'四下看看')
 }
 // 南街专访：翻页、选择纸片可以中断，恢复时仍回到原来的那句话。
 function openCase(mode){
   g.inquiry={mode,ids:[],back:mode==='show'?'shun':g.page,beat:g.beat};
   if(mode==='show')g.inquiry.beat=shunPlay(g).lines.length-1;
   change('inquiry')
 }
 function leaveCase(){
   const {back,beat}=g.inquiry;delete g.inquiry;change(back,{beat})
 }
 function casePage(){
   const a=g.shun,b=g.inquiry,show=b.mode==='show',boy=a.who==='sheng';
   const clips=southClips(g),ids=b.ids,match=southMatch(ids),q=southThreads[match];
   const title=show?(boy?'给春生看哪一页？':'拿什么问掌柜？'):'把两页放到一起';
   const hint=show?(boy?'“我爹那阵子腿脚不好。您问这个干吗？”':'“里头还要量布，我哪儿顾得上挨个儿出去点名？”'):'各挑一份材料。两处说法对不上，也可能只是问的两件事。';
   const cards=clips.map(o=>mark((southEvidenceArt[o.id]?southPhoto('south-'+southEvidenceArt[o.id]):'')+'<small>'+o.source+'</small><b>'+o.title+'</b><span>'+o.line+'</span>',()=>{
     b.ids=ids.includes(o.id)?ids.filter(i=>i!==o.id):[...ids,o.id].slice(show?-1:-2);
     const scroll=game.querySelector('.sc-cards').scrollTop;
     render();game.querySelector('.sc-cards').scrollTop=scroll;
   },'sc-slip','data-clip="'+o.id+'" aria-pressed="'+ids.includes(o.id)+'"')).join('');
   const picked=ids.map(id=>clips.find(c=>c.id===id).title).join('　与　');
   let foot='';
   if(show&&ids.length){
      foot=mark('递给他看',decide('出示 · '+picked,()=>{a.evidence=ids[0];delete g.inquiry;atShop('southProof')}),'ix-red')
   }else if(!show&&ids.length===2){
     foot=q?q.slice(1).map((line,i)=>mark(line,decide('手记 · '+q[0],()=>{
       (a.theory??={})[match]={i,line,picked};
       thought(q[0],picked+'。'+line,'主观猜测');
       if(i===1&&g.day<=2)issue().quiz=true;
       leaveCase();toast('记在手记里了。换个想法也可以重记。')
     }),'sc-guess')).join(''):'<p>这两件事还连不起来。换一页，或者留到下次再想。</p>'
   }
   return stage('采访手记','proof','<section class="ix-page sc-pad"><div class="sc-title"><h1>'+title+'</h1>'+mark('收起本子',leaveCase,'ix-link')+'</div><p>'+hint+'</p><div class="sc-cards">'+(cards||'<p>本子上还没记下能用的材料。先在门口看看吧。</p>')+'</div><div class="sc-foot"><b>'+(picked||'尚未选取')+'</b>'+(q?'<small>我暂且这样想</small>':'')+'<div>'+foot+'</div></div></section>','ix-table')
 }
 function columnPage(){
   const f=issue(),a=southDraft(g),{headlines,voices}=southWriting(g);
   const rows=(list,key,label)=>'<h3>'+label+'</h3>'+list.map(x=>mark(x.title||x.source,()=>{
     f[key]=x.key;render()
   },'sc-line','aria-pressed="'+(a[key]===x.key)+'" data-word="'+x.key+'"')).join('');
   const hint=a.voice==='private'?'“说好不让人认出来。咱们这条街，一只手打算盘的有几个？”':a.voice==='xu'?'“老许答应你把这句登出来了？”':a.head==='hint'?'“两吊钱，是少了，还是该给没给？人家只看一行标题，容易往哪儿想？”':'“你自己念一遍。哪句是你瞧见的，哪句是听来的？”';
   return stage('写稿桌','floor','<section class="ix-page sc-pad"><div class="sc-title"><h1>南街来稿</h1>'+mark('回稿架',()=>change('desk'),'ix-link')+'</div><div class="sc-write"><div>'+rows(headlines,'head','题目')+rows(voices,'voice','引文')+'<p>新问到的材料可以回馆再添。</p></div><div class="sc-paper"><small>京 報　　'+day(g.day)+'</small><h2>'+a.title+'</h2><p>'+a.body+'</p><hr><b>老校对</b><p>'+hint+'</p></div></div><div class="ix-controls">'+mark('翻开本子对照',()=>openCase('pair'),'ix-link')+mark('送去排版',decide('自拟稿 · '+a.title,()=>{
     if(f.draft?.id!==12){delete f.board;f.side=[]}
     f.draft=a;change('layout')
   }),'ix-red')+'</div></section>','ix-table')
 }
 function advertPage(){
   const f=issue();
   return chain('排字房',g.beat?'south-advert':'desk',[
    ['老陈','小王，把清样翻过来，看看背后压着什么。'],
    ['王同学','一张半版的绸布广告。右下印了朵梅花。我认得，永顺柜上包袱皮用的就是它。'],
    ['老陈','那边刚来电话。脚钱的事，叫咱们缓一天。他们东家下晌来，伙计们要当面讨个说法。'],
    ['王同学','“要是不缓呢？”'],
    ['老陈','这半版退钱。你要往下追，退就退。先想好，明儿你还得去见那几个人。']
   ],null,()=>option('“钱是谁领的还得问。今天能核清的，今天发。”',decide('坚持刊出',()=>{f.adChoice='stand';change('call')}))+
   option('“等他们先谈。把这篇换下来。”',decide('暂压稿件',()=>{
     const b=workbench(f);b.slot=b.slots.indexOf(g.id);b.slots[b.slot]=-1;b.edits=[];f.adChoice='yield';change('layout')
   }))+option('再看看清样。',()=>change('layout')))
 }
 function southLater(){
   const f=g.final;
   return chain('南街 · 后来','yard5',f.after.map(x=>['王同学',x]),()=>change('parting'),null,'去报馆门前见小孟')
 }
 function atShop(node){
    g.shun.node=node;change('shun')
 }
 function apPage(){
   const a=g.shun,n=a.node,base=shunPlay(g),s=a.modern?southScene(g,base):base;
   if(a.modern)s.pic=southScenePic(g,s);
   return chain(s.place,s.pic,s.lines,null,()=>s.choices.map(([t,dest,update={}])=>{
     const apply=()=>{
       if(!a.visits.includes(n))a.visits.push(n);
       if(s.record)fact(...s.record,a.modern?southRecordPic(n,s.pic):s.pic);
       if(n==='tab')a.tab=true;
       if(n==='names')a.carrier='named';
       if(n==='freight'&&!a.carrier)a.carrier='known';
       Object.assign(a,update);
       if(dest==='$proof'){a.node=a.who;return openCase('show')}
       if(dest==='southWalk'){issue().spent+=2;if(issue().spent>=4)issue().booked=true}
       if(n==='rain')thought('后门 · 我对小顺说',t,'闲话');
       if(n==='settle'&&update.choice)thought('算账的那天',t,'我的选择');
       if(dest==='$back')return change(g.day<3?'field':'shopMap');
       if(dest==='$boy')return change('boy');
       if(dest==='$day3'){g.day=3;g.found={};return change('arc')}
       if(dest==='$coda')return change('coda');
       if(dest==='$finish'){
         const [title,body]=s.ending;
         g.final={title:'两吊钱　'+title,body,newTitle:title,arc:arcEndings[g.end][0],shun:true};
         if(a.modern)g.final.still=southFinalStill(g);
         southEnd(g);thought('小顺的下落',g.final.body,'后来');for(const x of g.final.after||[])thought('散账以后',x,'后来');return change('shunEnd')
       }
       atShop(dest)
     };
     return s.choices.length===1?next(apply,t):option(t,decide(t,apply))
   }).join(''))
 }
 const shopPoints={
   1:[['stub','柜上红纸',10.5,50,0,14]],
   2:[['wheel','老许的车',68,44,0,39,18]],
   3:[['sheng','春生',21,32,1],['book','散线的账本',39,65],['girl','女学生',53,35,1],['empty','空车',69,46,0,16]],
   4:[['four','马四',20,42,1],['tool','旧抬带',39,64],['boss','掌柜',52,30,1],['pay','灯下的钱封',66,57,0,22]],
   5:[['askKid','小顺',21,31,1],['beads','工单',39,58],['roll','春生',52,30,1],['ramp','新木坡',64,47,0,18]]
 };
 function shopPins(){
   const a=g.shun;
   const points=shopPoints[g.day].slice();
   if(a.modern&&g.day===2)points.push(['southStand','昨日的晚报',83,61,0,16,10]);
   const yard=southYard(g);
   if(yard==='yardAgent')points.push(['southAgent','月白布衫的客人',42.5,32,1]);
   if(yard==='yardWaiting')points.push(['southAgent','等小顺的客人',31,43,1]);
   return points.map(([id,name,x,y,human,depth=20,width=12])=>{
     if(yard==='yardGone'&&id==='sheng'){
       id='southEmpty';name='留下的纸条';human=0;x=20.5;y=49;depth=13;width=13
     }
     const done=a.visits.includes(id);
     return mark('<i>'+svg(done?'check':human?'chat-circle-dots':'magnifying-glass')+'</i><b>'+name+'</b>',()=>{
       if(id==='southAgent'&&a.invited!=null)return toast(a.invited?'他坐在门外等小顺。':'人往东四去了。');
       if(id==='girl'&&a.letter)return toast(a.letter==='sealed'?'信在我的里袋，答应了亲手交给小顺。':'信已经托春生转交。');
       if(id==='four'&&a.father)return toast('马四靠在门边，安安静静等着儿子回来。');
       atShop(id)
     },'spot '+(human?'ap-person':'ap-object')+(done?' visited':''),'data-place="'+id+'" style="--px:'+x+'%;--py:'+y+'%;--depth:'+depth+'cqh;--breadth:'+width+'cqw"')
   }).join('')
 }
 function shopMap(){
   const d=g.day,label=['','','','回馆排寻人启事','回馆交晚稿','和他们算账'][d];
   const leave=decide(label,()=>{
      if(d===5)return atShop('settle');
      change('arc')
   });
   return stage('永顺商行','','<div class="world"><div class="view yard '+southYard(g)+'">'+shopPins()+'</div></div><div class="ix-fieldbar"><span class="ap-days">'+['','','','收市前','掌灯后','翌日清早'][d]+'<em>左右滑动</em></span>'+mark(label+svg('arrow-right'),leave,'ix-red')+'</div>','ix-field')
 }

 function fieldPage(){
   const r=root(),id=g.id,sc=current().scene,f=issue(),points=pinLocations[sc];
   let coords=id===4?[points[2],points[1],g.day===2?[86,68]:[25,59]]:points;
   let names=current().spots.map(row=>row[0]);
   if(g.shun&&g.day===2){coords=[[21,33],[50,32],[39,58]];names[2]='红绳货签'}
   const pin=(n,x,y,fn,visited,extra=false)=>mark('<i>'+svg(visited?'check':(isObject(n)||n==='红绳货签')?'magnifying-glass':'chat-circle-dots')+'</i><b>'+n+'</b>',fn,'spot '+(g.shun&&['门边木箱','红绳货签'].includes(n)?'ap-object ':'')+(visited?'visited ':'')+(extra?'ix-guest':'')+(n==='缺角茶凳'?' tea-pin':''),'style="--px:'+x+'%;--py:'+y+'%"');
   let pins=coords.map(([x,y],i)=>pin(names[i],x,y,()=>{if(g.shun?.window==='blame'&&g.day===1&&i===1)return toast('街坊提着篮子走远了。');g.spot=i;if(f.seen.includes(i)||isObject(current().spots[i][0]))change('look');else change('talk',{replies:[]})},f.seen.includes(i))).join('');
   const guest=g.day===1||g.meeting<0&&g.asking==null?r.person:'再访 · '+r.person;
   const extra=g.day===1?g.meeting!==-1:f.out;
   const tag=mark(cardImg(g.day===1?r.art:r.later)+'<span>'+svg(extra?'check':'chat-circle-dots')+guest+'</span>',()=>{
     const f=issue();
     if(g.day===2)return change('meet2');
     if(g.asking!=null)return change('listen');
     if(g.meeting<0&&!g.near)return change('introduce');
     change('bargain')
   },'ix-visitor');
   let extras=!f.booked?mark('再跑一趟'+svg('caret-right'),errands,'ix-plain'):'';
   return stage(firstLeads[id].title,'','<div class="world"><div class="view '+sc+(g.shun?' yard '+southYard(g):'')+'">'+pins+(g.shun?shopPins():'')+'</div></div>'+trailButton()+'<div class="ix-visit">'+tag+'</div><div class="ix-fieldbar"><span>'+(f.spent===4?'日头快落了':'余下'+['','三','两','一'][f.spent]+'段工夫')+' <em>左右滑动</em></span><div>'+extras+mark('回馆写稿'+svg('arrow-right'),()=>change('desk'),'ix-red')+'</div></div>','ix-field')
 }
 const neighbour=()=>neighbours[g.id];
 function trailButton(){
   const f=issue(),n=neighbour();
   if(f.called||f.spent>=4)return '';
   const revisit=g.lead.mode&&['hold','offer'].includes(g.lead.mode);
   const prefix=revisit?'回访':g.lead.mode==='shut'?'再试一回':'绕道';
   return mark('<small>'+prefix+'　·　一段工夫</small><b>'+n.pin+svg('caret-right')+'</b>',()=>change('threshold'),'ix-clipping')
 }
 function threshold(){
   const n=neighbour(),s=g.lead,again=['offer','hold'].includes(s.mode);
   const start=again?n.back:s.mode?n.retry:n.intro[0];
   const enter=decide('走访 · '+n.place,()=>{
     issue().called=true;issue().spent++;if(issue().spent>=4)issue().booked=true;
     if(again){
        s.followed=true;fact(n.who,n.more,'折返',n.art);
        change('returnVisit')
     }else change('interview')
   });
   return talk(n.place,n.art,'王同学',start,option(again?['“这回车铃怎么不响了？”','“今儿能从这儿瞧见新匾了？”','“早啊。还没吃饭呢？”','“今儿怎么挪到这儿了？”','“要我帮您扶着碗吗？”','凑到窗边听听'][g.id]:'走近些，打个招呼',enter)+option('先回到街上',()=>change('field')),'登门要花一段工夫')
 }
 function interview(){
   const n=neighbour(),s=g.lead;
   const proof=g.days[0].seen.includes(cityObjects[g.id][0])||g.objectTalk;
   return talk(n.place,n.art,n.who,s.mode==='shut'?againLines[g.id][0]:s.mode==='pause'?'昨儿说到哪儿了？我再从头给您说一回吧。':n.intro[1],
    n.questions.map(([t,ans],i)=>{
     if(i===2&&!proof||i===1&&s.mode==='shut')return '';
     if(i===0&&s.mode==='shut')t=againLines[g.id][1];
     return option(t,decide(t,()=>{
       s.approach=i;thought(n.place,t,'当时的问法');
       if(i===1){
         s.mode='shut';thought(n.who,g.day===1?'话让我问死了。明儿不妨再来一回。':'话到这儿断了。我是不是把人吓着了？','感想')
       }else fact(n.who,ans,i===2?'对照现场':'闲谈',n.art);
       change('firstAnswer')
     }))
    }).join(''))
 }
 function firstAnswer(){
   const n=neighbour(),s=g.lead,reply=n.questions[s.approach][1];
   if(s.approach===1)return talk(n.place,n.art,n.who,reply,next(()=>change('field'),'告辞'));
   return talk(n.place,n.art,n.who,reply,
     option(s.approach===2?againLines[g.id][2]:n.ask,decide(s.approach===2?againLines[g.id][2]:n.ask,()=>{fact(n.who,n.answer,'追问',n.art);change('offer')}))+
     option('只记这几句，改日再来',decide('暂不追问',()=>{s.mode='pause';change('field')})))
 }
 function offer(){
   const n=neighbour(),s=g.lead;
   const back=!!s.followed;
   const line=back?n.more:n.answer;
   const opts=[];
   const choose=(mode,t)=>option(t,decide(t,()=>{
      s.mode=mode;s.said=t;s.date=g.day;
      thought(n.who,t,mode==='hold'?'私下约定':'征得同意');
      fact(n.item,mode==='hold'?'私下托付。':'对方点了头。我回馆后可以这样写。'+n.copy[1],mode==='hold'?'代存':'可刊',n.art);
      change('entrust')
   }));
   if(!back)opts.push(choose('hold',n.hold));
   if(s.mode!=='offer')opts.push(choose('offer',n.offer));
   if(back)opts.push(option('道声谢，照旧约告辞',decide('照旧约告辞',()=>change('favour'))));
   return talk(n.place,n.art,n.who,line,opts.join(''))
 }
 function entrust(){
   const n=neighbour(),s=g.lead;
   const words=s.mode==='hold'?['老焦把短些的一截系在我袖扣上。“省得您回家又换了衣裳。”','他把那两只靴子朝里折好。纸还是热的。','他抽出那张票，压在我手心里。有人从巷口经过，他赶紧把药包往怀里一揣。','秦姨把我里兜翻出来看了一眼，替我把底下那个小窟窿缝了。','她把碗倒扣在最上头。扣完了，又朝我看了一眼。','他递过纸条，赶紧又扯住一头。“您说的啊。”'][g.id]:
    ['“行。车号可得替我省了。回头车行的人一看，连我洗的哪辆车都知道了。”','“得，您叫画图的给我把鞋跟儿添上。省得我师父又嫌我画得像双袜子。”','“光我去讨，他准推到下个月。您登吧。可别提师兄，他就我这么一个师兄。”','“多着呢。您帮我登一声吧。说在校门外缝补摊上，认准了再拿走。”','“成啊。就认得出这两个字，旁边糊了的您可别猜。”','“那您就讲讲怎么接行。我师父说，外头的人都当我们一个人念到底呢。”'][g.id];
   return talk(n.place,n.art,s.mode==='hold'?'王同学':n.who,words,next(()=>change(s.followed?'favour':'field'),s.followed?'临走时':'回到街上'),s.mode==='hold'?'私下约定':'另有一篇可选稿')
 }
 function errands(){
   const f=issue(),r=root();
   let jobs=[[r.errand,g.day===1?echo().wait:r.proof,2],['找同事调出馆内底稿',current().desk[1],1],['请人带话，等补充答复',current().spots[1][3],1]];
   let rows=jobs.flatMap(([t,info,cost],i)=>f['job'+i]||cost+f.spent>4?[]:[[t+(cost===2?'　耗两段':'　耗一段'),decide(t,()=>{
     f.spent+=cost;f['job'+i]=true;f.booked=jobs.every((j,k)=>f['job'+k]||j[2]+f.spent>4);
     fact(t,info,i===0?'另访':i===1?'馆核':'转述');thought('等来的消息',info,'记事');
     change('wait',{wait:[t,info]})
   })]]);
   sheet('再跑一趟','<p>还有'+(4-f.spent)+'段工夫。回馆后今天就不再外出。</p>'+menuRows(rows))
 }
 function initial(){
   const r=root(),[spot,q1,ans1,q2,ans2]=cityObjects[g.id];
   const canShow=issue().seen.includes(spot)&&!g.objectTalk;
   const leave=()=>change('field');
   if(g.meeting===-1)return talk(r.site,r.art,r.person,r.hook,r.opening.map(([line],i)=>option(line,decide(line,()=>{
    g.asking=i;thought('我对'+r.person+'说',line,i===0?'承诺':'采访');fact(r.person,r.opening[i][4],'初谈',r.art);change('listen')
   }))).join('')+option('先去四下看看',leave));
   const reply=r.opening[g.meeting];
   if(g.showing){
      return talk(r.site,r.art,r.person,ans1,option(q2,decide(q2,()=>{
       g.objectTalk=true;g.showing=false;fact(r.person,ans2,'拿物件追问');change('bargain')
      }))+option('不往下问了',()=>{g.showing=false;leave()}))
   }
   let opts=g.personal?'':[[r.guess,'主观猜测'],[r.feeling,'感想']].map(([line,tag])=>option('记下'+tag+'　'+line,()=>{thought(r.site,line,tag);g.personal=true;leave()})).join('');
   if(canShow)opts+=option(q1,decide(q1,()=>{g.showing=true;fact(r.person,ans1,'对照物证');change('bargain')}));
   opts+=option(g.personal?'回到街上':'合上手记',()=>{g.personal=true;leave()});
   return talk(r.site,r.art,r.person,g.objectTalk?ans2:reply[1],opts,g.objectTalk?'已补记':'')
 }
 function listen(){
    const r=root(),row=r.opening[g.asking], [line,answer,tag,,start,q]=row;
    return talk(r.site,r.art,r.person,start,option(q,decide(q,()=>{
      g.meeting=g.asking;delete g.asking;
      fact(r.person,answer,tag,r.art);change('bargain')
    }))+option('先不打听了，待会儿再来',()=>change('field')))
 }
 function firstTalk(){
   const i=g.spot,frames=current().walk.talks[i],who=current().spots[i][0],reply=g.replies;
   const [role,line,choices]=frames[g.beat], label=role==='对方'?who:'王同学';
   const opts=typeof choices==='function'?choices(reply[0]):choices;
   function go(){
      if(++g.beat===frames.length){
        const warm=frames.extra?reply[1]===frames.extra[reply[0]][4]:reply[0]===frames.warm;
        issue()['warm'+i]=warm;
        change('look')
      }else render()
   }
   return talk(firstLeads[g.id].title,(g.id+6*(g.day-1))+'-'+i,label,typeof line==='function'?line({},...reply):line,
     opts?opts.map((t,j)=>option(t,decide(t,()=>{reply.push(j);go()}))).join(''):next(go))
 }
 function look(){
   const i=g.spot,f=issue(),series=g.id+6*(g.day-1),[n,t,q,a]=current().spots[i],obj=isObject(n),pic=series+'-'+i;
   if(!f.seen.includes(i)){f.seen.push(i);fact(n,t,obj?'物证':'口述',pic)}
   const replies=(f.talks??={})[i]??=[];
   const pairs=[[q,a],...(fieldFollowups[series]?.[i]||[])];
   const open=obj||f['warm'+i]||f.seen.length>1||f.job1||replies.includes('peace');
   const follow=pairs.map(([ask,ans],j)=>{
     if(replies.includes(j))return '';
     if(!obj&&j===guardedTopic(series,i)&&(!open||!replies.length))return '';
     return option(ask,decide(ask,()=>{
        if(!open&&replies.length){change('refusal');return}
        replies.push(j);fact(n,ans,obj?'细查':'追问',pic);render()
     }))
   }).join('');
   const peace=!open&&secondThought[n]?option(secondThought[n][0],decide('缓一缓再问',()=>{replies.push('peace');render()})):'';
   const last=replies.at(-1),ans=last==='peace'?secondThought[n][1]:pairs[last]?.[1]||t;
   const south=g.shun?.modern&&g.day===1;
   const compare=south&&southClips(g).length>=2?option('翻开本子，把两页放到一起。',()=>openCase('pair')):'';
   const windowAsk=south&&i===0&&g.shun.theory?.road&&!g.shun.window?option('“借您柜台后头那块地方，站一会儿成吗？”',decide('和掌柜换个位置',()=>atShop('southFront')),'ix-newend'):'';
   return talk(firstLeads[g.id].title,pic,n,ans,windowAsk+follow+peace+compare+option('收好本子，回到街上',()=>change('field')),replies.length?'补记':'已记入线索本')
 }
 function harmed(){return g.news===2||g.news===1&&g.meeting===0}
 function broken(){return (g.meeting===0||g.asking===0)&&harmed()||g.days[1].signed&&g.reply!==1}
 function trusted(){return !harmed()&&[0,1].includes(g.meeting)}
 function followup(){
   const r=root(),canSpeak=!harmed()||issue().job0, [words,question,spoken]=calls[g.id].follow;
   if(issue().out&&harmed()&&!issue().verified&&!issue().apologized)return talk(r.site,r.later,r.person,issue().answer,
     option('收起笔，把昨天的报纸交给对方。',decide('回来道歉',()=>change('revisit')))+option('先走一步',()=>change('field')));
   if(issue().out)return talk(r.site,r.later,r.person,issue().answer,next(()=>change('field'),'回到街上'));
   return talk(r.site,r.later,r.person,words,
    option(question,decide(question,()=>{
      const msg=g.shun?.lie?'昨儿我娘去买布，掌柜把钱匣子推到柜底下去了。您还想问什么？':canSpeak?spoken:echo().closed;
      issue().out=true;issue().answer=msg;issue().verified=canSpeak&&!g.shun?.lie;
      fact(r.person,msg,'回访',r.later);change('wait',{wait:[r.person,msg]})
    }))+option('先去别处看看',()=>change('field')))
 }
 function proofQuiz(){
   const [question,...answers]=current().puzzle;
   return talk('校对桌','proof','老校对',question,answers.slice(0,3).map((t,i)=>option(t,()=>{
    if(i!==answers[3]){toast(answers[4]);return}
    issue().quiz=true;thought('核稿',t,'核对');change('desk')
   })).join('')+option('还拿不准，先留个问号',()=>change('desk')))
 }
 function deskPage(){
   const r=root(),f=issue(),one=g.day===1,l=current();
   let available=one?g.meeting>=0:f.verified||f.job0;
   const drafts=[
    [f.seen.length===3?l.report[0]:l.desk[0],f.seen.length===3?l.report[1]:l.desk[1],f.seen.length===3?'现场合稿':'馆内短讯'],
    one?[r.extraTitle,g.meeting>=0?r.opening[g.meeting][3]:'',g.meeting===0?'这段话涉及先前的约定':'另写一稿']:[harmed()?'本报补正':'追访札记',harmed()?r.fix:r.proof,harmed()?'占用此版补正':'跟进采访'],
    one?[r.riskTitle,r.risk,'照来话发排，尚未核清']:null,
    ['撤下此稿','另用馆内短讯补空。原有采访照常保留。','暂缓']
   ];
   if(f.signed)drafts[1]=['本报署名补正','昨日《'+g.days[0].draft.title+'》一稿，由本人执笔。未经本人核实便付印，相关说法撤回，谨向当事人致歉。记者 王同学','由我署名'];
   if(one&&f.job0)drafts.push(['再访 · '+l.title,echo().wait,'另访所得，保留消息来源']);
   if(one&&g.objectTalk)drafts.push([...cityObjects[g.id].slice(-2),'出示物件后得到的说法']);
   if(g.lead.mode==='offer'&&!g.lead.published)drafts.push([...neighbour().copy,'获准登报 · '+neighbour().who]);
   if(g.shun)for(const ix of shunDrafts(g))drafts.push([...shunTags[ix],ix===2?'车行底联 · 文中有真名':'永顺 · 搭手钱']);
   if(g.shun&&one)drafts.push(['永顺学徒卷款逃走，翻墙跌伤','昨南街永顺商行短钱二吊。据邻人称，亲见该店学徒携钱越墙，失足跌伤右臂。','编一名目击者，赌一回销数','fabricated']);
   if(!one&&g.shun?.lie){
     available=true;
     drafts[1]=['本报更正：永顺并未失窃','昨报所载永顺失窃一事，全系记者杜撰。该店并未短钱，亦无邻人目睹学徒翻墙。谨向受累学徒及家人赔罪。记者 王同学','署名撤回失实报道','retract']
   }
   if(g.shun?.hint&&!one)drafts.push(['两吊系搬货工钱','本报昨提两吊钱，系永顺另列的搭手脚价。账上并未失款，特此说明。','澄清昨日的题目','clarify']);
   const modern=g.shun?.modern;
   const custom=modern?mark('<b>自己写一篇</b><span>选题目，配引文</span>'+svg('arrow-right'),()=>change('column'),'sc-create')+mark('对照两页材料　'+southClips(g).length+' 件',()=>openCase('pair'),'ix-link sc-check'):'';
   const selection=drafts.map((a,i)=>!a||i===1&&!available?'':option('<small>'+a[2]+'</small><b>'+a[0]+'</b><span>'+a[1]+'</span>',decide('选稿 · '+a[0],()=>{
     const changed=f.draft?.id!==i;
     f.draft={id:i,title:a[0],body:a[1],kind:a[3]};
     if(changed){f.side=[];delete f.board}
     change('layout')
   }),'ix-draft'+(a[3]==='fabricated'?' ix-lie':''))).join('');
   const ask=!one&&g.shun?.lie?'编辑把昨天的报推过来。“我问过了，永顺没丢钱。这期怎么登，你想好。”':f.signed?'我说过，今天这句补正底下，得有我的名字。':one&&g.meeting===0?'答应过的话　'+r.opening[0][0].replace(/^.*?。(?=“)/,''):one?'哪一句能见报？今晚还有一栏空着。':harmed()?'昨天那张报还在街上传。今天要补一句吗？':'旧报放在左手边，先看看今天有了什么新话。';
   return stage('回馆核稿','floor','<div class="ix-page"><h1>'+l.title+'</h1><p>'+ask+'</p>'+(custom?'<div class="sc-tools">'+custom+'</div>':'')+'<div class="ix-drafts">'+selection+'</div><div class="ix-controls">'+mark('回到现场',street,'ix-link')+(f.quiz?'<small>已复核</small>':mark('请老校对帮忙复核',()=>change('quiz'),'ix-link'))+'</div></div>','ix-table')
 }
 // 将当天采访和校样交给原有版房。只把排版和销量写回五日存档。
 function workbench(f=issue()){
   if(!f.board){
     const slots=[...(f.draft.id===3?[]:[g.id]),...f.side,-1,-1,-1].slice(0,3);
     f.board={slots,slot:Math.max(0,slots.indexOf(-1)),edits:[]};
   }
   return f.board
 }
 // 销量只看落版的版本。更正无论排在哪一栏都算履约。
 function market(d,slots,a){
   const pos=slots.indexOf(g.id),f=g.days[d-1];
   if(!slots.some(id=>id>=0))return null;
   if(g.shun?.modern){const effect=southHeat(g,d,slots,a);if(effect!==undefined)return effect}
   if(d===2&&g.shun?.lie){
     if(pos>=0&&a.kind==='retract')return {label:'署名更正，老订户续订',copies:42};
     return {label:'失实报道未更正，街坊退订',copies:-196}
   }
   if(pos<0)return null;
   if(a.kind==='fabricated')return {label:'失窃传闻引来抢购',copies:[420,266,154][pos]};
   if(d===1&&a.id===2&&!a.cut)return {label:'未经核实的来话',copies:[112,70,42][pos]};
   if(a.cut||f.quiz||f.verified||f.seen.length===3||a.id>=4)
     return {label:a.cut?'付印前重核':'有据可查的报道',copies:[84,56,28][pos]};
   return null
 }
 function inEdition(fn,d=g.day){
   const f=g.days[d-1],a=f.draft,b=workbench(f),main=g.id;
   const copyById=paper(d).map((item,i)=>i===main?[a.title,a.body]:item.desk);
   const field=f.seen.length>0||f.out||f.job0||(a.id>=4&&!a.kind)||(d===1&&g.meeting>=0);
   const deep=f.quiz||f.verified||f.job0||(d===1&&(g.objectTalk||g.meeting>=0))||(a.id>=4&&!a.kind);
   const run={...b,day:d,copyById,south:g.shun?.modern,seen:f.seen,questions:deep?{checked:true}:{},tipLead:main,
     get market(){return market(d,this.slots,a)},
     plan:copyById.map((_,id)=>id!==main?1:a.id===3?0:field?2:1),
     refreshEdition(state){
       Object.assign(b,{slots:state.slots,slot:state.slot,edits:state.edits});
       f.side=b.slots.filter(id=>id>=0&&id!==main);
       const top=game.querySelector('.ix-stage')?.scrollTop||0;
       render();game.querySelector('.ix-stage').scrollTop=top
     }};
   return readIssue(run,fn)
 }
 function layoutPage(){
   const content=inEdition(layout);
   return stage('版面编排','floor',content,'ix-edition')
 }
 function printDraft(){
   const f=issue();
   return workbench(f).slots.includes(g.id)?f.draft:{id:3,title:'撤下此稿',body:'此稿暂缓刊发。'}
 }
 function sendProof(){
   if(!inEdition(fullySet))return toast('头条、短讯和边栏都得有稿。');
   preparePress();
   const f=issue(),a=printDraft();
   if(g.shun?.modern&&g.day===2&&f.adChoice!=='stand'&&(a.head==='alias'||a.head==='fare'||a.voice==='name'||shunTags.slice(1).some(x=>x[0]===a.title)))return change('advert');
   change('call')
 }
 function runPress(){
   inEdition(()=>startPressRun(()=>{
     set(key+'.sound',sound);
     const mute=game.querySelector('.ix-knobs button');
     mute.innerHTML=svg(sound?'speaker-high':'speaker-slash');
     mute.setAttribute('aria-label',sound?'静音':'开启声音')
   }))
 }
 function editionClick(value){
   const [cmd,param]=value.split(':');
   if(cmd==='after-press')return afterPress();
   if(cmd==='press-replay')return runPress();
   if(cmd==='quiz')return change('desk');
   if(cmd==='pressure')return sendProof();
   if(cmd==='close')return closeModal();
   inEdition(()=>editionAction(cmd,Number(param)))
 }
 function editionsInJournal(){
   const saved=g.days.filter(f=>f.sales);
   if(!saved.length)return '';
   return '<div class="ix-backissues">'+saved.map(f=>{
     const d=g.days.indexOf(f)+1;
     return mark(svg('newspaper')+'第'+ord[d-1]+'期　'+f.sales.sales+' 份',()=>inEdition(()=>editionPreview(day(d)+' · 售出 '+f.sales.sales+' 份'),d),'ix-link')
   }).join('')+(saved.length===2?'<b>两期共售 '+(saved[0].sales.sales+saved[1].sales.sales)+' 份</b>':'')+'</div>'
 }
 function pencil(){
   const f=issue(),a=printDraft();
   if(g.day!==1||!(a.id===2||a.id===1&&g.meeting===0))return '';
   return option(a.cut?'看看改过的两行':'拿红笔改这一段',()=>change('redline'))
 }
 function redline(){
   const a=issue().draft,r=root(),risk=a.id===2;
   const [phrase,title,body]=galleyNotes[g.id][risk?1:0];
   const from=risk?r.risk:r.opening[0][3],headline=risk?r.riskTitle:r.extraTitle;
   const commit=use=>{
     a.cut=use;a.title=use?title:headline;a.body=use?body:from;
     change('call')
   };
   const notice=risk?'老校对把笔尖抵在这句话上。“这几个字，你敢替他说准了？”':r.opening[0][0];
   return stage('清样校改','proof','<div class="ix-page ix-pencil"><h1>付印前一校</h1><p>'+notice+'</p><section><small>初样</small><h3>'+headline+'</h3><p>'+from.replace(phrase,'<del>'+phrase+'</del>')+'</p></section><section><small>拟改</small><h3>'+title+'</h3><p>'+body+'</p></section><div class="ix-controls">'+option('照初样排',decide('保留原句',()=>commit(false)),'ix-link')+option('换上改稿',decide('校改 · '+phrase,()=>commit(true)),'ix-red')+'</div></div>','ix-table')
 }
 function revisit(){
   const r=root(),f=issue(),voice=g.shun?.lie?'您认得那个邻人？领我见见他，我就问他一句，我哪只手拿的钱。':galleyNotes[g.id][2];
   return chain(r.site,r.later,[[r.person,voice],['王同学','我把昨天那张报摊开，在自己的稿子底下签了名。纸推到一半，我停了下来。']],null,()=>
     option(g.shun?.lie?'“没有这个人。那几句话是我编的。今晚我署名更正。”':'“昨天那篇是我写的。今晚我在报上给您赔个不是，底下签我自己的名。”',decide('署名补正',()=>{
       f.signed=true;f.verified=true;
       f.answer='“行。这回我留一份，您也留一份。”';
       thought('署名补正','我答应在今天的补正下署自己的名。','承诺');
       fact(r.person,voice,'私话',r.later);change('wait',{wait:[r.person,f.answer]})
     }))+option('“欠您一句对不住，报纸您收好。”',decide('只向本人致歉',()=>{
       f.apologized=true;f.answer='“报纸留下吧。刚才那句话，我听见了。”';
       fact(r.person,voice,'私话',r.later);change('field')
     })))
 }
 function callPage(){
   const f=issue(),r=root(),a=printDraft();
   const copy=inEdition(publishedCopy),est=inEdition(issueScore);
   return chain('付印前','desk',[
     ['值班编辑',g.day===1?'小王，清样出来了。楼下等着开机，你再过一眼。':'楼下的电话，找你的。听筒搁桌上半天了，快去。'],
     g.day===1?['王同学',a.id===3?'这次把稿子压一压。':'“'+a.body+'”']:['听筒里',echo().phone],
     ['排字房',copy.map(([name,title])=>'<b>'+name+'</b>　'+esc(title)).join('<br>')+'<br>预计售出 '+est.sales+' 份。'],
     a.kind==='column'&&a.voice==='xu'?['王同学','那半袋豆子只有老许说过。他特意叫我别提。我把这个“许”字圈了两圈。']:a.kind==='fabricated'?['王同学','哪来的邻人？翻墙那两个字，还是我嫌“走了”不够扎眼，临时添上的。<br>楼下已经在问，这一期要不要多印几捆。']:g.day===1&&g.meeting===0&&a.id!==3?['王同学','排字工伸手来接清样。我想起白天答应过的话。<br>'+r.opening[0][0]]:['值班编辑',g.day===2&&g.shun?.lie&&a.kind!=='retract'?'小王，那孩子专程送来一张条子。今儿还不更正，明天人家拿什么去跟街坊解释？':a.id===3?'你那篇我先收在抽屉里了。空下来的地方，这几条正好填满。':'楼下催第三回了。还有字要动吗？']
   ],null,()=>option(a.kind==='fabricated'?'“照这个排。叫楼下多印几捆。”':'开机，照清样印',decide('付印 · '+a.title,()=>{
     f.draft=a;
     if(g.day===1){
       g.news=a.cut?0:a.kind==='fabricated'?2:a.voice==='private'?1:a.id;
       if(g.shun){g.shun.lie=a.kind==='fabricated';g.shun.hint=a.head==='hint'}
     }else{
       g.reply=a.id;
       if(g.shun){
         const r=g.shun;
         r.cleared=a.kind==='clarify';r.sourceBurned=a.voice==='xu';
         r.correctionPos=(r.cleared||a.kind==='retract')?f.board.slots.indexOf(g.id):-1;
         if(a.voice==='name')r.print=2;
         if(f.adChoice==='stand'&&(a.head==='alias'||a.head==='fare'||a.voice==='name'||shunTags.slice(1).some(x=>x[0]===a.title)))r.pledge='stand';else if(f.adChoice==='yield'&&a.id===3)r.pledge='yield';
         if(r.sourceBurned)thought('老许的车','我把他名字交给排字工的时候，还觉得只登一个姓，兴许没人认得。','失约')
       }
     }
     if(a.cut)thought('红笔划掉的字',galleyNotes[g.id][a.id===2?1:0][0],'校改');
     if(a.kind==='fabricated')thought('那位邻人','排字工问，要不要把邻人的姓添上。我说他不愿留名。其实压根儿没这个人。','私记');
     if(f.signed&&a.id!==1)thought('没登的补正','清样上找不到我的名字。我没能做到。','失约');
     if(g.shun){const draft=shunTags.findIndex(row=>row[0]===a.title);if(draft>=0)g.shun.print=draft}
     if(a.title===neighbour().copy[0])g.lead.published=g.day;
     f.printed=copy.map(([,title,body])=>[title,body]);
       f.sales=est;
     for(let [title,t] of f.printed)fact(title,t,'当日晚报');
     thought('今夜付印',a.id===3?'我把稿子抽了下来。':a.body,'已刊');floorSound('paper');change('print');runPress()
   })) +(a.kind==='fabricated'?option('划掉编出来的几句，换一篇。',()=>change('desk')):pencil())+option('再排一下版面',()=>change('layout'))+(a.kind==='fabricated'?'':option('回去改稿',()=>change('desk'))))
 }
 function printedPage(){
   const f=issue();
   return inEdition(()=>{
     const {sales,target,reach,rating,impact}=f.sales??=issueScore();
     const prev=g.days[0].sales;
     const total=g.day===2&&prev?'<div class="ix-total">首期 '+prev.sales+' 份　<b>两期共售 '+(prev.sales+sales)+' 份</b></div>':'';
     const headline=f.printed[0][0];
     const lines=f.printed.map(([h],i)=>slotNames[i]+'　'+esc(h)).join('<br>');
     const tray='<aside class="ed-tray paper"><div class="ed-tray-title"><h2>晚报出街</h2><span class="ed-rating">'+rating+'</span></div>'+
       '<div class="ed-totals"><div>'+(sales>=target?'超出目标':'距目标还差')+'<b>'+Math.abs(sales-target)+' 份</b></div><div>传播度<b>'+reach+'</b></div></div>'+total+(impact?'<span class="ix-bump">'+impact.label+'　'+(impact.copies>0?'+':'')+impact.copies+' 份</span>':'')+
       '<section class="ed-letter"><h3>'+svg('newspaper')+'报摊上</h3><blockquote>“卖报喽！今儿的《京报》——'+esc(headline)+'！”</blockquote><p>'+lines+'</p></section></aside>';
     const controls='<div class="ed-commands">'+button('read',svg('magnifying-glass')+'放大','back')+
       button('press-replay',svg('arrow-clockwise')+'重播','back')+'</div>';
     return stage('晚报出街','floor','<section class="ed-room ed-print"><div class="ed-board">'+newspaper()+tray+controls+editionGoals(true)+'</div></section>','ix-edition')
   })
 }
 function afterPress(){
    if(g.day===1){g.shun?atShop('rain'):change('boy')}
    else{
      const read=(d,i)=>g.days[d].side.includes(i)||g.id===i&&[g.news,g.reply][d]!==3;
      g.memory={paper:g.id===5&&g.meeting!==-1,tea:g.id===4&&trusted(),shop:g.id<=2&&trusted(),help:g.id===2&&trusted(),student:g.id===3&&trusted()&&g.reply!==3&&g.days[1].seen.length===3,printed:read(0,3)&&g.news!==2,replies:read(1,3),open:g.reply===1};
      if(g.shun)return atShop('second');
      g.day=3;g.found={};change('arc')
    }
 }
 function paperBoy(){
   const boy=delivery[g.boy];
   if(!boy)return chain('报馆后门','gateboy',[['王同学','最后一捆报滑到台阶底下。送报的小孟蹲下来，把湿了的那张抽出来，搁在膝盖上。'],['小孟','“湿成这样，卖不出去了。得，留给我自个儿念吧。昨儿在茶摊念错个字，叫人笑到今早。”']],null,()=>delivery.map((m,i)=>option(m.line,decide(m.line,()=>{
     g.boy=i;thought('门口碰见小孟',m.line,'闲话');change('boy')
   }))).join(''));
   return talk('报馆后门','gateboy','小孟',boy.there,next(()=>{
     g.day=2;const f=issue();
     const index=[1,2,0][g.boy];f['job'+index]=true;
     const details=[current().desk[1],current().spots[1][3],root().proof][g.boy];
     fact(boy.source,details,'清早捎到');thought('小孟的回音',boy.morning,'记事');
     change('boy2',{boyDetail:details})
   },'次日清晨'))
 }
 function learn(){
   const n=neighbour(),l=learning[g.boy],s=g.lead;
   const run=s.mode==='hold'||s.mode==='offer'?'“你待会儿见着'+n.who+'，替我捎句话，明儿老地方见。”':'“你认识'+n.who+'吗？听说有东西托人捎给报馆，能替我捎来吗？”';
   return chain('小孟的难处',l.art,[['王同学',l.first],['小孟',l.ask]],null,()=>
     [l.other,l.action,run].map((t,i)=>option(t,decide(t,()=>{
       g.lesson=i;g.advice=t;thought('小孟来找我',t,'十八日');
       if(i===2){
         s.errand=true;
         if(!['offer','hold'].includes(s.mode)){
           s.mode='late';fact(n.item,n.late,'小孟捎到',n.art)
         }else fact(n.who,'明日再到'+n.place+'碰头。','小孟带回的口信');
       }
       change('learnt')
     }))).join(''))
 }
 function learnt(){
   const l=learning[g.boy],s=g.lead,n=neighbour();
   const lines=g.lesson!==2?[['小孟',g.lesson?l.away:l.stay]]:
     s.mode==='late'?[['小孟','哪儿啊？您给指指。……得嘞，我认得。'],['小孟折回来时',n.runner],['王同学',n.late]]:
     [['小孟','您明儿可得去。要不人家觉得我跟他编瞎话，往后谁还肯信我。'],['过了一会儿 · 小孟','约好了。明儿我顺路还得去一趟，您留份报给我带过去。']];
   return chain('三月十八日',l.art,lines,()=>change('arc'),null,'去找周小满')
 }
 function farewell(){
   const n=neighbour(),s=g.lead;
   const earlier=s.mode==='late'?['小孟带回的东西',n.late]:[day(s.date)+' · 我说过',s.said];
   const words=s.published?n.printed:s.mode==='hold'?n.quiet:s.mode==='late'?'东西拿到了？我还以为，今儿得我自个儿上报馆去。':[
     '报没登也好。车行门口那块墙，我瞧着都快糊出一层砖来啦。',
     '没在报上看见那双靴子。我又描了一双，这回不怕水。',
     '今儿我娘问我，怎么报上没有药铺的事儿。您可千万别当着她提我垫名的事。',
     '报上没找着取信的地方。我先叫卖糖的帮我往街坊家里传了传。',
     '茶钱挣了几个，全买报找那俩字去了。得，下回给我个准信。',
     '没见着您说的那篇。您上窗边来，听听今儿他们怎么念的。'][g.id];
   const both=s.followed||s.errand||s.approach===2;
   return chain(n.place,n.art,[earlier,[n.who,words],['王同学',n.task]],null,()=>{
     const decisions=[n.private,n.public].map((t,i)=>{
       if(!both&&i!==Number(!!s.published))return '';
       return option(t,decide(t,()=>{
         s.direction=i;thought(n.place,t,'约定');change('arranged')
       }))
     }).join('');
     return decisions+option('把手头的事交代清楚，先走一步',decide('物归原主',()=>{
       thought(n.place,'人都到跟前了，我却抽不开身。回去的时候，路过那条巷子，我没敢往里看。','感想');change('arc')
     }))
   })
 }
 function routeEnd(){
   const n=neighbour(),s=g.lead;
   return n.ends[s.direction]
 }
 function newEnd(){
   if(g.lead.direction==null)return '';
   const [title,t,voice,good,rough]=routeEnd();
   return option(t,decide(t,()=>{
     g.final={title:root().title+'　'+title,body:g.relation===2?rough:good,arc:arcEndings[g.end][0],newTitle:title};
     thought('最后一笔',g.final.body,'感想');change('returnItem')
   }),'ix-newend')
 }
 function lastWords(){
   const [title,t,voice]=routeEnd(),n=neighbour();
   const who=[['乘客','拾簿人'],['送帖人','送帖人'],['小顺','师兄'],['母亲','秦姨'],['抱孩子的妇人','写信的学生'],['老街坊','阿禄']][g.id][g.lead.direction];
   const line=g.lead.published?'那张剪报还夹在手记里。这两天翻得勤，折痕上已经起了毛。':g.lead.mode==='late'?'我解开小孟当日捎来的纸包。捆报的绳结他打得好，轻轻一抽就散了。':'我去摸那件东西。手伸到半道，想起这几天来还有好多话没记下来。';
   return chain(n.place,n.art,[['王同学',line],[who,voice],[title,g.final.body]],()=>change('parting'),null,'再去报馆门口看看')
 }
 function deliveryEnd(){
   const l=learning[g.boy],b=delivery[g.boy],i=g.lesson;
   const end=[b.end,l.after,l.fate][i];
   return chain('报馆门前',g.boy===0&&i!==2?'nighttype':g.boy===1?'raintea':'gateboy',
     [['三月十六日　散工前',b.line],['十八日，我又说',g.advice],['小孟',[b.voice,l.later,l.trip][i]],['三月二十日',end]],()=>{
       g.final.delivery=end;
       g.final.words=g.advice;g.final.letter=g.letter;
       if(!book.some(x=>x.body===g.final.body&&JSON.stringify(x.after)===JSON.stringify(g.final.after)&&x.arc===g.final.arc&&x.delivery===end&&x.letter?.act===g.letter?.act)){book.push(g.final);set(key+'.book',book)}
       thought('又遇见小孟',end,'五日回音');change('final')
     },null,'收笔')
 }
 function dawn(){
   const r=root(),msg=g.shun?.hint?'王先生，昨儿的两吊钱，街坊都说是我拿了。您问问柜上，到底丢没丢？　魏顺':g.shun?.lie?'小王先生，您说我翻墙。我们铺子后头是家浴堂。您来瞧瞧，翻过去可不就掉池子里了？钱一文没少。劳您明儿也登一回。　魏顺':g.days[0].draft.cut?galleyNotes[g.id][g.days[0].draft.id===2?1:0][3]:g.news===2?echo().rumor:harmed()?r.hurt:current().bridge;
   return chain('清晨来信',r.later,[['王同学','门房从窗缝里递进来一张折了四折的纸。“给你的。人刚走。”'],['纸上写着',msg],['老陈',['永顺那本叫人领走了？我家铺子也用蓝皮本子。他怎么就认得是自己的？','明儿我去道喜。老号叫我往东，新铺又叫我往西，到底上哪儿去？',g.shun?.lie?'我给永顺打过电话了。人家没丢钱。小王，昨天那个说亲眼看见的，你上哪儿找来的？':'货单上那个时辰，是车到门口，还是货进了屋？替我问问收货的人。','听说贴了五个校名。五家都派人来？信在哪儿，借我瞧瞧。','她肯签名了？签在哪一句底下？你把原信也带去。','老周嘴上说念不错。我把校样跟手记搁他跟前，你猜怎么着？念了三遍，三遍都不一样。'][g.id]]],null,()=>option('接着查《'+current().title+'》',()=>{
    fact('捎来的话',msg,'昨日回音',r.later);thought('再到'+r.site,msg,'回音');street()
   })+option('留在馆里看稿',()=>{fact('捎来的话',msg,'昨日回音');change('desk')}))
 }
 function enterArc(){
   let scene=arcScene(g.path,g.memory);
   g.day=scene.day;
   for(const k of arcState(g.path,g.memory).notes)g.found[k]??=g.day;
   if(scene.end!==undefined){g.end=scene.end;change('end');return}
   if(g.shun){
     const last=g.path.at(-1);
     if(last==='night'){pan=0;return atShop('third')}
     if(['leave','proofs','unwilling'].includes(last)){pan=0;return atShop('fourth')}
   }
   if(g.path.at(-1)==='begin'&&!g.moments.three){change('aside3');return}
   if(scene.day===4&&!g.moments.four){change('aside4');return}
   change('arc')
 }
 function reply3(){
   const r=root(),message=g.shun?.lie?(g.reply===1?'劳驾，再给我两张昨晚的报。我娘要带去布铺，另一张……我自个儿留着。':'我在摊子边站了半天。报上的字我认不全，就找您那个王字。没找着。'):g.days[1].signed?(g.reply===1?'我看见您那个王字了。人家问我瞧什么，我说，瞧瞧谁肯认这件事。':'我把报翻了个遍。小王，昨儿您怎么答应我的？'):harmed()?(g.reply===1?'昨儿那条补正，我剪下来了。头一张也没舍得扔。':'头一天那份报我还留着呢。您先别走。'):g.meeting>=0&&g.news===3&&g.reply===3?'前天那份报我翻了好几遍，没找着咱们说的那件事。':'';
   const lead=g.shun?'周先生还在门房等。隔着玻璃，我看见小顺抬起左手想敲门，又缩了回去。':g.meeting<0&&g.asking==null&&!issue().out?'有人托门房来问，前天跑这条新闻的是哪一位。我把周先生的底稿收好，出去见人。':'周先生在门房坐下了。我刚收好底稿，听见外头有个熟声音喊“小王”。';
   return chain(r.site,r.later,[['王同学',lead],...(message?[[r.person,message]]:[]),[r.person,calls[g.id].third]],null,()=>r.ask3.map((t,i)=>option(t,decide(t,()=>{
     g.moments.three=i?'sent':'stayed';
     let msg=i?r.miss3:r.detail3;
     thought(r.person,t,'三月十八日');fact(r.person,msg,'追访',r.later);
     if(i===0&&!broken()){
      if([0,4].includes(g.id))g.memory.tea=true;
      if(g.id<=2)g.memory.shop=true;
      if(g.id===5)g.memory.paper=true;
     }
     change('echo3',{replyText:msg})
   }))).join(''))
 }
 function disposition(){
   if(broken()||g.shun?.lie&&g.reply!==1||g.shun?.hint&&!g.shun.cleared&&g.shun.delivery!=='hand')return 2;
   if(harmed())return g.reply===1&&g.moments.four==='private'?1:2;
   const earnedBack=g.moments.three==='stayed'&&g.days[1].verified&&g.reply===1;
   return (trusted()||earnedBack)&&g.moments.four==='private'?0:1
 }
 function reply4(){
  const r=root(),v=r.opening[g.asking??g.meeting]?.[0];
  return chain(r.site,r.art,[['王同学',!v?'十六日那天，我没来得及跟'+r.person+'说上话。':r.site+'。我还记得头一回说话时，自己是怎么开的口。<br>'+v],[r.person,r.ask4]],null,()=>
   calls[g.id].fourth.map((t,i)=>option(t,decide(t,()=>{
     g.moments.four=i?'office':'private';thought('答复'+r.person,t,'心里话');g.relation=disposition();
     const result=g.shun?['“我在后门等您。这回信口的线我自己解。”','“能让我先把里头那张小的抽出来吗？”','“那我自己去。信的事您就当没听见吧。”'][g.relation]:echo().answer[g.relation];
     fact(r.person,result,'当面答复',r.art);change('echo4',{replyText:result})
   }))).join(''))
 }
 function playArc(){
   const sc=arcScene(g.path,g.memory);
   if(sc.end!==undefined){g.end=sc.end;return ending()}
   const place=arcPlaces[sc.art]||sc.title;
   const choices=sc.options;
   if(g.shun&&g.path.at(-1)==='check'){
     sc.lines=[['王同学','小顺看见我手里的蓝布包，忙把手背到身后。'],['小顺',g.shun.letter==='sealed'?'女校那位说信在您那儿。您先替我收着。我怕手上沾着泥。':'包是跟人家借的。还的时候，带子我都给缝好了。'],['王同学','“那天去哪儿送过信，能不能和我说说？”'],['小顺','问就问。您拿纸出来干吗？']];
   }
   if(g.shun&&g.path.at(-1)==='write'&&!arcState(g.path,g.memory).help)sc.lines[0]=['小顺','前儿铺里也这么叫我摁手印。说得可好听了，纸上写的却是我自己摔的。'];
   if(g.id===2&&g.relation===2&&g.path.at(-1)==='check'){
     sc.lines=[['王同学','我把书包放在凳子上。他看见夹在本子里的那张旧报了。'],['小顺','“我就说这一次。带子是我缝的。谁背出去的，您去找女校。别再叫我写字。”']];
     sc.options=[{id:'unwilling',text:'把笔收起来，按他的话回馆。'}]
   }
   const pick=o=>()=>{
      if(sc.type==='evidence'&&['slip','proof'].includes(o.id)){toast(o.id==='slip'?'吴先生摇摇头。“这只写了她有包。谁背的？”':'“您教我怎么问，也没说那晚是谁呀。”');return}
      keep(o.text);
      if(sc.options.length>1)thought(sc.title,o.text,'我的选择');
      g.path.push(o.id);enterArc();
   };
   if(g.beat>=sc.lines.length&&sc.type==='route'){
     const markup=routeMap(sc).replace(/data-do="arc-choose:([^"]+)"/g,(m,id)=>{
       const o=choices.find(c=>c.id===id);if(!o)return '';
       const f=pick(o);actions.push(f);return 'data-ink="'+(buttons.push(f)-1)+'"'
     }).replace('data-do="arc-prev"','data-ink="'+(buttons.push(()=>{g.beat--;render()})-1)+'"');
     return stage('城南走访图','',markup,'ix-map')
   }
   if(g.beat<sc.lines.length){
     const [who,line]=sc.lines[g.beat];
     const last=g.beat===sc.lines.length-1;
     return talk(place,sc.art,who,line,next(last&&sc.options.length===1?pick(sc.options[0]):()=>{g.beat++;render()},last&&sc.options.length===1?sc.options[0].text:'继续'),sc.title+'　'+(g.beat+1)+' / '+sc.lines.length)
   }
   return talk(place,sc.art,sc.title,sc.ask||sc.lines.at(-1)?.[1]||'怎么答？',sc.options.map(o=>option(o.text+(o.detail?'<small>'+o.detail+'</small>':''),pick(o))).join(''),'留给我的选择')
 }
 function ending(){
   const [h,im,p,q]=arcEndings[g.end];
   return chain('京报馆',im,[[h,p],['王同学',q]],()=>{if(g.shun){pan=0;return atShop('fifth')}change('coda')},null,g.shun?'再走一趟南街':'去看那条旧闻')
 }
 function coda(){
   const r=root();
   const oldLine=g.asking!=null?r.opening[g.asking][0]:g.meeting<0?'那天没能说上话。我把笔帽扣好，赶回了报馆。':r.opening[g.meeting][0];
   return chain(r.site,r.art,[[g.meeting<0&&g.asking==null?'十六日，没问成的话':'十六日，我说过',oldLine],['回头翻那张报',g.news===3?'那一栏，我换了别的稿。':g.days[0].draft.body],['三月二十日',echo().detail[g.relation]+' '+echo().closing]],null,()=>r.coda.map(([t,...choices],i)=>option(t,decide(t,()=>{
    g.final={title:r.title+'　'+t,body:choices[g.relation],arc:arcEndings[g.end][0]};
    
    thought('最后一笔',g.final.body,'感想');change('parting')
   }))).join('')+newEnd())
 }
 function portraits(){
   const v=arcVariants(g.path,g.memory);
   sheet('故人后记',arcCast.map(([name,im,ls],i)=>'<article>'+art(im)+'<div><b>'+name+'</b><p>'+ls[v[i]]+'</p></div></article>').join(''),true)
 }
 function screen(){
   if(onCover)return coverPage();
   switch(g.page){
   case 'prologue':return chain(g.beat<3?'魏染胡同':'京报馆',g.beat<3?'street':'floor',[
     ['门房','送稿子的？左边那间。哎，小伙子，伞可别往里带，搁我这儿。'],
     ['王同学','“我姓王，今儿头一天来上工。陈先生叫我一早来找他。”我收了伞，没找着往哪儿搁。'],
     ['门房','给我吧。老陈在里屋，靠窗户那个。你得叫他两声，他一看起稿子来就耳背。'],
     ['王同学','我还没来得及叫，窗根底下就有人抬头了。“老孙，你说谁耳背呢？”门房在我身后乐了。'],
     ['老陈','小王吧？坐这儿。你来得正好，我正愁这几件事没人跑。赶晚饭前能回来就成。']
   ],()=>change('dispatch'),null,'凑到窗边看看');
   case 'arrival':return arrival();
   case 'introduce':return talk(root().site,root().art,'王同学',calls[g.id].near,next(()=>{g.near=true;change('bargain')}));
   case 'listen':return listen();
   case 'dispatch':return dispatch();
   case 'inquiry':return casePage();
   case 'advert':return advertPage();
   case 'column':return columnPage();
   case 'southLater':return southLater();
   case 'shun':return apPage();
   case 'shopMap':return shopMap();
   case 'shunEnd':return talk('永顺 · 后来',southEndPic(g.final),g.final.newTitle,g.final.body,next(()=>change(g.final.after?.length?'southLater':'parting'),g.final.after?.length?'再过些日子':'去报馆门前见小孟'));
   case 'field':return fieldPage();
   case 'bargain':return initial();
   case 'talk':return firstTalk();
   case 'refusal':return talk(root().site,(g.id+(g.day-1)*6)+'-'+g.spot,current().spots[g.spot][0],({'街坊':'我就路过那么一趟，再问也还是这几句。','掌柜':'等会儿啊，客人都站半天了。您先让个道。','卖茶人':'水开了！小先生，您先容我做两笔买卖。','写信学生':'能让我一个人待会儿吗？','读报人':'我念得嘴都干了。容我喝口水。','老街坊':'那些年头的事，您催得越急，我越想不起来。'})[current().spots[g.spot][0]]||'回头再说吧，后头还好些人等我呢。',next(()=>change('field'),'先去别处看看'));
   case 'look':return look();
   case 'wait':return talk(root().site,root().later,...g.wait,next(()=>change('field'),'回到街上'));
   case 'meet2':return followup();
   case 'desk':return deskPage();
   case 'quiz':return proofQuiz();
   case 'layout':return layoutPage();
   case 'call':return callPage();
   case 'redline':return redline();
   case 'revisit':return revisit();
   case 'print':return printedPage();
   case 'boy':return paperBoy();
   case 'boy2':return chain('清晨来信',delivery[g.boy].art,[['王同学',delivery[g.boy].morning],[delivery[g.boy].source,g.boyDetail]],()=>change('dawn'),null,'拆开今早的来信');
   case 'favour':return favour();
   case 'keepsake':return talk(neighbour().place,neighbour().art,'王同学',g.letter.reply,next(()=>change('field'),'回到街上'));
   case 'threshold':return threshold();
   case 'interview':return interview();
   case 'firstAnswer':return firstAnswer();
   case 'offer':case 'returnVisit':return offer();
   case 'entrust':return entrust();
   case 'lesson':return learn();
   case 'learnt':return learnt();
   case 'farewell':return farewell();
   case 'arranged':return talk(neighbour().place,neighbour().art,neighbour().who,neighbour().reply[g.lead.direction],next(()=>change('arc'),'把这件事记在明日的手记里'));
   case 'returnItem':return lastWords();
   case 'parting':return deliveryEnd();
   case 'dawn':return dawn();
   case 'arc':return playArc();
   case 'aside3':return reply3();
   case 'aside4':return reply4();
   case 'echo3':case 'echo4':return talk(root().site,root().later,g.page==='echo4'?root().person:'王同学',g.replyText,next(()=>change(g.page==='echo3'?'lesson':['hold','offer','late'].includes(g.lead.mode)?'farewell':'arc'),'接着走'));
   case 'end':return ending();
   case 'coda':return coda();
   case 'final':return talk('收笔',g.final.shun?southEndPic(g.final):g.final.newTitle?neighbour().art:root().art,g.final.newTitle||root().title,g.final.body,(g.letter?option('拆阅四月来信',()=>postmark(g.letter),'ix-newend'):'')+option('故人后记',portraits)+option('回看行迹',timeline)+option('返回封面',()=>{onCover=true;render()}),g.final.arc);
   }
 }
 let pan=0;
 function render(){
   if(dialog.open)closeModal();
   if(game.querySelector('.ix-field'))pan=game.querySelector('.world').scrollLeft;
   if(g?.page==='dispatch'||g?.page==='dawn')pan=0;
   buttons=[];actions=[];
   game.className='ix-game'+(onCover?' ix-cover':'');
   game.innerHTML=screen();
   const board=game.querySelector('.ed-edit .ed-board');
   if(board)board.placeArticle=(id,index)=>inEdition(()=>editionPlace(id,index));
   const w=game.querySelector('.ix-field .world');if(w)w.scrollLeft=pan;
   saveNow();soundtrack.sync()
 }
 function execute(fn){
   if(!fn||busy)return;busy=true;
   try{soundtrack.start();play();fn()}finally{busy=false}
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');
  if(!onCover&&el&&(el.closest('.ix-edition')||dialog.open&&dialog.contains(el)&&['pressure','place'].includes(el.dataset.do.split(':')[0])&&g.page==='layout')){
    e.stopImmediatePropagation();if(!el.disabled)execute(()=>editionClick(el.dataset.do));return
  }
  const b=e.target.closest('[data-ink]');
  if(b){e.stopImmediatePropagation();if(!b.disabled)execute(buttons[Number(b.dataset.ink)]);return}
  if(!dialog.open&&e.target.closest('.ix-talk')&&game.querySelector('.ix-next'))execute(actions[0])
 },true);
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('.press-run'))return;
  e.stopImmediatePropagation();
  if(dialog.open||e.repeat)return;
  if([' ','Enter'].includes(e.key)&&e.target.closest('button,a,input'))return;
  const c=e.key.toLowerCase();
  let f=onCover?c==='enter'?g?resume:start:null:c==='escape'?settings:c==='n'?()=>journal(true):c==='j'?()=>journal(false):[' ','arrowright','enter'].includes(c)&&game.querySelector('.ix-next')?actions[0]:actions[Number(c)-1];
  if(f){e.preventDefault();execute(f)}
 },true);
 document.title='京报1926　见报之前　学徒受伤 · 两吊钱　南街追访版';
 render();
})();
