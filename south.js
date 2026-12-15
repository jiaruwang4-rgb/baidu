'use strict';
// 所有纸片都来自本局的已读内容。物件、人证分开保存，即使出自同一段谈话。
function southClips(g){
 const a=g.shun,v=k=>a.visits.includes(k),one=i=>g.days[0].seen.includes(i),two=i=>g.days[1].seen.includes(i);
 const clips=[],room=a.window==='shown'||a.window==='listen'||g.days[0].talks?.[0]?.includes(0);
 function add(ifSeen,id,source,title,line){if(ifSeen)clips.push({id,source,title,line})}
 add(one(0),'shop','十六日　掌柜','失足一说',room?'掌柜当时在里间，并没看见小顺跌倒。':'掌柜说他自己绊倒，门口没有箱子。');
 add(one(1),'street','十六日　街坊','绕着走的路','街坊瞧见门口有箱子，没瞧见人怎么跌的。');
 add(one(2),'crate','十六日　门槛','两道拖痕','箱角有截磨断的麻绳。拖痕一直伸进铺里。');
 add(g.objectTalk,'rope','十六日　小顺','两只箱子','绳子没解开。师兄进去拿剪子了。');
 add(g.meeting===1,'eight','十六日　小顺','算盘上八颗珠子','春生划一道粉线，小顺就拨一颗珠子。');
 add(g.meeting===0,'secret','十六日　私下说的','左手打的账','一笔账老差两吊。我答应过，不能让人认出他。');
 add(a.window==='listen','voice','十六日　柜里','尾音往上挑','掌柜认得小顺报第八件时的声音。');
 add(a.window==='shown','hand','十六日　柜里','举起三根手指','我亲自试过。在柜台里看不见门槛。');
 add(v('tab'),'tab','十六日　柜上','支条残页','十五日，卸八件，另给搭手钱二吊。');
 add(['hold','offer','late'].includes(g.lead.mode),'drug','药铺　师兄','药票上垫的名','师兄先替小顺记在自己名下。');
 add(two(0),'last','十七日　掌柜','货单上的时辰','最后一箱进铺才落笔，师兄在箱上划粉线。');
 add(two(1),'early','十七日　街坊','车上的余货','两只已经搁在门口，车上还有。');
 add(two(2),'tag','十七日　车旁','红绳货签','同一车的货。签上没有谁跌伤的记载。');
 add(v('freight')||v('names'),'fare','十七日　车单','送至铺前','车行的脚价只算到门口。');
 add(v('names'),'red','十七日　红联','搭手马四','十五日的红联，收货那一面有个马四。');
 add(v('names'),'rest','十七日　老许','车上半袋豆子','马四歇工快一个月，那天没跟车。');
 add(v('book'),'book','十八日　散账','三回各两吊','初七、十一、十五。领款那一栏都写着马四。');
 add(v('rub'),'rub','十八日　练字纸','收笔的小钩子','末笔像春生写马褂的那个马。同一页上还有魏顺。');
 add(v('wage'),'wage','十八日　春生','教账抵工','小顺卸了三次货。第三回说要钱。');
 add(v('empty'),'notch','十八日　空车','新旧两道刻痕','一头的绳套放低了半尺，木槽里卡着蓝布。');
 add(v('lift'),'lift','十八日　春生','进屋取剪子','绳套是照小顺的个头调的。两只箱子还连着。');
 add(v('signed'),'signed','十八日　春生','替父签领','三回都是春生替父亲写的名字。');
 add(v('tool'),'pad','十九日　抬带','一块窄肩垫','春生娘把垫肩改窄了。垫子里衬着蓝布。');
 add(v('pay'),'pay','十九日　钱封','涂改的脚价','三只封套，永顺脚价改成了养脚。');
 add(v('ledger'),'ledger','十九日　掌柜','回铺那夜','柜上记在马四名下。小顺算出两吊差额。');
 add(v('count'),'count','十九日　掌柜','雨前的一声催','掌柜承认听见小顺报数，叫他们两箱一起搬。');
 return clips
}
const southThreads={
 road:['门前那一跤','掌柜兴许没看见。他怎么知道是自己绊的？','门窄，箱子挤着，兴许怪那根绳。','谁也没看全。我得把两头的人分开问。'],
 hour:['两处钟点','柜上把时辰改晚了。','门外开始卸货，跟柜上收齐，隔着一段工夫。','再找一个能说准时辰的人。'],
 pay:['同一车的两笔钱','车行多收了一回钱。','到门算车钱，进门另雇搭手。','先问搬货的人，领过哪一笔。'],
 name:['纸上那个人','马四瞒着人来领钱了。','有人替马四写了名字。','眼下只看得出，落款、做工、领钱可能是三个人。'],
 lift:['抬杠的两头','两个人都在外头，谁也没撒手。','放低的那头，兴许是给小顺用的。','谁离开过门口，得再问问。'],
 medicine:['两张纸上的名字','垫药钱的就是领脚钱的。','药票上的名字，未必是用药的人。工单呢？','先把药费和工钱分开。']
};
function southMatch(ids){
 const both=(x,y)=>x.split(' ').some(i=>ids.includes(i))&&y.split(' ').some(i=>ids.includes(i));
 if(both('red book','rest rub wage signed pay'))return 'name';
 if(both('last','early street eight'))return 'hour';
 if(both('tab secret','fare red book pay'))return 'pay';
 if(both('drug','red tab book secret'))return 'medicine';
 if(both('notch pad','lift rope crate')||both('notch','pad'))return 'lift';
 if(both('shop','street')||both('shop street','crate rope lift count')||both('crate','rope eight'))return 'road';
 return ''
}
function southWriting(g){
 const a=g.shun,d=g.day,v=k=>a.visits.includes(k),f=g.days[d-1],t=a.theory||{};
 const headlines=[],voices=[];
 function h(key,title,text){headlines.push({key,title,text})}
 function q(key,source,text){voices.push({key,source,text})}
 if(d===1){
   h('plain','永顺门前，一名学徒跌伤','十五日晚，南街永顺商行一名学徒跌伤右臂，已送医。');
   h('quiet','南街一少年夜间送医','十五日晚，南街一名少年跌伤右手。事发经过仍在查访。');
   if(f.seen.includes(2))h('gate','铺门堆着货，伤者从哪里走','永顺学徒跌伤。记者今日到场，门前仍堆木箱，阶上留有拖痕。');
   if(a.tab||g.meeting===0)h('hint','学徒跌伤当夜，两吊钱算在谁头上','永顺学徒跌伤一事，本报另闻有两吊钱待查，所涉何人尚未得知。');
   if(a.tab)h('fee','卸八件货，另有两吊搭手钱','永顺十五日支条另列卸货工钱二吊。经手人待访。');
   if(f.seen.includes(0))q('owner','掌柜的说法',f.talks?.[0]?.includes(0)||['shown','listen'].includes(a.window)?'掌柜称学徒失足，事发时他在里间。':'掌柜称学徒自行失足。');
   if(a.window==='shown')q('hand','在柜台后亲自试过','记者今日在柜后试望，门槛为柜台所遮，须俯身探头方可看清。');
   if(a.window==='listen')q('voice','在里间听到的报数','掌柜说，事发当晚听见学徒在门外报数。');
   if(f.seen.includes(1))q('alley','路过的街坊','一街坊称曾绕箱而过，未见跌伤经过。');
   if(g.meeting===0)q('private','小顺的私话，答应过保密','当晚伤者仍用左手打算盘，首笔账差二吊。');
   if(g.meeting===1)q('bead','小顺数的八件货','点货人称，箱上每添一道粉线，算盘上便拨一珠。');
   if(t.road&&f.seen.includes(2))q('uncertain','核过现场，保留疑点','箱子曾经挪动，尚不能断定跌伤时摆在何处。');
 }else{
   h('plain','永顺送来一张货单','十五日永顺共收八箱货。单上只写了入铺的时辰。');
   h('question','一张货单，能看出什么','永顺送货凭单列八件货，惟未载何时开始卸货，亦未记谁在门外。');
   if(a.carrier)h('fare','车到门前，剩下几步谁来搬','车行凭单写明送至铺前。抬进门的几步另算工钱。');
   if(t.hour&&f.seen.includes(1)&&f.seen.includes(0))h('clock','卸第一箱到末一箱，隔了多久','本报再访南街，街坊所见与货单所记，各指卸货的一头一尾。');
   if(a.carrier==='named')h('alias','歇工月余，旧名仍在账上','车行红联所列搭手，据车夫称当日并未随车到铺。');
   if(f.seen.includes(0))q('last','掌柜记时','掌柜说，最后一箱进门方才记时。');
   if(f.seen.includes(1))q('early','街坊看见的车','过路人说，门口已放两件时，车上尚有余货。');
   if(a.carrier==='named')q('name','照录红联，保留姓名','十五日红联原文为“搭手，马四”。钱由谁收，尚待查证。');
   if(a.xu==='quiet')q('xu','老许私下说的，能认出车夫','昨交货的许姓车夫称，车上只有他一人，旁边搁了半袋豆子。');
   if(a.xu==='public')q('anon','老许同意公开的部分','经向车行查问，红联须到柜上签收，车夫不经手发钱。');
 }
 q('none','不附引文','');
 return {headlines,voices}
}
function southDraft(g){
 const f=g.days[g.day-1],{headlines,voices}=southWriting(g);
 const h=headlines.find(x=>x.key===f.head)||headlines[0],q=voices.find(x=>x.key===f.voice)||voices.at(-1);
 return {id:12,title:h.title,body:h.text+q.text,head:h.key,voice:q.key,kind:'column'}
}
function southHeat(g,d,slots,a){
 const pos=slots.indexOf(g.id),s=g.shun;
 if(d===2&&s.lie){
   if(pos>=0&&a.kind==='retract')return {label:'刊出更正，仍有退订',copies:[-84,-154,-210][pos]};
   return {label:'失窃一说传开，布行退了整捆报',copies:-350}
 }
 if(d===2&&s.hint)return {label:a.kind==='clarify'?'澄清账目，摊主补订':'昨日标题招来质疑',copies:a.kind==='clarify'&&pos>=0?42:-126};
 if(pos<0)return;
 if(a.head==='hint')return {label:'人都来打听两吊钱',copies:[224,140,70][pos]};
 if(a.voice==='private'||a.voice==='xu')return {label:'街坊认出了说话的人',copies:[140,84,56][pos]};
 if(a.head==='quiet'&&a.voice==='none')return {label:'隐去铺名，街坊少买了几份',copies:-42};
 if(a.kind==='column'){
   const checked=['clock','alias','fee','fare'].includes(a.head)||a.voice==='uncertain';
   return checked?{label:'凭据引来同行传阅',copies:[154,98,56][pos]}:null
 }
}

// 不在对话里提示正确证据。拿错纸也能听到别的话，下次再试。
function southScene(g,s){
 const a=g.shun,n=a.node,v=k=>a.visits.includes(k),t=a.theory||{};
 const m=x=>['王同学',x],xu=x=>['老许',x],c=x=>['春生',x],z=x=>['掌柜',x],k=x=>['小顺',x],w=x=>['卖报的',x],b=x=>['布庄的伙计',x];
 const back=['回到门口。','$back'],to=(l,d)=>[[l,d]];
 function page(place,lines,choices=[back],record,pic='yard'+g.day){return {place,lines,choices,record,pic}}
 const reached=a.delivery==='hand'||a.delivery==='courier'||(a.delivery==='bundle'&&a.correctionPos===0);
 if(n==='southFront'){
   const guess=t.road?.i;
   return page('柜台后面',[
     m('柜台沿上有一溜针眼。我把两根手指往上一搁，正好挡住门外那级石阶。'),
     m('“您过来一下。麻烦您，就站在昨天盘账的地方。”'),
     z('客人等着拿布呢。您这又是唱的哪一出？')
   ],[
      ['蹲到门槛上。“现在呢？看得见我这只手吗？”','southFinger',{window:'shown'}],
      ['“街坊可都瞧见了。您还硬说门口没箱子？”','southBlame',{window:'blame'}],
      ...(guess===2?[['搁下笔，在柜台后头等一趟人过。','southListen',{window:'listen'}]]:[]),back
   ],null,'shop')
 }
 if(n==='southFinger')return page('柜台后面',[m('我蹲下去，冲里头伸了三根手指。柜台后头没动静。'),z('往上举。还得高一点。'),m('指头快举到耳朵边，掌柜才说了声“三”。他撂下尺，自己过来蹲了一回。'),z('昨儿我听他说滑了一下。旁的……我出来的时候，箱子已经挪了。您可别说我瞧见了。')],[back],['掌柜改了口','站在柜后看不见门槛。失足是转述，掌柜没见到那一跤。','当场试过'],'shop');
 if(n==='southBlame')return page('柜台后面',[z('哪家街坊？劳您请来，我问他。'),m('门外那位正要过来，听了这句，提了提菜篮子，沿着墙根绕开了。'),z('赶明儿再来吧。我这儿还有买卖。')],[back],['门外的菜篮子','我拿街坊的话去质问掌柜。那人绕开了，没再看我。','眼见'],'shop');
 if(n==='southListen')return page('柜台后面',[m('我没吭声。一位太太牵着孩子过来了。隔着柜台，我看得见她，听得见孩子，偏看不见孩子在哪儿。'),z('那孩子跟他娘要糖葫芦呢。听出来了吧？'),m('“那昨儿门外喊数的是谁，您也听得出来？”'),z('六、七、八。小顺喊八，尾音总是往上挑。他娘也那样。')],[back],['隔柜听声','掌柜隔着柜台认得小顺的声音，记得他报过第八件。','掌柜'],'shop');
 if(n==='southCourier')return page('东四来的布票',[w('认得。管收鞋帮的，门框上钉一只旧鞋底。'),m('我把门牌念给他听，拿一枚铜子压在那行更正上，叫他把报送到就照着念。'),w('行。我念到这两个字停一下。叫他自己也看一遍。')]);
 if(n==='southStand'){
   if(a.stand)return page('铺门外',[w(a.stand==='follow'?'您跟过去那工夫，又来了个人找昨儿的报。您猜怎么着？他拿去糊风筝。':'您听，拐过弯还有人在念。我可没教他那么喊。')]);
   const f=g.days[0],i=f.board.slots.indexOf(2),title=f.printed[i<0?0:i][0];
   return page('卖报的孩子',[
    m('刚绕过车辕，一张报纸横着展开，挡住了我的路。'),
    w('劳驾，替我扯住这头。风太大，我找不着那一行。'),
    m('“'+title+'”。'+(i===0?'我昨天亲手排上头条的。':i<0?'翻遍三栏，没有永顺。':'他把报纸对折了两次，刚好把那一小栏露在外头。')),
    w(a.lie?'早晨有个穿月白布衫的，买走三张。问我这儿姓魏的小伙计，手上是不是缠着布。':a.hint?'这儿说两吊钱，到底是丢了两吊，还是有人欠他两吊？我喊丢钱，旁边布庄那位非说我瞎喊。':i<0?'昨儿铺里抬个人出来。街坊说报上准有，我跟他打了赌。得，输个烧饼。':'穿月白布衫那位说，铺里正缺个会算账的。他问这家的小学徒，右手还好使吗？'),
    w('往东四去了，拎着把洋伞。方才还在街角。')
   ],[...(g.days[1].spent<=2?[['追上去，陪他走一段。　占两段工夫','southWalk',{stand:'follow'}]]:[]),
     ['“往后要找我，把这张名片给他。”','southCard',{stand:'card'}],['等我忙完了再来。','$back']])
 }
 if(n==='southWalk')return page('往东四去的路',[
   m('赶上他的时候，我鞋里已经灌了半袜子水。他往左让了让，分了半边伞给我。'),
   b('您要问魏顺？我管他娘拿鞋帮子。她每回送货都带着孩子，算错一双，他能追我两条街。'),
   m('“找他有事？”'),
   b('东四铺里缺个人。我答应过给他作保。家里那位说，这孩子要有个什么长短，我得拿自家饭碗去赔。'),
   b(a.lie||a.hint?'昨天这张报，我得给家里人看。您哪天再登他的事，也给我捎一份。':'他要还想学账，我那儿有个空位。劳您容他自个儿拿主意。'),
   m('到了布庄，他把伞挂在门边，拿起一沓写货号的小票。撕一半给客人，另一半留在柜上。')
 ],[back],['东四的保人','他常收魏家做的鞋帮子，肯替小顺作保。布庄每笔生意都留两联。','同行'],'street');
 if(n==='southCard')return page('卖报的孩子',[w('您写大点儿。他买报就看头一行，剩下的叫我念。'),m('我撕下一角稿纸，把报馆门牌写在自己名字底下。')],[back],['夹在报里的名片','东四来的客人只看标题，内文常托人念。','报摊']);
 if(n==='southXu')return page('车辕旁',[
   xu('我给你看单子的事，回头你跟柜上怎么说？'),
   m('老许把白薯皮一条条摆在车沿。铺里出来一个人，他立刻把红联折回去了。')
 ],[
   ['合上本子。“今儿就咱俩闲聊。”','southQuiet',{xu:'quiet'}],
   ['“车钱结到哪儿，您让我登这一句就成。”','southPublic',{xu:'public'}],
   ['“您给我在这张抄件上签个名吧。”','southNo',{xu:'refuse'}],back]);
 if(n==='southQuiet')return page('车辕旁',[
   xu('见过鞋铺取鞋的那半张票吧？车行以前也有。谁跟着扛，谁拿一半。后来嫌费纸，省了。'),
   xu('我大字不识几个，自己那半张，总还认得。你们报馆的废纸给我几张，我给你叠个样。'),
   m('他用拇指甲在纸上掐了一条线。两边合到一处，正是一只车轮。'),
   xu('昨儿就我一辆车来过。你要把我写进去，明儿他们换个车夫，我连这半张都没了。')
 ],[back],['老许折的对票','领活和发钱各持一半，合起来对记号。我答应不让人认出他。','私下交谈']);
 if(n==='southPublic')return page('车辕旁',[xu('你就写送到铺门口。至于进门那几步，钱得在柜上领，我摸不着。'),m('“我把这句念给您听一遍。”'),xu('念慢点儿。等我把这口咽下去。')],[back],['老许准登的那一句','车钱只到铺前，发搭手钱得找柜上。','获准刊用']);
 if(n==='southNo')return page('车辕旁',[xu('我那马一看见套就知道要出门。我一看见您把笔倒过来递，也知道该走啦。'),m('他收起车单，把剩下半个白薯塞给了我。')]);
 if(n==='southDelivery'){
   const fix=(a.lie&&g.reply===1)||(a.hint&&a.cleared);
   return page('收市前的南街',[
    m(a.stand==='follow'?'东四那位保人给我捎来半张布票，背面写着他家门牌。':a.stand==='card'?'有人把我的名片送回来了。背面添了四个小字。东四，布庄。':'有个卖报的追过来，问我认不认识东四布庄管收货的。'),
    w('他跟魏家熟。顺子要去当学徒，找他作保。东四那边报送得迟，昨儿那张他还没拿着。'),
    ...(fix?[m('我翻开昨晚的报。'+['更正就印在报头底下。','更正在第二栏，挨着头条。','更正挤在最边上一小条。'][a.correctionPos]),w('我去送报。您要我捎，跟这一捆一块儿走。')]:
     [w('他说要见一见那个发稿的人。您要去，现在就得走。等您回来，铺子差不多也收了。')])
   ],[
    ...(fix&&a.stand==='follow'?[['照昨天走过的路，写下门牌，托他送到家念给保人听。','southCourier',{delivery:'courier'}]]:[]),
    ['赶去东四，当面说清。回来时春生已经收工。','southDoor',{delivery:'hand'}],
    ...(fix?[['塞进报捆，托他一并送去。','southBundle',{delivery:'bundle'}]]:[]),
    ['先把报纸收起来，留下来找春生。','southStay',{delivery:'stay'}]
   ]);
 }
 if(n==='southDoor')return page('东四布庄',[
   m('布庄窗前吊着一只鸟笼，笼里空空的。伙计拿一根指头蘸着水，抹笼底那层报纸。'),
   b('家里有小孩学认字。我怕他认出这个“魏”，回去跟街坊家的孩子瞎说。'),
   ...(a.lie&&g.reply!==1?[m('“那几句是我编出来的。您要不信，我给您写个条。”'),b('你写给我，我信你。街坊几个认得你的笔迹？你在哪儿说出去的，给我在哪儿收回来。')]:
    [m(a.lie||a.cleared?'我把昨晚的报平摊在窗台上，一行一行念完。':'“两吊是搬货的工钱。柜上没丢东西。这个标题……是我起得含糊。”'),
    b('再念一遍。我家那口子在帘子后头听着呢。'),
    m('帘子后头伸出一只手来，把旧报揭了，换了张干净的。')]),
   m('等我再回到永顺，春生那条蓝围腰已经挂在门板上了。')
 ],[back],['保人家里的鸟笼','他怕邻家的孩子认出报上写的是谁。我在窗前说了实话。','东四'],'street');
 if(n==='southBundle')return page('南街',[w('垫在最上头。可别又叫风给我掀了。'),m('他将一捆报打了个十字结。我想追上去，叫他替我把那几行圈出来。巷口只剩了一摊车辙。')]);
 if(n==='southStay')return page('南街',[m('“我等一个人，怕走岔了。”'),w('成。您忙。'),m('他抱起报来就跑。等我想起还没问他那人姓什么，他已经过去两条街了。')]);
 if(n==='southEmpty')return page('打烊以后',[m('春生走了。柜边压着一条细纸。'),c('我爹明晚来。您要问钱，等他来了当面数。'),m('落款一个马字。末了那一笔勾得老长。')],[back],['留给我的字条','春生约我明晚当面数钱。','字条']);
 if(n==='southAgent')return page('永顺门前',[
   m('一个穿月白布衫的人弯腰去捡账本里的散页。'+(a.stand==='follow'?'伞柄上那个豁口，一眼就认得。':'他的布鞋上爬满了泥点。')),
   b('您认得魏顺吧？他娘拿来的鞋帮子，数目从来没错过。有回我多收三双，小家伙一路追到铺子里。'),
   b('我想给他作保，叫他到我们柜上学账。您瞧，这个孩子脾气怎么样？')
 ],[['“您等他散了工，自个儿问他愿不愿意。”','southInvite',{invited:true}],['“您找别人打听吧。我只来问这一跤。”','southPass',{invited:false}]]);
 if(n==='southInvite')return page('永顺门前',[b('也是。我问了他娘，问了他师兄，就没想起来问他。'),m('他往台阶上铺了张报纸，坐下来等。')]);
 if(n==='southPass')return page('永顺门前',[b('那我回去跟掌柜说，先贴招人的红纸。'),m('走出挺远，他回头往铺里看了一眼。')]);
 if(n==='southProof'){
   const who=a.who, spring=who==='sheng',id=a.evidence,clip=southClips(g).find(x=>x.id===id);
   const good=(spring?['red','book','rub','rest','wage']:['pad','eight','lift','rope','last','tab','signed','ledger','count','hand','voice']).includes(id);
   const lines=[m('我翻到「'+clip.title+'」那一页。')];
   if(!good){
     const aside=id==='drug'?c('医药钱是我垫的名。他要知道了，准抢着给我值夜。'):id==='crate'||id==='rope'?c('剪子在屋里。那天就该拿把剪子揣在身上。'):c('您这问的是哪一趟？我刚从柜上出来，脑子里还全是布价。');
     return page('摊开的本子',[...lines,spring?aside:z(id==='red'||id==='book'?'写的谁我比你清楚。你问的是我听没听见外头有人喊，对吧？':'这上头可没说我那天在哪儿。你把话问明白。')],[['换一页，再问一句。','$proof'],back],id==='drug'&&spring?['药票的落款','春生先垫了名，怕小顺知道了替他值夜。','春生']:null)
   }
   if(spring&&a.shut)return page('铺子打烊了',[c('这事我跟您说不明白。明儿我爹来，您看看家里那三只钱封，行不行？')]);
   if(spring&&a.sourceBurned)return page('门槛边',[c('老许昨儿叫车行扣了一趟活。那半袋豆子，除了他还会有谁跟您说？'),c('有话您问柜上去。我不敢跟您说了。')]);
   const h=spring?t.name:t.road||t.lift||t.hour;
   const start=spring?c(id==='rub'?'您别拿那两个马字比了。我小时候替我爹写春联，年年这么勾。':'这张纸……您给我爹看过没有？'):z(id==='pad'?'小孩儿肩窄，垫子得改。店里进来十个，九个得改。':'我在里头听得见报数。那天门外又不止他一个人。');
   const opts=[
     ...(h?[['“'+h.line+'”把我的猜想说给他听。',h.i===0?'southSnap':spring?'signed':'count',{pressed:h.i===0}]]:[]),
     [spring?'“你爹的名字，他自己平常怎么写？”':'“您听得出小顺的嗓子吗？”','southPause',{pressed:false}],
     [spring?'“你们父子俩是商量好来领两份钱的？”':'“进了医馆，您还想叫他接着干？”','southSnap',{pressed:true}],back];
   return page('当面核对',[...lines,start],opts)
 }
 if(n==='southSnap'){
   const boy=a.who==='sheng';
   return page('门前',[boy?c('两份？您再拿手指头数数。三趟，三笔。多了哪一笔？'):z('您有准话就说，甭拿我这儿试报上的题目。'),m(boy?'春生把账本猛地合上，夹住了我的笔。':'掌柜朝伙计一扬手，门板立起来一块。')],
   [[boy?'“对不住。我把做工和领钱混了。”':'“我问急了。您再想想门外喊的那一声。”','southPause',{apologised:true}],[boy?'收回本子，今天不再问签领的事。':'收回本子，给他留点工夫。','$back',boy?{shut:true}:{}]])
 }
 if(n==='southPause'){
   const boy=a.who==='sheng';
   return page('等一等再开口',boy?[c('我爹写马字，得先在手心里划三道。'),m('他自己也在手心里划了三道。我把笔从本子上摘下来，搁在膝盖上。'),c('那天他连鞋都穿不上。您说，他怎么到柜上来签字？')]:[z('小顺？他小时候换过一回嗓子，跟小鸭子似的，伙计们一听就笑。'),m('掌柜也笑了。半晌，才想起自己刚才说过什么。'),z('得。你问的是第八箱吧。')],to(boy?'等他自己接着说。':'“他那天喊到第几箱？”',boy?'signed':'count'))
 }
 if(n==='southReceipt'){
   return {...page('散账',[
     m('我把纸对折，撕成两半。小顺接过去，又把它们拼上。'),
     k('要是不写日子，拿上个月的来顶怎么办？'),
     c('你那一半写上。我的也写。一个搬货，一个给钱，谁也赖不掉。'),
     z('我一天得给你们裁多少张纸？'),
     m('老许从门口递进一叠废车单。“劳驾，先算我一张。”'),
     k('您等会儿，我得先问清楚。今儿搬了几件？谁跟您一块儿搬的？')
   ],[['看下一趟车来的时候。','$finish']]),ending:['一人一半','永顺的第一张对票，左半边写魏顺，右半边也写魏顺。春生笑他写重了。他拿剪子从中间剪开，塞了一半给师兄。“现在你那儿也有我的名字了。”']}
 }
 if(n==='southLeft')return page('女校的信',[m('我把信封压在字条下面，请掌柜交给春生。信里有样小东西，顺着桌面骨碌碌地滚到了一头。')],[back],['信里的响声','托掌柜转给春生。信里有样滚得动的东西。','眼见']);
 if(!s)throw Error('未知场景 '+n);
 if(n==='girl'&&a.delivery==='hand')s.choices[1]=['“他师兄已经走了。我夹在他留下的字条里。”','southLeft',{letter:'brother'}];
 if(n==='names'&&!a.xu)s.choices.unshift(['把红联还给老许，问他肯不肯作证。','southXu']);
 if(n==='third'){
   if(g.days[0].draft.head==='quiet'&&g.days[0].draft.voice==='none')s.lines.push(c('我娘一眼就认出来报上说的是顺子。她那帮老姊妹猜了一圈，连哪家铺子都没猜中。我娘可高兴了。'));
   if(a.sourceBurned)s.lines.push(c('车行早上换了个人来。老许的车还停在墙根底下。'));
   if(a.lie||a.hint)s.choices=to('有人从街口追过来了。','southDelivery')
 }
 if(n==='sheng'||n==='boss'){
   const boy=n==='sheng';
   s.choices=s.choices.filter(row=>row[1]!== (boy?'signed':'count'));
   if(!boy&&a.window==='listen')s.choices.unshift(['“上回您还学过小顺喊八。后来您回了他一句什么？”','count']);
   s.choices.unshift([boy?'“账上这些名字，咱俩一块儿认认。”':'“人在屋里，外头的动静您听得清吗？”','$proof',{who:n}]);
   if(boy)s.choices.push(back)
 }
 if(n==='fourth'&&a.pledge==='stand')s.lines.push(z('我退了半版广告，您报馆来的人还把订钱多找了我两枚。拿着，替我送回去。'));
 if(n==='fourth'&&(a.hint||a.lie&&g.reply===1)){
   s.lines.push(z(reached?'东四那家来过了。今儿先量了衣裳，说去不去，让孩子自己定。':a.hint?'人家问了三遍，谁把钱弄丢了。好端端的，哪儿冒出来的贼？':'保人把头一张报夹在账里。您登的第二张，他没见着。'))
 }
 if(n==='settle'&&!(a.lie&&g.reply!==1)){
   if(a.xu==='quiet'&&!a.sourceBurned&&v('signed')&&v('count')&&t.name&&t.name.i!==0)
     s.choices.unshift(['把老许教我折的那张对票摊开，请大家各留一半。','southReceipt',{choice:'receipt'}]);
   if(a.lie||a.hint)s.lines.push(k(reached?a.hint&&!a.cleared?'保人说您上门讲清楚了。您要不嫌麻烦，跟街坊也讲讲吧。':'我娘说布庄那边肯等了。您送去那张报，保人折好收着呢。':'我娘替我在东四找了个保人。今儿他托人把东西退回来了。'))
 }
 if(n==='reckon'&&a.lie&&g.reply===1){
    s.lines=s.lines.filter(row=>!row[1].includes('保人说行'));
    if(s.ending[0]==='报馆来的表哥')s.lines.push(k('叫您一声表哥，您替我念这一回。那张报的事，咱们另算。'));
 }
 return s
}
function southEnd(g){
 const a=g.shun,f=g.final;
 if(!a?.modern||f.south)return;
 f.south=true;
 const left=a.delivery==='hand'||a.delivery==='courier'||(a.delivery==='bundle'&&a.correctionPos===0);
 const extra=[];
 if(a.lie&&g.reply===1){
   extra.push(left?'更正送到东四。保人把两张报一块儿交给了布庄。小顺来取剩下的几份时，在收条上写了三个字，“已收到”。我递过去一把椅子，他站着写完了。':'保人看见失窃那张，没看见更正。等我把报送去，东四已经另收了徒弟。旧报和新报搁在一起，小顺看了看日期。“您早就登了啊。”');
   if(['trade','own'].includes(a.choice))f.body=a.choice==='trade'?'掌柜腾了个座位，留小顺在柜上学账。小顺把我的笔退回来，管春生借了半截。':'小顺把自己那份工单折好，藏进贴身的小口袋。以后来领钱，他都要人当着他的面把纸念完。';
 }else if(a.hint){
   extra.push(left?(a.cleared?'布庄收到了澄清，保单上又添了一个名字。':'我跑过一趟东四，保人肯签了。可街口还在传，永顺找着那个贼没有？'):'我赶到东四的时候，布庄已经换了人。保人问我，“说的是工钱，您当初怎么就舍不得多排个工字？”')
 }else if(a.invited)extra.push('布庄把招人的红纸揭了，给小顺留了三天空。头一天，他就带着母亲的鞋账上门，先问了问那三双鞋。');
 else if(a.choice==='trade'&&!a.visits.includes('wish')&&g.meeting<0&&!g.days[1].out)
   f.body='小顺在柜上试了一天。傍晚我去问，他已经散工了。我翻了一遍本子，五天里，竟没问过他学账是为了什么。';
 if(a.apologised)extra.push('我那天说了句对不住，以为人家没听见。月底翻账本，里头夹着一截纸，写着“下回您先听完”。');
 if(a.sourceBurned)extra.push('月底再见老许，他换了一条街拉车。我伸手帮着抬车把，他摇摇头，等我把手拿开。');
 else if(a.xu==='quiet'&&a.choice!=='receipt')extra.push('老许送来半张小票，上面画着半个车轮。另一半留在车行。见我还收着，他说，下回有事，我先来找你。');
 if(a.window==='blame')extra.push('后来我去南街买菜，提篮子的街坊隔着半条街就摆手。“小王，我今儿什么也没瞧见。”');
 if(a.pledge==='stand')extra.push('这一期，永顺撤了广告。老陈把空出来的地方裁开，给我当了一个月的采访纸。');
 if(a.pledge==='yield')extra.push('永顺的广告照登。柜台那张收据我留在抽屉里，隔了半个月，另一个学徒来问，能不能借他看看。');
 f.after=extra;
}
