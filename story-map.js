'use strict';
customElements.define('jingbao-map',class extends HTMLElement{
 connectedCallback(){
 if(this.shadowRoot)return;
 const root=this.attachShadow({mode:'open'}),get=id=>root.getElementById(id);
 const origin=this.context;
 const chapters=['初入京报','两期晚报',...arcTitles];
 const assets={tea:'3-2',shop:'2-0',student:'3-1',boy:'2-3',wu:'1-1',desk:'12-3',proof:'5-1',editor:'11-3',reader:'5-0',street:'4-2'};
 const artURL=name=>(window.treeArt||window.offlineArt)?.['assets/'+name]||'assets/'+name;
 for(const key of ['paper','street','red'])this.style.setProperty('--'+(key==='red'?'brush':key),'url("'+artURL(key+'.png')+'")');
 const picture=key=>{
   const path='assets/'+(assets[key]?'ledger-'+assets[key]+'.jpg':'swallow.png');
   return '<span class="art '+key+'" style="background-image:url('+((window.treeArt||window.offlineArt)?.[path]||path)+')"></span>';
 };
 const icons={
 graph:'M3 12h6l4-7h8M9 12l4 7h8M9 12h12M16 2l-3 3 3 3M16 16l-3 3 3 3',
 cast:'M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21',
 play:'M6 4L20 12 6 20Z',close:'M5 5L19 19M19 5L5 19',
 fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 plus:'M4 12H20M12 4V20',minus:'M4 12H20',down:'M6 9L12 15 18 9',back:'M20 12H4L11 5M4 12L11 19',
 forward:'M4 12H20L13 5M20 12L13 19',check:'M4 12L9 17 20 6',
 pin:'M12 2L22 12 12 22 2 12ZM12 8L16 12 12 16 8 12Z',
 hand:'M7 11V5a1.5 1.5 0 013 0V10 3a1.5 1.5 0 013 0v7-5a1.5 1.5 0 013 0v6-3a1.5 1.5 0 013 0v7q0 7-6 7H11Q8 22 6 18l-4-6q0-3 3-2l2 2z'};
 const icon=k=>`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
 const two=n=>String(n).padStart(2,'0');
 const button=(id,label,cls='',tip='')=>`<button class="${cls}" data-act="${id}" ${tip?'title="'+tip+'" aria-label="'+tip+'"':''}>${label}</button>`;
 root.innerHTML=`<style>
 :host{display:block;width:100%;height:100%;color:#30241b;--serif:"STKaiti","KaiTi","Kaiti SC","FangSong","Songti SC",serif;--display:Ink,var(--serif);font:17px/1.55 var(--serif);--red:#952819;--line:#98765377;--pad:clamp(16px,3.3vw,76px);color-scheme:light}
 *{box-sizing:border-box}button,select{color:inherit;font:inherit;background:none;border:0;cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center;gap:.52em;white-space:nowrap}
 button:focus-visible,select:focus-visible{outline:2px solid var(--red);outline-offset:3px}button:hover{color:var(--red);background:#a56a2810}svg{flex:none;display:block}button>*{pointer-events:none}
 #app{position:relative;display:flex;flex-direction:column;height:100%;width:100%;isolation:isolate;overflow:hidden;background:#f5e6cb var(--paper) center/cover}
 #app:before{content:'';position:absolute;inset:0;z-index:-1;background:var(--street) center 54%/cover;mask-image:linear-gradient(5deg,#000 0%,#0005 48%,transparent 92%);opacity:.14;mix-blend-mode:multiply;filter:sepia(.75)}
 #app:after{content:'';position:absolute;inset:0;z-index:-1;box-shadow:inset 0 0 68px #99642d27}
 header,.bar,footer{display:flex;align-items:center;gap:20px;flex:none;padding:0 var(--pad)}
 header{height:78px;color:#fae7bf;border-bottom:4px double #c7a067;position:relative;background:linear-gradient(90deg,#1d130ce8,#271a11d9 30%,#2a1d15cd 73%,#1c130bd9),var(--street) center 25%/cover;background-color:#302313;justify-content:space-between;box-shadow:0 2px 5px #502e1922}
 .brand{display:flex;align-items:center;gap:17px;white-space:nowrap;font:19px var(--display);letter-spacing:.1em}
 .brand strong{color:#ffefc6;font:35px/1 var(--display);letter-spacing:.03em;display:flex;align-items:center;gap:5px}
 .brand small{font:10px/1 KaiTi,serif;letter-spacing:0;color:#fff3dd;background:#902a1e;padding:2px 1px;border:1px solid #cd8966;writing-mode:vertical-rl;letter-spacing:-.08em;display:block;transform:rotate(2deg)}
 .brand span{border-left:1px solid #e8c48870;padding-left:17px}
 nav{display:flex;height:100%;align-items:stretch;gap:clamp(4px,1.1vw,36px)}
 nav button{position:relative;color:#ebd8b8;padding:0 clamp(8px,1vw,18px);gap:.5em;letter-spacing:.045em;font-weight:bold}
 nav button small{font:15px/1 var(--serif);color:#c8aa7e}
 nav button.on{color:#ffebbe;background:linear-gradient(transparent 25%,#eec28417)}
 nav button.on small{color:#ffdfa6}nav button.on:after{content:'';height:6px;bottom:0;left:8%;right:8%;position:absolute;background:#dfb974;clip-path:polygon(0 100%,6% 54%,41% 54%,50% 0,59% 54%,94% 54%,100% 100%)}
 .util{display:flex;align-items:center;gap:15px}.util button{height:38px;padding:0 8px}.util .quit{border-left:1px solid #fae8b366;padding-left:18px}
 header button:hover{background:#f6c5761f;color:#fff6db}header button:focus-visible{outline-color:#ffda9b}
 .bar{justify-content:space-between;padding-top:clamp(14px,2.5vh,38px);padding-bottom:8px}
 .heading{display:flex;align-items:center;gap:17px}
 .heading:before{content:'';width:6px;height:1.8em;background:var(--red);outline:1px solid #9324167a;outline-offset:2px}
 h1,h2,h3,p{margin:0}h1{font:clamp(29px,2.6vw,50px)/1.2 var(--display);letter-spacing:.08em}
 .date{font-size:16px;color:#745036;letter-spacing:.06em}.date:before{content:'';display:inline-block;height:1px;width:26px;margin-right:15px;vertical-align:middle;background:#99744e}
 .actions{display:flex;align-items:center;gap:13px}.box,.primary,.pick{height:42px;padding:0 17px;border:1px solid #8c6c48a6;font-size:17px;line-height:1.25}
 .primary,.primary:hover{background:var(--brush) center/100% 245% no-repeat;color:#fff0d5;border:0;font-family:var(--display);padding:0 24px}.primary:hover{filter:brightness(1.18)}
 .pick{position:relative;display:flex;gap:11px;align-items:center;background:#fff7e363;box-shadow:inset 0 0 0 3px #ffedca66;letter-spacing:.02em}
 .pick select{position:absolute;inset:0;opacity:0;width:100%;height:100%}.pick:focus-within{outline:2px solid var(--red)}.pick svg:first-child{color:var(--red)}option{background:#fff1d7;color:#2a1d12}
 #jump{display:none}
 @media(max-width:820px){
 #jump{margin:8px var(--pad) 0;display:flex;justify-content:space-between;align-items:center;border-block:1px solid #ac895966;flex:none}
 #jump button{font:15px/1 var(--serif);letter-spacing:.02em;min-height:39px;flex:1;position:relative;color:#735334}
 #jump .at{color:var(--red);font-weight:700;background:#b36a3912;box-shadow:inset 0 -2px var(--red)}
 #jump button+button:before{content:'';position:absolute;height:11px;left:0;width:1px;top:14px;background:#b7986b88}
 }
 @media(max-width:430px){#jump button{font-size:13px}#jump:has(button:nth-of-type(6)) button{font-size:12px}}
 @media(max-width:365px){nav button{font-size:12px!important;padding:0 1px!important}.bar .actions .pick{gap:4px;padding-inline:4px}.util{gap:0!important}.util .quit{padding-left:7px}.brand span{display:none!important}#jump button{font-size:12px}}
 #view{position:relative;min-height:0;flex:1;touch-action:none;user-select:none;cursor:grab;overflow:hidden;outline:0}
 #view.drag{cursor:grabbing}#view:focus-visible{outline:1px solid #8c6239;outline-offset:-4px}
 #world{position:absolute;left:0;top:0;width:1320px;height:610px;transform-origin:0 0}
 #lines{position:absolute;inset:0;overflow:visible;pointer-events:none}
 .col{position:absolute;top:3px;color:#705039;font-size:17px;transform:translateX(-50%);letter-spacing:.12em;white-space:nowrap;display:flex;gap:9px;align-items:center;font-weight:bold}
 .col i{font:15px var(--serif);color:#916945}.col:before,.col:after{content:'';height:1px;width:21px;background:#aa886576}
 .link{stroke:#937c62;stroke-width:1.8;fill:none;transition:stroke .15s}
 .link.lit{stroke:var(--red);stroke-width:3.4}
 .node{position:absolute;transform:translate(-50%,-50%);background:linear-gradient(110deg,#fff6e1ac,#ffeccb3b),var(--paper) center/cover;border:1px solid #93785a;color:#37291f;font-size:20px;font-weight:600;letter-spacing:.025em;box-shadow:inset 0 0 0 3px #fff9e655,0 2px 3px #43281412;transition:opacity .14s,border-color .15s}
 .node:after,.node:before{content:'';display:block;position:absolute;background:#8b7053;height:6px;width:6px;transform:rotate(45deg);top:calc(50% - 3px)}
 .node:before{left:-4px}.node:after{right:-4px}.node.start:before,.node.stop:after{display:none}
 .node.lit{background:linear-gradient(#fff0cd99,#f6d7a677),var(--paper) center/cover;color:#852719;border-color:var(--red);box-shadow:inset 0 0 0 2px #fbeed2,inset 0 0 0 3px #a03627a6,0 3px 6px #5d2b0917}
 .node.lit:after,.node.lit:before{background:var(--red);width:8px;height:8px;top:calc(50% - 4px)}
 .node:hover,.node.focus{border-color:#a42a18;background-color:#fcf0d3;box-shadow:0 0 0 3px #b6341b28;z-index:3;color:#8b2115}
 .node.focus{outline:1px solid var(--red);outline-offset:4px}
 .node .copy{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:3px;line-height:1.3}
 .copy small{font-size:16px;letter-spacing:0;color:#765538;font-weight:normal}.lit .copy small{color:#8d3923}
 .art{display:block;background-position:50% 28%;background-size:cover;width:100%;height:100%;flex:none;position:relative}
 .art:is(.bag,.home,.father,.school){background-size:200.6% 200.6%;background-position:0 0}.art.bag{background-position:100% 0}.art.home{background-position:100% 100%}.art.school{background-position:0 100%}
 .photo{flex-direction:column;gap:0;justify-content:flex-start;padding:6px}
 .photo .art{height:auto;aspect-ratio:16/9;filter:saturate(.78)}
 .photo .copy{padding:8px 0 0 9px;width:100%}.photo .copy small{font-size:15px}
 .portrait{justify-content:flex-start;padding:6px;gap:12px}.portrait .art{width:86px;height:100%;background-size:cover;filter:saturate(.86)}
 .portrait .art:is(.father,.school,.bag,.home){background-size:290% 201%}.portrait .art.father{background-position:10% 0}.portrait .art.school{background-position:15% 100%}.portrait .art.bag{background-position:90% 0}.portrait .art.home{background-position:92% 100%}
 .end{justify-content:flex-start;gap:14px;padding:0 15px;font:20px var(--display);border-color:#856544}
 .end i{font:15px/1 var(--serif);color:#8c3825;border:1px solid #ad6b52;padding:4px;transform:rotate(-2deg)}
 .end.lit{background:linear-gradient(#992919eb,#8b2414f7),var(--paper) center/cover;background-color:#8b2414;color:#ffefcc;box-shadow:inset 0 0 0 2px #922614,inset 0 0 0 3px #f2bf90;letter-spacing:.05em}
 .end.lit i{color:#ffe8c4;border-color:#f1c599}
 .gate,.gate:hover,.gate.lit{border:none;box-shadow:none;background:none;gap:7px;color:#66472f;font-size:17px;font-weight:500;letter-spacing:0}.gate:before,.gate:after{display:none}
 .gate svg{color:#98632f;width:16px}.gate.lit,.gate.lit svg{color:var(--red);font-weight:700}.gate:hover{color:var(--red);text-decoration:underline;text-underline-offset:4px}
 .junction{position:absolute;transform:translate(-50%,-50%) rotate(45deg);width:10px;height:10px;border:2px solid #8b7259;background:#f7e9cf}.junction.lit{border-color:var(--red)}
 .faint{opacity:.34}.link.faint{opacity:.27}
 footer{height:58px;border-top:3px double #98765380;background:#dfc59937;color:#654428;font-size:15px;justify-content:space-between}
 footer>div,.key span{display:flex;align-items:center;gap:9px}.key{gap:21px}
 .key i{width:25px;border-top:2px solid #937c62}.key span:first-child i{border-color:var(--red);border-width:3px}.key svg{color:#985e29}.key b{font-weight:500}
 .tools{gap:4px}.tools button{height:34px;padding:0 8px}.tools [data-act="zoom"]{font:15px Georgia,serif;color:#37271a;min-width:49px}.tools button:last-child{border-left:1px solid var(--line);margin-left:8px;padding-left:15px}
 #shade{position:absolute;inset:0;background:#30231338;z-index:6}
 aside{position:absolute;z-index:7;right:0;top:0;bottom:0;width:min(460px,100%);background:#f6e7cb var(--paper) center/cover;background-color:#f6e7cb;border-left:4px double #a07b56;box-shadow:-19px 0 70px #36200d3d;display:flex;flex-direction:column;animation:show .17s ease-out}
 [hidden]{display:none!important}@keyframes show{from{opacity:0;transform:translateX(12px)}}@media(prefers-reduced-motion:reduce){aside{animation:none}}
 .top{padding:17px 23px;display:flex;align-items:center;justify-content:space-between;color:var(--red);font-size:17px;letter-spacing:.09em;border-bottom:1px solid var(--line);font-weight:bold}.top button{width:34px;height:34px;color:#322318}
 #detail{font-size:18px;overflow:auto;overscroll-behavior:contain;padding:21px 26px 44px;line-height:1.72}
 h2{font:30px/1.35 var(--display);letter-spacing:.04em;margin-bottom:16px}
 h3{font-size:19px;color:var(--red);margin:21px 0 8px}
 p{margin:10px 0;color:#402f21}#detail .art{width:100%;height:auto;aspect-ratio:16/9;margin-bottom:22px}
 #detail small{font-size:15px;color:#745235}#detail .primary,#detail .box{margin:8px 6px 0 0}
 #detail summary{padding:12px 0;cursor:pointer;color:#47331f;font-weight:bold}details{border-bottom:1px solid var(--line)}
 .twig{margin:14px 0;padding-left:15px;border-left:1px solid #b4936e}.twig p{margin:6px 0}.twig b{color:#8b3122;font-weight:500}
 #detail .step{padding:11px 13px;display:flex;flex-direction:column;gap:4px;align-items:start;text-align:left;white-space:normal;width:100%;color:#392818;border:1px solid #967a57;background:#fff8e57d;margin:9px 0;line-height:1.5}
 #detail .step:hover{background:#f7dfb8;border-color:var(--red);color:var(--red)}
 #detail select{border:1px solid #9c754f;padding:6px 10px;width:100%;margin-bottom:12px}
 #detail .note{color:#8b311e;font-size:17px}#detail .crumb{color:#76472c;font-size:16px;margin:0 10px 5px 0;white-space:normal;text-align:left}
 #detail ol{padding-left:20px}#detail li{margin:10px 0}
 @media(max-width:1120px){.brand span{display:none}nav button{padding:0 6px;gap:.35em;font-size:14px}.hint{display:none}.brand strong{font-size:27px}header{height:63px}.bar{padding-top:15px}}
 @media(max-width:890px){header{height:auto;display:grid;grid-template-columns:1fr auto;gap:0 12px;padding-top:8px}nav{grid-row:2;grid-column:1/-1;justify-content:space-between;height:46px;gap:0}nav button{padding:0 3px}nav button small,.date,.hint,.fit-label{display:none}.brand span{display:block}.key{gap:12px}.bar{gap:8px}.pick,.primary{padding:0 10px}.actions{gap:6px}}
 @media(max-width:620px){:host{--pad:13px;font-size:14px}.bar{flex-wrap:wrap;align-items:center;padding:12px var(--pad) 5px}.date{display:block;font-size:12px}.heading{gap:10px}h1{font-size:23px}.actions{width:100%;justify-content:space-between}.actions .pick{flex:1;justify-content:space-between}.util{gap:5px}.brand{gap:9px}.brand span{padding-left:9px;font-size:14px}.brand strong{font-size:21px}.util button{font-size:13px}.key{font-size:12px}.key span{gap:4px}.key i{width:14px}.key span:last-child{display:none}footer{height:48px;gap:0}.tools{gap:0}.tools button{padding:0 6px}.tools button:last-child{margin-left:0;padding-left:8px}nav button{font-size:13px;letter-spacing:0}.box,.pick,.primary{height:36px;font-size:13px}.pick svg:first-child{display:none}#detail{padding:16px 19px 30px;font-size:17px}.heading:before{height:1.25em;width:3px}.brand small{font-size:8px}.primary{padding-inline:19px}.brand strong{font-size:25px}.date:before{width:10px;margin-right:7px}.date{font-size:13px}}
 @media(max-height:570px) and (min-width:621px){header{display:flex;height:46px;padding-top:0}.brand,.util span{display:none}nav{grid-row:auto;flex:1}.bar{padding-top:5px;padding-bottom:3px}h1{font-size:21px}.pick,.primary{height:32px}footer{height:39px}}
 </style>
 <div id="app">
 <header><div class="brand"><strong>京報 <small>一九二六</small></strong><span>剧情树</span></div>
 <nav aria-label="章节">${chapters.map((name,i)=>button('day:'+i,'<small>'+['壹','贰','叁','肆','伍'][i]+'</small>'+name)).join('')}</nav>
 <div class="util">${button('cast',icon('cast')+'人物后记')}${origin?button('quit',icon('close'),'quit','返回行迹'):''}</div></header>
 <div class="bar"><div class="heading"><h1 id="title"></h1><span id="date" class="date"></span></div>
 <div class="actions"><label class="pick">${icon('pin')}<span id="picked"></span>${icon('down')}<select aria-label="高亮路线" id="route"></select></label>${button('sim',icon('play')+'推演路线','primary')}</div></div>
 <div id="jump" aria-label="跳至分支列"></div>
 <div id="view" tabindex="0" aria-label="分支图，拖动平移，滚轮或双指缩放，方向键移动"><div id="world"></div></div>
 <footer><div class="key"><span><i></i><b id="key">示例路线</b></span><span><i></i>其他分支</span><span>${icon('pin')}前情条件</span></div>
 <div class="hint">${icon('hand')}拖动平移　滚轮缩放　点击节点查看详情</div>
 <div class="tools">${button('out',icon('minus'),'','缩小')}${button('zoom','100%','','恢复原大')}${button('in',icon('plus'),'','放大')}${button('fit',icon('fit')+'<span class="fit-label">适应窗口</span>','','适应窗口')}</div></footer>
 <div id="shade" hidden></div><aside hidden id="panel" role="dialog" aria-modal="true" aria-labelledby="panelTitle"><div class="top"><span id="panelTitle"></span>${button('close',icon('close'),'','关闭详情')}</div><div id="detail"></div></aside></div>`;
const rules=['在西院替她写完信，未同时满足「燕子归来」的三项条件。','请父亲来西院，或陪他去西院。此前曾承诺隐名却刊登了名字。','请父亲来西院，或陪他去西院。没有违背隐名的承诺。','去周家，只把父亲的回信捎去西院。','留在报馆，等他自己来领。第二晚登过代转家书的启事。','等他来领却没登代转启事，或托小顺送信却缺少字据或永顺的帮忙。','托小顺送信，既得了他的字据，又有永顺帮忙。与掌柜谈得来、登过学徒相关稿件、拿到白线线索，任一项就能换来永顺帮忙。','替小满写完信。须同时满足三项条件。没有失信，第二晚登报代转家书，并且确认了背包人。确认可凭小顺的字据，也可以拿到茶摊证词再向吴先生出示借条。'];
const normal='paperEdge quiet tea wipe shop loose token where pot check mend ';
const routes=['correct yard shift walk','board yard heel call','board door bring','correct door send','board desk keep','private desk keep','board desk runner','board yard shift walk'].map((tail,i)=>(normal+tail).replace('token',i===1?'name':'token').split(' '));
const variants=[['失信','只送回信','其余'],['替她写完','只送回信','其余'],['托送且有帮忙和字据','拿到字据','其余'],['登代转','问到半碗茶','其余'],['此前交好且亲访刊登五封回函','拿到借物条','其余'],['登过学徒相关稿','问出白线','其余'],['刊登澄清','只留姓氏','其余'],['登代转','登白燕','其余']];
const order=[[0,1,2],[2,1,0],[2,1,0],[2,0,1],[2,0,1],[1,2,0],[0,2,1],[1,0,2]];
const memories=[{},{tea:true},{shop:true},{student:true},{student:true,tea:true,shop:true,paper:true,help:true}];

 const W=1320,H=610,view=get('view'),world=get('world'),panel=get('panel'),selector=get('route');
 const early=[firstLeads,secondLeads],dates=['三月十六日','三月十七日',...arcDates];
 const themes=['六条采访','六种评语','三处选两处','证词比对','八个结局'];
 const hash=location.hash.slice(1);
 let day=origin?origin.day-1:({start:0,find:2,check:3,end:4})[hash]??4;
 let mode=origin?'live':'7',chosen=[],memory=0,focus=null,previous=null,tip='';
 const realPath=origin?.path||[];
 const saved=origin?.m||{};
 let nodes,edges,headers,marked,model;
 const helper=['没有旧识','刘师傅认得你','永顺愿意帮忙','学生肯捎借条','各处都熟，查过旧稿'];
 function progress(list,m){
   const path=[],history=[];
   let sc=arcScene(path,m);
   for(let k=0;k<42&&sc.options;k++){
     const only=sc.options.length===1;
     const opt=only?sc.options[0]:sc.options.find(o=>o.id===list[history.length]);
     if(!opt)break;
     if(!only)history.push({...opt,day:sc.day,title:sc.title});
     path.push(opt.id);sc=arcScene(path,m);
   }
   return {path,history,sc,m,...arcState(path,m)};
 }
 const paths=routes.map((r,i)=>{const walk=progress(r,{});if(walk.sc.end!==i)throw Error('示例路径与游戏不匹配');return walk});
 function routeState(){
   if(mode==='live')return {path:realPath,sc:arcScene(realPath,saved),m:saved,...arcState(realPath,saved)};
   if(mode==='sim')return progress(chosen,memories[memory]);
   return paths[Number(mode)]||progress([],{});
 }
 function add(id,x,y,w,h,text,info='',art='',kind='',sub=''){
   nodes[id]={id,x,y,w,h,text,info,art,kind,sub};
 }
 function join(a,b){
   for(const l of a.split(' '))for(const r of b.split(' '))edges.push([l,r]);
 }
 const dot=(id,x,y)=>add(id,x,y,0,0,'','','','dot');
 const rows=(x,items,start,gap,w=176,h=52)=>items.forEach(([id,title,description,sub],i)=>add(id,x,start+gap*i,w,h,title,description,'','',sub));
 const snapNode=(id,x,y,text,sub,art,info)=>add(id,x,y,209,84,text,info,art,'portrait',sub);
 const leadNode=(id,x,y,title,caption,art,description)=>add(id,x,y,183,170,title,description,art,'photo start',caption);
 function graph5(){
   headers=[[106,'家书'],[375,'去向'],[649,'行动'],[935,'前情条件'],[1211,'结局']];
   leadNode('root',106,323,'第十三封信','左鞋跟磨偏了','bag','十二封信写了地址。剩下一封只写着收信人走路的样子。去西院找写信人，拿信给周先生，或留在报馆等人来认领。');
   snapNode('yard',375,138,'去西院','找周小满','school','认出“满”字那一捺后，可以接过笔替她写，或问她认不认得走路一高一低的人。两种问法都会谈到她父亲。');
   snapNode('door',375,322,'去周家','见周先生','father','周先生说女儿写反了，磨偏的是右脚。他在纸背写下回信。这时可以只送信，也可以陪他去见女儿。');
   snapNode('desk',375,512,'留在报馆','分送家书','desk','最后一封是周先生的。等他来领，看的是昨晚是否登过代转启事。托小顺跑腿，还要看他是否肯写字据、永顺是否愿意帮忙。');
   join('root','yard door desk');
   const acts=[
     ['walk',87,'替小满写完信','小满去找父亲。此前守约、核实背包人、登报代转，三个条件都做到，才通往「燕子归来」。'],
     ['call',186,'接父亲来西院','小满继续代笔，你去接周先生。若承诺不登姓名却仍登了名字，他会让你留在门外。'],
     ['bring',278,'陪父亲去西院','陪他一起走，和去接他是同一个判断。父女重逢后是否让你留下，看你是否守住了诺言。'],
     ['send',361,'只送回信','让来人带回周先生的字条，无论之前发生过什么，这条路都会到「右脚」。'],
     ['keep',455,'等周先生来领','昨晚在报上刊登代转启事，他就会找到门房。否则，信还在灯下。'],
     ['runner',558,'托小顺送信','需要小顺写过字据，还要有永顺帮忙。只拿茶摊证词和借条相互印证，不能代替他本人的字据。']];
   acts.forEach(([id,y,t,info])=>add(id,649,y,176,52,t,info));
   join('yard','walk call');join('door','bring send');join('desk','keep runner');
   dot('meet',801,232);join('call bring','meet');
   const gates=[
     ['walk',7,70,'守约、核实、代转'],['walk',0,143,'三项未齐'],['meet',1,216,'曾经失信'],['meet',2,289,'没有失信'],
     ['send',3,362,'直接送达'],['keep',4,435,'已登代转启事'],['keep',5,491,'未登代转启事'],
     ['runner',5,531,'缺字据或帮手'],['runner',6,585,'字据和帮手齐备']];
   gates.forEach(([from,j,y,label],idx)=>{
     add('g'+idx,944,y,184,36,label,rules[j],'','gate');
     join(from,'g'+idx);join('g'+idx,'end'+j);
   });
   [7,0,1,2,3,4,5,6].forEach((j,i)=>add('end'+j,1211,[70,143,216,289,362,435,511,585][i],184,49,arcEndings[j][0],rules[j],'','end stop',two(j+1)));
   const end=model.sc.end;
   if(model.sc.day===5){
     marked.add('root');if(end!=null){
       marked.add('end'+end);if(end===1||end===2)marked.add('meet');
       gates.forEach(([from,j],i)=>{if(j===end&&(from==='meet'||marked.has(from)))marked.add('g'+i)});
     }
   }
 }
 const sites=[
 ['tea','街口茶摊','刘师傅','tea','半碗茶','帮他挪信、擦桌就能听到谁碰翻了茶。直接问姑娘，要跟他熟，或先在别处问到线索。若他不肯讲，合上本子，请他认一认绣样。','只替周先生留座，刘师傅没说谁碰翻了茶。'],
 ['shop','永顺商行','掌柜','shop','两截白线','帮掌柜把散了的账本系好，或问他这线缝不缝得住包带。也可以凭旧交、刊登过的学徒报道或别处拿到的证词，直接找伙计。','只留下姓氏，掌柜没说谁来缝过书包。'],
 ['school','女校门房','学生代表','student','借物条','合上住址簿，只核对一个名字。若想借走整本，被拒绝后还可以用燕尾、茶碗或白线的细节认包。','只登记失物，不抄借条。若根本没来女校，和学生代表熟且亲访刊登了《五封回函》，他会另托人捎来一份。']];
 function graph3(){
   headers=[[102,'委托'],[321,'承诺'],[609,'走访两处'],[897,'能否取证'],[1208,'晚班定稿']];
   leadNode('root',102,324,'周先生来访','那行字要算钱吗','father','可以问他拇指压着的那一行，也可以先问他急着登什么。两条路都会谈到家里怕有人敲门。');
   rows(322,[['quiet','答应隐名','若晚班仍刊登周小满的姓名，就会失信。','名字留在馆里'],['plain','只隐去门牌','先商量能不能登名字。即便后来刊登姓名，也没有违背承诺。','允许刊登姓名']],245,158,163,74);
   join('root','quiet plain');dot('go',452,324);join('quiet plain','go');
   sites.forEach(([id,t,sub,pic,label,info,no],i)=>{
      let y=137+i*188;
      snapNode(id,609,y,t,sub,pic,info);
      join('go',id);
      add('yes'+i,897,y-39,186,51,label,info);
      add('no'+i,897,y+39,186,48,['只留座','只留姓','只登记失物'][i],no);
      join(id,'yes'+i+' no'+i);join('yes'+i+' no'+i,'night');
      if(model.has(id)&&model.notes.includes(['pot','thread','copy'][i]))marked.add('yes'+i);
      else if(model.has(['teaPass','shopPass','schoolPass'][i]))marked.add('no'+i);
   });
   dot('night',1052,324);
   rows(1208,[['token','登白燕书包','留下可供辨认的记号，不登名字。孩子从门缝里塞进书包。','隐去姓名'],['name','登周小满','若答应过周先生隐名，这次排版会使他失去对你的信任。','看此前的承诺'],['wait','招人代笔','寻人底稿暂缓。次日第七个来帮忙的人送回了书包。','暂缓寻人启事']],168,156,187,74);
   join('night','token name wait');
   if(mode!=='all'&&model.visits.length===2)model.path.filter(id=>sites.some(row=>row[0]===id)).forEach((id,i)=>{nodes[id].sub=(i?'后访':'先访')+'·'+nodes[id].sub});
   marked.add('root');if(model.has('begin'))marked.add('go');
   if(model.m.student&&model.has('night')&&!model.has('school')){for(const id of ['token','name','wait'])nodes[id].info+=' 学生另托人捎来了借条。'}
 }
 function graph4(){
   headers=[[100,'报信人'],[328,'出示手记'],[554,'最后一趟'],[788,'问小顺'],[1002,'字据'],[1220,'晚班定稿']];
   leadNode('root',100,320,'吴先生作证','他说亲眼见过','wu','问他当时站在哪里，或凭什么认出小满。他真正认得的是包上的白燕。寻人底稿与校样朱批只能换来提示，可以重新选，不会消耗证物。');
   rows(328,[['copy','借物条','女校的借条说明包借给了小顺。已有茶摊证词时，两份材料能相互印证。','有茶摊证词可互证'],['pot','半碗茶','刘师傅看见一个半大孩子。吴先生收回了“见过她”的话，仍需找小顺核实。','茶摊证词'],['thread','两截白线','吴先生想起那人低头咬线。还要请小顺写下经过。','永顺证词'],['take','只问姓氏','暂且收下报信人的说法。即便前三份材料都没拿到，也有机会另找小顺。','不出示手记']],115,141,176,74);
   join('root','copy pot thread take');dot('road',444,320);join('copy pot thread take','road');
   add('check',554,209,156,157,'找小顺','有永顺帮忙可以直接进后院，否则要等他散工。','boy','photo','去永顺后院');
   add('leave',554,519,157,68,'去西院收信','没有小顺的字据，仍可用茶摊证词与出示过的借条相互印证。','','','跳过永顺');
   join('road','check leave');
   rows(786,[['mend','先问针脚','请小顺把扎手的针脚翻出来看。他愿意亲手写下一趟送信的经过。'],['write','直接要字据','有永顺帮忙，他就肯写。没有交情，可以把正面念给他听，请他在纸背自己写。'],['turn','念给他听','仅当开口就要字据且没有永顺帮忙时，可以补救。'],['unwilling','收起纸离开','在他拒绝后收起纸，这次没有拿到字据。']],82,103,164,52);
   nodes.write.sub='有帮手就肯写';nodes.write.h=71;
   nodes.turn.sub='遭拒后再争取';nodes.turn.h=70;
   join('check','mend write');dot('stop',680,341);join('write','stop');join('stop','turn unwilling');
   add('proofs',999,190,150,70,'拿到字据','小顺亲笔写下借包、送信的经过，足以确认茶摊上的背包人。','','','确认送信人');
   add('unsigned',999,461,150,70,'没有字据','只有在已有茶摊证词并向吴先生出示过借条的情况下，才仍能确认背包人。','','','看有无互证');
   join('mend write turn','proofs');join('unwilling leave','unsigned');
   dot('print',1101,320);join('proofs unsigned','print');
   rows(1220,[['board','代转家书','刊登代转启事，借出收发桌。通往「第十三封」和「燕子归来」的必要条件。'],['correct','澄清街谈','刊登澄清，吴先生买了三份报纸。背包人是否查实会改变稿件措辞。'],['private','先去周家','今晚不刊登消息，亲自去敲周家的门。']],169,151,162,59);join('print','board correct private');
   if(model.sc.day>=4)marked.add('root');
   if(['copy','pot','thread','take'].some(model.has))marked.add('road');
   if(model.has('turn')||model.has('unwilling'))marked.add('stop');
   if(model.has('unwilling')||model.has('leave'))marked.add('unsigned');
   if(marked.has('unsigned')||model.signed)marked.add('print');
 }
 const ratings=[
 ['留声','学徒、集会、街口、旧稿四条线在两天内都有派稿。两晚都拒绝干涉，至少一期登集会消息。首日这四条里有一篇深查刊出，次晨从这四条中续访，第二天也深查刊出。'],
 ['压版','任意一晚答应不登集会稿。'],
 ['号外','一期传播度至少 78，且登出了没有补问或细查的亲访稿。两期共售出至少 2740 份。'],
 ['舆论呼应','两期都登了亲访稿，各达到 1420、1490 份，革命派一项达到 60。'],
 ['铁肩','两期都刊登了亲访稿，两晚都拒绝干涉。'],
 ['中立夹缝','没有满足前面五项中的任何一项。']];
 function graphEarly(){
   const second=day===1;
   headers=[[108,'进馆'],[387,'亲访一至三篇'],[684,'核稿与排版'],[956,'匿名来电'],[1214,second?'两期回顾':'次晨线索']];
   leadNode('root',108,322,second?'接下续访':'胡同口报到',second?'可重新派稿':'为传闻点标点',second?'editor':'reader',second?'从昨晚收到的线索里选一件续访。今天可以重新派稿，照样从六篇中选一到三篇去现场。':'给“上千人报名”点句号或问号。见到读报人，可以帮忙找日子，也可以先问人数。再顺着车次问，他会提起女儿藏在碗底的车钱。第五天认信时会想起这件事。');
   early[day].forEach((l,i)=>{
     let names=Object.keys(l.walk.talks).map(k=>l.spots[k][0]).join(' · ');
     add('case'+i,387,90+93*i,210,70,l.title,'','','',names);
     join('root','case'+i);join('case'+i,'layout');
   });
   leadNode('layout',684,322,'核实后排版','头条 · 短讯 · 边栏','proof','每篇亲访找两个人、查一件物证。收齐材料，回馆答核稿题。另做过追问或细查且记入手记，再把稿子排进三栏之一，才算深查刊出。馆核稿和简讯也能上版。');
   nodes.layout.kind='photo';
   rows(956,[['refuse','拒绝干涉','按原先的版面付印。「铁肩」与「留声」都要两晚拒绝。'],['withdraw','答应不登','如已选集会稿，要先换下这篇稿子，再付印。两期回顾会得到「压版」。'],['other',second?'公开手记':'明早再查',second?'来报馆翻手记的学生，第三天会在女校门口帮忙。':'次晨可选择登门补访、翻查存稿或请教同事。']],176,146,178,57);
   join('layout','refuse withdraw other');dot('press',1088,322);join('refuse withdraw other','press');
   if(second)ratings.forEach(([t,d],i)=>{
     add('rate'+i,1215,90+93*i,155,56,t,d,'','end stop',two(i+1));join('press','rate'+i)
   });else ['信件或补访','来客或存稿','来电或同事'].forEach((t,i)=>{
     add('lead'+i,1215,176+146*i,173,66,t,'次晨能选几项取决于第一日派稿。多篇亲访时，从已上版的亲访稿开始排。若只跑了一篇，第二条可能来自馆核稿。选择后可以重新派稿。','','stop','第'+['一','二','三'][i]+'条线索');join('press','lead'+i)
   });
   marked.clear();
   if(mode==='live'&&origin.early){
     const v=origin.early[day];['root','layout','press',...v.cases.map(i=>'case'+i),['refuse','withdraw','other'][v.reply],second?'rate'+ratings.findIndex(r=>r[0]===v.result):'lead'+v.follow].forEach(id=>marked.add(id));
   }
 }
 function report(i){
   const lead=early[day][i];
   return '<p>'+lead.summary+'</p><p class="note">点人名，查看两种接法和能继续追问的事。</p>'+
   Object.entries(lead.walk.talks).map(([k,lines])=>{
     const [who,line]=lead.spots[k],privateQ=[lead.spots[k].slice(2),...fieldFollowups[day*6+i][k]][guardedTopic(day*6+i,k)][0];
     const replies=lines[1][2].map((q,j)=>{
       const next=lines.extra?.[j];
       return '<div class="twig"><b>我　'+q+'</b><p>'+who+'　'+lines[2][1](null,j)+'</p>'+
       (next?[0,1].map(v=>'<div class="twig"><b>我　'+next[v*2]+'</b><p>'+who+'　'+next[v*2+1]+'</p>'+(next[4]===v?'<small>◆　愿意往下谈</small>':'')+'</div>').join(''):j===lines.warm?'<small>◆　愿意往下谈</small>':'')+'</div>';
     }).join('');
     return '<details><summary>'+who+'　·　两种接话</summary><p>我　'+lines[0][1]+'</p><p>'+who+'　'+lines[1][1]+'</p>'+replies+'<h3>收录口述</h3><p>'+line+'</p><h3>聊开后能问</h3><p>'+privateQ+'</p></details>';
   }).join('')+'<h3>如何继续追问</h3><p>先聊一轮。谈得来、有旧交、补问时把误会解开，或已经记下同案另外两份材料，都有机会听到对方原来没说的事。只有前面三种能留下交情。</p><h3>核稿</h3><p>'+lead.puzzle[1+lead.puzzle[4]]+'</p><p>见报　《'+lead.report[0]+'》</p><p>'+lead.report[1]+'</p>';
 }
 function trace(id){
   const hits=new Set([id]);
   for(const i of [0,1]){
     const seen=new Set([id]);
     function visit(k){for(const e of edges)if(e[i]===k&&!seen.has(e[1-i])){seen.add(e[1-i]);hits.add(e[1-i]);visit(e[1-i])}}
     visit(id)
   }
   return hits;
 }
 function pathFor([a,b]){
   if(a==='write'&&b==='stop')return 'M786 220V231Q786 243 774 243H671Q659 243 659 255V330Q659 341 670 341H680';
   const l=nodes[a],r=nodes[b],reverse=l.x>r.x;
   const x=l.x+(reverse?-1:1)*l.w/2,z=r.x+(reverse?1:-1)*r.w/2,y=l.y,v=r.y;
   const dx=(z-x)/2,dy=(v-y)/2,R=Math.min(Math.abs(dx),Math.abs(dy),13),A=R*Math.sign(dx),B=R*Math.sign(dy),mid=x+dx;
   return `M${x} ${y}H${mid-A}Q${mid} ${y} ${mid} ${y+B}V${v-B}Q${mid} ${v} ${mid+A} ${v}H${z}`;
 }
 function paint(){
   nodes={};headers=[];edges=[];model=routeState();
   marked=new Set(model.path);
   [graphEarly,graphEarly,graph3,graph4,graph5][day]();
   if(mode==='all')marked.clear();
   let active=focus?trace(focus):marked;
   const state=k=>active.has(k)?' lit':focus?' faint':'';
   const lines=edges.map(e=>({e,lit:active.has(e[0])&&active.has(e[1])&&
     !(!focus&&e[0]==='write'&&e[1]==='proofs'&&active.has('turn'))})).sort((a,b)=>a.lit-b.lit);
   get('jump').innerHTML=headers.map(([,t],i)=>button('jump:'+i,t==='亲访一至三篇'?'亲访':t==='最后一趟'?'去向':t==='晚班定稿'?'定稿':t==='核稿与排版'?'排版':t)).join('');
   world.innerHTML=headers.map(([x,t],i)=>`<div class="col" style="left:${x}px"><i>${'一二三四五六'[i]}</i>${t}</div>`).join('')+
    '<svg id="lines" width="1320" height="610">'+lines.map(({e,lit})=>`<path class="link${lit?' lit':focus?' faint':''}" d="${pathFor(e)}"/>`).join('')+'</svg>'+
    Object.values(nodes).map(n=>{
      const pos=`left:${n.x}px;top:${n.y}px;`;
      if(n.kind==='dot')return `<i class="junction${state(n.id)}" style="${pos}"></i>`;
      const end=n.kind.includes('end'),gate=n.kind==='gate';
      const copy=n.sub&&!end?`<span class="copy">${n.text}<small>${n.sub}</small></span>`:n.text;
      return `<button data-act="node:${n.id}" class="node ${n.kind}${state(n.id)}${focus===n.id?' focus':''}" style="${pos}width:${n.w}px;height:${n.h}px">${n.art?picture(n.art):''}${gate?icon('pin'):end?'<i>'+n.sub+'</i>':''}${copy}</button>`
    }).join('');
   get('title').textContent=chapters[day];get('date').textContent=dates[day]+'　·　'+themes[day];
   root.querySelectorAll('nav button').forEach((b,i)=>{b.classList.toggle('on',day===i);b.setAttribute('aria-pressed',String(day===i))});
   selector.innerHTML=(origin?'<option value="live">本局行迹</option>':'')+'<option value="all">全部分支</option>'+
    arcEndings.map(([t],i)=>`<option value="${i}">示例 ${two(i+1)}　${t}</option>`).join('')+'<option value="sim">我的推演</option>';
   selector.value=mode;get('picked').textContent=selector.selectedOptions[0].textContent;
   get('key').textContent=focus?'关联路径':mode==='live'?'本局行迹':mode==='sim'?'我的推演':mode==='all'||day<2?'点击追踪':'示例路线';
   get('key').parentNode.style.display=marked.size||focus?'':'none';
   root.querySelector('.key span:nth-child(2)').lastChild.textContent=marked.size||focus?'其他分支':'可选分支';
   root.querySelector('.key span:last-child').lastChild.textContent=day===4?'前情条件':'分支交汇';
   if(day<2&&mode!=='live'){selector.value='all';get('picked').textContent='全部分支'}
 }
 let zoom=1,left=0,top=0,fitMode=true,offset=0;
 function move(){
   const w=view.clientWidth-offset,h=view.clientHeight;
   left=W*zoom<w?(w-W*zoom)/2:Math.min(14,Math.max(w-W*zoom-14,left));
   top=H*zoom<h?(h-H*zoom)/2:Math.min(8,Math.max(h-H*zoom-8,top));
   world.style.transform=`translate(${left}px,${top}px) scale(${zoom})`;
   const col=headers.map(([x])=>Math.abs(left+x*zoom-w/2));
   const index=col.indexOf(Math.min(...col));
   Array.from(get('jump').children).forEach((b,i)=>b.classList.toggle('at',i===index&&W*zoom>w));
   root.querySelector('[data-act="zoom"]').textContent=Math.round(zoom*100)+'%';
 }
 function fit(full=false){
   const w=view.clientWidth-offset,h=view.clientHeight;
   zoom=Math.max(Math.min((w-Math.min(w*.05,70))/W,(h-20)/H),!full&&w<980?.84:0.12);
   fitMode=full?'full':true;left=0;top=(h-H*zoom)/2;
   move();
 }
 function scale(n,x=view.clientWidth/2,y=view.clientHeight/2){
   const z=Math.max(Math.min(.55,(view.clientWidth-20)/W,(view.clientHeight-10)/H),Math.min(2.8,n));
   left=x-(x-left)*z/zoom;top=y-(y-top)*z/zoom;zoom=z;fitMode=false;move();
 }
 function switchDay(index){
   day=index;focus=null;paint();fit();
 }
 let restore=null;
 function show(label,html){
   if(panel.hidden){
     previous=root.activeElement?.dataset.act||previous||'';
     restore={left,top,zoom,fitMode,day};
     panel.hidden=false;get('shade').hidden=false;
     offset=view.clientWidth>1050?panel.offsetWidth:0;
     for(const el of root.querySelectorAll('header,.bar,#view,footer'))el.inert=true;
     if(offset)fit(true);
   }
   get('panelTitle').textContent=label;get('detail').innerHTML=html;get('detail').scrollTop=0;
   panel.querySelector('button').focus({preventScroll:true});
 }
 function close(){
   if(panel.hidden)return;
   panel.hidden=get('shade').hidden=true;
   for(const el of root.querySelectorAll('header,.bar,#view,footer'))el.inert=false;
   focus=null;offset=0;paint();
   if(restore?.day===day){({left,top,zoom,fitMode}=restore);move()}else fit();
   if(previous)root.querySelector('[data-act="'+previous+'"]')?.focus({preventScroll:true});
 }
 function endingInfo(i){
   const [title,art,p,q]=arcEndings[i];
   return picture(art)+'<h2>'+two(i+1)+'　'+title+'</h2><p class="note">'+rules[i]+'</p>'+
    button('demo:'+i,icon('pin')+'在图中追踪示例','primary')+
    '<h3>尾声</h3><p>'+p+'</p><p>'+q+'</p><details><summary>从第三日开始的完整走法</summary><ol>'+paths[i].history.map(o=>'<li><small>'+o.title+'</small><br>'+o.text+'</li>').join('')+'</ol></details>';
 }
 function detail(id){
   const n=nodes[id];
   if(panel.hidden)previous='node:'+id;focus=id;paint();
   const end=n.kind.includes('end')&&day===4;
   let html=(n.art?picture(n.art):'')+'<h2>'+n.text+'</h2>';
   if(end)html=endingInfo(Number(id.slice(3)));
   else if(id.startsWith('case'))html+=report(Number(id.slice(4)));
   else{
     html+='<p>'+n.info+'</p>';
     if(id.startsWith('rate'))html+='<h3>评语如何确定</h3><p>按图中从上到下的顺序取第一条符合的评语。深查刊出指亲访收齐三份材料，至少补记一次追问或细查，并将这篇排上版。六种评语都通往第三日。</p>';
     if(day===2&&sites.some(s=>s[0]===id)){
       const site=sites.find(s=>s[0]===id);
       html+='<h3>可以问到</h3><p>'+arcEvidence[['pot','thread','copy'][sites.indexOf(site)]][2]+'</p><h3>也可能空手而归</h3><p>'+site[6]+'</p>';
     }
     if(day===2&&id==='school')html+='<p class="note">如果这天没去女校，之前与学生代表聊得来，且亲访并刊登过《五封回函》，他也会托人捎来借条。</p>';
     if(day===4){
       if(['g0','g1','walk'].includes(id))html+='<h3>三个条件</h3><p>1　没有答应隐名后又登出姓名。<br>2　拿到小顺字据，或获得茶摊证词并向吴先生出示借条。<br>3　十九日晚登报代转家书。</p>';
       html+='<h3>可到达的结局</h3>'+[...trace(id)].filter(k=>k.startsWith('end')).map(k=>button('node:'+k,nodes[k].sub+'　'+nodes[k].text+'　'+icon('forward'),'step')).join('');
     }
     else{
       const adjacent=k=>edges.filter(e=>e[0]===k).flatMap(e=>nodes[e[1]].kind==='dot'?adjacent(e[1]):[e[1]]);
       const next=adjacent(id);
       html+=next.length?'<h3>接下来</h3>'+next.map(k=>button('node:'+k,nodes[k].text,'step')).join(''):button('next',chapters[day+1]+icon('forward'),'primary');
     }
   }
   show(end?'结局档案　/　含剧透':chapters[day]+'　/　分支详情',html);
 }
 function cast(){
   const actual=model.sc.end==null||mode==='all'?null:arcVariants(model.path,model.m);
   show('人物档案　/　含剧透','<h2>人物后记</h2><p>每人从上到下取首个符合条件的后记。'+(actual?'◆ 标出了当前路线的后记。':'')+'</p>'+
    arcCast.map(([name,art,entries],i)=>'<details><summary>'+name+'</summary>'+order[i].map((j,k)=>'<div class="twig"><b>'+(actual?.[i]===j?'◆　':'')+variants[i][k]+'</b><p>'+entries[j]+'</p></div>').join('')+'</details>').join(''));
 }
 function simulate(){
   mode='sim';focus=null;
   const {sc,history,notes}=progress(chosen,memories[memory]);day=sc.day-1;
   paint();if(offset)fit(true);
   const base='<label>前两日的交情<select id="memory">'+helper.map((t,i)=>'<option '+(i===memory?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
   const text=`<small>${arcDates[day-2]}　·　${chapters[day]}</small>`;
   const now=sc.end==null?'<h2>'+sc.title+'</h2><p>'+(sc.lines.at(-1)?.join('　')||sc.ask)+'</p>'+
   sc.options.map(o=>button('pick:'+o.id,o.text+(o.detail?'<small>'+o.detail+'</small>':''),'step')).join('')+'<p class="note" role="status">'+tip+'</p>':endingInfo(sc.end);
   show('路线推演　/　不写入游戏存档',base+text+now+
     button('close','查看路线图','primary')+(history.length?button('back:'+(history.length-1),'上一步','box')+button('back:0','重走','box'):'')+
     '<h3>手记</h3><p>'+(notes.map(k=>arcEvidence[k][0]).join('、')||'尚未记录')+'</p>'+
     (history.length?'<h3>点选此前的决定可重选</h3>'+history.map((o,i)=>button('back:'+i,two(i+1)+'　'+o.text,'crumb')).join(''):''));
   get('memory').onchange=e=>{memory=e.target.selectedIndex;chosen=[];tip='';simulate()};
 }
 const drag=new Map();let anchor=null,held=false,lastDrag=0;
 function anchors(){
    const [a,b]=drag.values();
    if(!a)return null;
    const x=b?(a.x+b.x)/2:a.x,y=b?(a.y+b.y)/2:a.y;
    return {x,y,l:left,t:top,z:zoom,span:b?Math.hypot(a.x-b.x,a.y-b.y):0};
 }
 const coords=e=>{const r=view.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 view.onpointerdown=e=>{
   if(e.button!==0)return;
   if(!drag.size){held=false;lastDrag=-Infinity}
   drag.set(e.pointerId,coords(e));anchor=anchors();
 };
 view.onpointermove=e=>{
   if(!drag.has(e.pointerId))return;
   drag.set(e.pointerId,coords(e));const now=anchors();
   if(!held&&!now.span&&Math.hypot(now.x-anchor.x,now.y-anchor.y)<5)return;
   view.setPointerCapture(e.pointerId);view.classList.add('drag');held=true;
   left=anchor.l+now.x-anchor.x;top=anchor.t+now.y-anchor.y;zoom=anchor.z;
   scale(anchor.span?anchor.z*now.span/anchor.span:zoom,now.x,now.y);
 };
 function up(e){
   if(!drag.delete(e.pointerId))return;
   if(held)lastDrag=performance.now();
   anchor=anchors();if(!anchor)view.classList.remove('drag');
 }
 view.onpointerup=view.onpointercancel=up;
 view.onpointerleave=e=>{if(!view.hasPointerCapture(e.pointerId))up(e)};
 view.addEventListener('wheel',e=>{e.preventDefault();const {x,y}=coords(e);
   if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)){left-=e.deltaX||e.deltaY;move()}
   else scale(zoom*Math.exp(-Math.max(-200,Math.min(200,e.deltaY))*.00165),x,y)
 },{passive:false});
 selector.onchange=()=>{
   mode=selector.value;
   if(mode==='sim'){simulate();return}
   if(day<2&&mode!=='live'&&mode!=='all')switchDay(4);else paint()
 };
 root.addEventListener('click',e=>{
   if(e.target===get('shade'))return close();
   const el=e.target.closest('[data-act]');if(!el)return;
   if(view.contains(el)&&e.detail&&performance.now()-lastDrag<120)return;
   const [action,id]=el.dataset.act.split(':');
   switch(action){
     case 'jump':
       zoom=Math.max(.78,Math.min(1.04,(view.clientHeight-22)/H));fitMode=false;
       if(day===4&&Number(id)===4)zoom=Math.min(zoom,Math.max(.72,(view.clientWidth-12)/468));
       left=view.clientWidth/2-headers[+id][0]*zoom;top=(view.clientHeight-H*zoom)/2;move();break;
     case 'day':switchDay(+id);break;
     case 'node':detail(id);break;
     case 'next':close();switchDay(day+1);break;
     case 'cast':cast();break;
     case 'out':scale(zoom/1.22);break;
     case 'in':scale(zoom*1.22);break;
     case 'zoom':scale(1);break;
     case 'fit':fit(true);break;
     case 'close':close();break;
     case 'quit':origin?.back();break;
     case 'sim':tip='';simulate();break;
     case 'demo':mode=id;close();switchDay(4);break;
     case 'pick':
       tip=['slip','proof'].includes(id)?'这张纸不能证明谁背过包。换一份手记，或只问他的姓。':'';
       if(!tip)chosen.push(id);simulate();break;
     case 'back':chosen.length=Number(id);tip='';simulate();break;
   }
 });
 root.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();if(!panel.hidden)close();else origin?.back();return}
   if(!panel.hidden||e.target.tagName==='SELECT')return;
   const keys={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowDown:[0,-70],ArrowUp:[0,70]};
   if(keys[e.key]){e.preventDefault();left+=keys[e.key][0];top+=keys[e.key][1];move()}
   if(e.key==='+'||e.key==='=')scale(zoom*1.22);
   if(e.key==='-')scale(zoom/1.22);
   if(e.key==='0')fit(true);
 });
 view.addEventListener('focusin',e=>{
   const id=e.target.dataset.act?.split(':')[1];if(!id||!e.target.matches(':focus-visible'))return;
   const n=nodes[id];left=view.clientWidth/2-n.x*zoom;top=view.clientHeight/2-n.y*zoom;move()
 });
 this.observer=new ResizeObserver(()=>{offset=!panel.hidden&&view.clientWidth>1050?panel.offsetWidth:0;if(fitMode||offset)fit(fitMode==='full'||!!offset);else move()});
 paint();fit();this.observer.observe(view);
 if(hash==='cast'&&!origin)cast();
 }
 disconnectedCallback(){this.observer?.disconnect()}
});
