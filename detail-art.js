'use strict';

// 先看原物，细查时再翻开、摊平或圈出可疑处。坐标以画幅短边 400 为基准。
function detailObjectArt(i,deep=false){
  const [object,observation,,finding]=lead().spots[i], second=s.day===2;
  const asset=name=>window.offlineArt?.['assets/'+name+'.png'] || 'assets/'+name+'.png';
  let framing='';
  const photo=(name,x,y,side)=>{
    const k=400/side, [w,h]=name==='A08'?[2047,1152]:[1672,941];
    // 留住物件和墙面、箱子的相对位置，宽屏优先向原画有余量的一侧取景。
    framing=`--photo-left:${x/side+.5};--photo-right:${(w-x)/side-.5};--photo-top:${y/side+.5};--photo-bottom:${(h-y)/side-.5}`;
    if(name==='A08')return '';
    return `<image href="${asset(name)}" x="${-x*k}" y="${-y*k}" width="${w*k}" height="${h*k}" class="da-backdrop"/>`;
  };
  const type=(x,y,sz,words,style='',spacing=0)=>
    `<text text-anchor="middle" dominant-baseline="central" class="${style}" x="${x}" y="${y}" font-size="${sz}" letter-spacing="${spacing}">${words}</text>`;
  // 同一纸面混用毛笔和铅字，各字体的竖排字高不同，逐字定距以对齐校对记号。
  const vertical=(x,y,sz,words,style='',spacing=0)=>Array.from(words,(char,j)=>
    type(x,y+(j-(words.length-1)/2)*(sz+spacing),sz,char,style)).join('');
  const sheet=(x,y,w,h,contents,tilt=0,tint='#dfab63',opacity=.18)=>
    `<g class="da-surface" transform="translate(${x} ${y}) rotate(${tilt} ${w/2} ${h/2})">
      <image href="${asset('paper')}" width="${w}" height="${h}" preserveAspectRatio="none"/>
      <rect width="${w}" height="${h}" fill="${tint}" opacity="${opacity}"/>
      <path class="da-fold" d="M0 ${h*.48}l${w} 3v2L0 ${h*.482}Z"/>
      <rect x="8" y="8" width="${w-16}" height="${h-16}" class="da-border"/>
      ${contents}</g>`;
  const mark=(x,y,w,h,angle=-6)=>deep?
    `<path class="da-inspect" pathLength="1" transform="translate(${x} ${y}) rotate(${angle})"
      d="M${w*.51} ${-h*.77} C${-w*.47} ${-h*1.26} ${-w} ${-h*.79} ${-w} 0 S${-w*.44} ${h*1.2} ${w*.2} ${h*.95} S${w*1.12} ${h*.45} ${w} ${-h*.18} Q${w*.84} ${-h*1.21} ${-w*.17} ${-h}"/>`:'';
  const seal=(x,y,partial=false)=>`<g transform="translate(${x} ${y}) rotate(-6)" opacity=".85">
    <path class="da-pencil" d="${partial?'M-21 1V-21H21V6M21 12V16':'M-22 -22H22V22H-22Z'}"/>
    ${type(-10,-10,18,'商','da-red')}${type(10,-10,18,'永','da-red')}
    ${partial?'':type(-10,10,18,'行','da-red')+type(10,10,18,'顺','da-red')}</g>`;
  let art;
  switch(object){
    case '街头告示':{
      // 正文和铅笔边注分层。初见时左下纸角朝上折起。
      const poster=second?sheet(62,18,276,100,`
        ${type(138,25,24,'集會預告','da-brush',7)}
        ${type(138,58,21,'拟于三月十八日上午集会','',1)}`,1.7):sheet(75,19,250,362,`
        <path class="da-rule" d="M170 13V349M173 13V349M19 18H157M19 344H157"/>
        ${vertical(206,181,48,'集會預告','da-brush',12)}
        ${vertical(136,178,25,'拟于三月十八日上午集会','',4)}
        ${vertical(91,143,19,'抗议八国最后通牒','',4)}
        ${vertical(48,203,18,'各校学生代表','da-brush',3)}
        <g fill="#653d23"><circle cx="11" cy="11" r="3"/><circle cx="239" cy="11" r="3"/><circle cx="239" cy="351" r="3"/></g>
        ${deep?`<g transform="rotate(-13 53 306)">${type(54,305,31,'千人','da-pen',3)}</g>${mark(55,306,46,26,-14)}`:
          '<path d="M0 279L83 362H0Z" fill="#b39668"/><path d="M0 280Q40 321 83 362L76 288Z" fill="#fae9c8" stroke="#b89461"/>'}`,1.7);
      art=photo('notice',126,246,410)+poster;
      if(second){
        const rows=['甲','乙','丙','丁','戊'].map((id,j)=>{
          const x=262-55*j;
          return vertical(x,99,22,id+'校','',3)+vertical(x,176,23,'一封','da-brush',2);
        }).join('');
        art+=sheet(46,95,306,274,`
          ${type(153,37,25,'十七日午前收到回函','da-brush',3)}
          <path class="da-border" d="M15 60H291V218H15ZM15 64H291M15 134H291M70 64V218M125 64V218M180 64V218M235 64V218"/>
          ${rows}
          ${deep?type(153,241,17,'已寄信而校名未列者，烦再来函。')+mark(149,242,140,20,-1):
            '<path class="da-fold" d="M0 218Q150 224 306 215V274H0Z"/><path fill="#eed6ab" stroke="#af8f66" d="M0 256L303 259L306 218Q153 227 3 221Z"/>'}`,-3,'#d0b48e');
      }
      break;
    }
    case '送货箱':{
      art=photo('shop',513,516,292);
      if(second){
        art+=sheet(65,deep?37:79,270,299,`
          ${type(124,47,36,'永顺商行','da-brush',6)}
          ${type(123,90,20,'送货底单','',5)}
          <path class="da-border" d="M19 113H250V225H19ZM19 117H250M19 169H250M135 117V225"/>
          ${type(78,143,20,'品名','',5)}${type(78,196,28,'白布','da-brush',2)}
          ${deep?`${vertical(241,60,17,'乙字九号','',2)}${type(192,143,20,'数目','',5)}
             ${type(192,196,28,'陆匹','da-brush',3)}
             ${type(62,258,16,'经手人')}<path class="da-ink" d="M103 262l26-17-8 29 29-23-10 15 32-9-15 15 41-20M110 271l98-18"/>
             ${mark(192,196,45,23)}${mark(242,61,19,48)}`:
            '<path fill="#dab98a" stroke="#b18a5e" d="M261 0H270V299H34L138 226L138 111L208 108Z"/><path fill="#f4e4c3" stroke="#aa906b" d="M261 0L211 120L140 127L138 225L34 299L44 258L119 209L121 107H199Z"/>'}`,-5);
      }else if(deep){
        art+=sheet(75,53,250,299,`
          ${type(125,47,35,'永顺商行','da-brush',5)}
          ${type(125,94,19,'送货单','',8)}
          <path class="da-border" d="M19 119H231V226H19ZM19 123H231M19 169H231"/>
          ${type(125,145,20,'三月十五日','',4)}${type(125,198,24,'夜间出货','da-brush',4)}
          ${seal(220,268,true)}${mark(124,199,76,24,-3)}`,-6);
      }else{
        art+=sheet(78,288,240,82,`
          ${type(94,42,26,'送货单','da-brush',7)}${seal(205,42,true)}`,-6);
      }
      break;
    }
    case '木箱夹单':{
      art=photo('shop',558,552,237);
      const content=second&&deep?`
        ${vertical(176,126,32,'南街收帖','da-brush',8)}
        ${vertical(105,126,32,'桥东挂匾','da-brush',8)}
        <path class="da-ink" d="M26 134Q53 82 78 134M29 137Q53 98 75 137M29 127l-3-13m10 4-2-13m10 6-1-13m10 10V95m10 17 1-13m8 20 3-13m4 23 3-11M24 147q10-4 22 0t27-1m-37 9q10-3 23 0"/>
        ${mark(54,128,38,42)}`:`
        ${type(116,41,26,'开张更正单','da-brush',4)}
        <path class="da-rule" d="M13 69H220M13 72H220"/>
        ${deep||second?`${vertical(171,155,23,second?'十八日开张':'初八日开张','',4)}
          ${second?'':`<path class="da-pencil" d="M151 102l-5 7 3-26"/>
          <g transform="rotate(-5 106 156)">${vertical(107,157,23,'十八日开张','da-red',4)}</g>
          ${mark(169,101,28,20)}`}`:
          '<path fill="#cfb181" d="M81 87H232V259L118 238Z"/><path fill="#f1debd" stroke="#aa8f65" d="M78 87L118 238L232 254V83Z"/>'}
        ${vertical(45,130,18,'永顺商行','',3)}${seal(47,209)}`;
      art+=sheet(87,66,232,262,content,second&&deep?6:-9,second?'#b93824':'#e3bf85',second ? .6 : .21);
      break;
    }
    case '门边木箱':{
      if(second){
        art=photo('shop',545,548,197)+`
          <path d="M102 117L170 143" stroke="#fff4d1" stroke-width="4" stroke-linecap="round"/>
          <path d="M130 163Q122 186 135 212T157 246" fill="none" stroke="#6d4323" stroke-width="4"/>
          <path d="M131 164Q125 186 137 212T158 246" fill="none" stroke="#ebc77c" stroke-width="1.6"/>`;
        const tag=deep?`
          ${type(86,28,22,'共八件','',5)}
          <path class="da-rule" d="M11 50H162"/>
          ${type(52,86,21,'号数')}${type(118,83,35,'二','da-brush')}${mark(118,82,30,24)}`
          :'<path d="M46 3H94V64L47 59Z" fill="#d6b17e" stroke="#af875b"/>';
        art+=sheet(125,224,deep?176:97,deep?122:67,tag,deep?-7:17);
      }else{
        art=photo('shop',460,546,330)+`
          <path d="M270 73Q283 106 270 139Q262 153 269 165" fill="none" stroke="#694524" stroke-width="6"/>
          <path d="M270 73Q283 106 270 139Q262 153 269 165" fill="none" stroke="#e4bb76" stroke-width="3" stroke-dasharray="3 1"/>
          <path d="M269 163l6 11m-6-11 1 14m-2-13-5 11m6-11 9 6" fill="none" stroke="#c6934f" stroke-width="2"/>
          <g transform="rotate(-15 108 265)">
            <path d="M${deep?5:59} 246L155 245M${deep?6:61} 261L154 259" stroke="#69482e" stroke-opacity=".72" stroke-width="3"/>
            <path d="M${deep?5:59} 248L153 247M${deep?6:61} 263L154 261" stroke="#eed6b4" stroke-width="1.5"/>
          </g>${mark(84,258,79,27,-15)}`;
      }
      break;
    }
    case '缺角茶凳':
    case '告示墙边':{
      art=second?'<g class="da-tea">'+photo('notice',1184,476,460):photo('notice',372,642,275);
      const feet=second?[[103,342],[142,336],[161,377],[210,360]]:[[105,294],[174,276],[242,314],[165,337]];
      art+=feet.map(([x,y])=>`<path d="M${x} ${y}l19-5 11 7-17 5Z" fill="#644026" fill-opacity=".68" stroke="#f4daab" stroke-width="2"/>`).join('');
      if(!second&&deep)art+=`<g opacity=".72" stroke="#57361c" stroke-linejoin="round" stroke-width="2.4">
        <path d="M104 195L108 294L120 297L120 193M174 168L180 277L192 278L190 172M236 200L249 317L261 315L250 195M165 221L171 337L183 337L181 220" fill="#96643a"/>
        <path d="M115 243L173 266L251 242V252L174 277L115 253Z" fill="#cc9255"/>
        <path d="M96 183L170 219L257 186V208L172 236L96 201Z" fill="#8e5e32"/>
        <path d="M96 183L180 157L257 186L233 196L218 189L205 193L207 205L170 219Z" fill="#ddac72"/>
        <path d="M130 194L211 170M159 205L193 193M101 191L167 222" fill="none" stroke="#996330" stroke-width="1.5"/>
      </g>`;
      if(!second)art+=mark(190,310,105,45,6);
      else{
        art+=`<path d="M222 341l42-11-28 9" fill="#825b36" stroke="#fbe4bf" stroke-width="1.7"/>
          <path d="M263 286l4-8 7 3 2 8Z" fill="#5d3e26" stroke="#38200f" stroke-width=".8"/>
          <path d="M263 285l4-7 6 3" fill="none" stroke="#f9d9a9" stroke-width="1.6"/></g>`;
        if(deep)art+=sheet(88,44,251,260,`
          <path class="da-ink" d="M27 60H225M29 64H224M44 149a22 24 0 1 0 1 0M48 160a10 10 0 1 0 1 0M160 137H221V208H160ZM87 148h25v26H87ZM103 143Q138 109 187 152M174 152H188V141"/>
          <path class="da-ink" stroke-dasharray="6 5" d="M33 105Q87 86 210 103"/>
          ${type(128,36,17,'墙根','da-pen',8)}${type(46,220,17,'炉','da-pen')}${type(188,226,17,'茶桌','da-pen')}
          ${type(121,78,22,'抱儿从此过','da-pen',3)}${mark(124,85,90,30,1)}`,-7);
      }
      break;
    }
    case '报馆校样':{
      art=photo('A08',205,596,417);
      if(second){
        art+=sheet(196,29,174,320,`
          ${type(87,38,24,'报馆校样','da-brush',3)}
          <path class="da-border" d="M13 64H161M13 67H161"/>
          ${vertical(126,157,18,'街坊口述','',3)}
          ${vertical(67,188,22,'二更到铺前，门才关')}
          <path class="da-pencil" d="M84 251Q78 225 53 236T61 266Q84 266 84 247"/>`,4);
        art+=sheet(30,deep?60:72,183,304,`
          ${type(91,34,25,'采访笔记','da-brush',3)}
          <path class="da-rule" d="M12 60H171M42 60V292M83 60V292M124 60V292"/>
          ${vertical(146,174,22,'二更到铺前，门已关','da-pen')}
          ${deep?`${vertical(103,168,18,'问，见谁上的门板？','da-pen')}
            ${vertical(63,181,17,'答，未见，到时板上已有锁。','da-pen')}${mark(64,224,21,61)}`:
            '<path fill="#d4b584" d="M13 64H119V291H13Z"/><path fill="#f1dec0" stroke="#a18d69" d="M13 70L114 56V285L13 291Z"/>'}
          <path class="da-pencil" d="M159 238Q154 216 134 226T144 259Q162 254 160 236"/>`,-4);
      }else{
        art+=sheet(61,25,281,354,`
          ${type(140,42,32,'京报校样','da-brush',5)}
          <path class="da-border" d="M15 76H266M15 79H266M15 270H266M140 80V270"/>
          ${vertical(236,168,20,'店家口述','da-brush',4)}${vertical(104,168,20,'街坊口述','da-brush',4)}
          ${[24,157].map(x=>`<svg x="${x}" y="94" width="56" height="160" viewBox="300 697 68 195"><image href="${asset('A08')}" width="2047" height="1152" style="mix-blend-mode:multiply"/></svg>`).join('')}
          <path class="da-pencil" d="M121 98Q118 157 122 251L129 247"/>
          <g transform="rotate(-7 192 306)">${type(195,306,35,'缓登','da-red',4)}</g>
          ${mark(134,307,115,32,-3)}`,-4);
      }
      break;
    }
    default:return '';
  }
  return `<div class="da-frame${object==='报馆校样'?' da-proof':''}" style="${framing}" role="img" aria-label="${esc(object+'。'+(deep?finding:observation))}">
    <svg class="da-art" viewBox="0 0 400 400" aria-hidden="true">${art}</svg></div>`;
}
