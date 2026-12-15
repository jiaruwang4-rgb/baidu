'use strict';
// 画面只读取游戏状态。载入进度或回溯时，按当前日期、已刊稿和送报去向重新取景。
function southYard(g){
  const a=g.shun;
  if(a?.modern){
    if(g.day===2){
      if(a.lie)return 'yardRumor';
      if(a.hint)return 'yardDoubt';
      if(g.news===3)return 'yardQuiet';
    }
    if(g.day===3){
      if(a.delivery==='hand')return 'yardGone';
      if(!a.lie&&!a.hint&&a.invited!==false)return a.invited?'yardWaiting':'yardAgent';
    }
  }
  return 'yard'+g.day;
}

const southEndArt={
  '连买了三天':'guarantee','门槛下的青砖':'brick','三回工，两页账':'accounts',
  '背面还有地方':'reverse','该谁落款':'seal','报馆来的表哥':'smile',
  '头一笔':'stool','一人一半':'ticket'
};
function southEndPic(f){
  const id=f.still||southEndArt[f.newTitle];
  return f.shun&&id?'south-'+id:'yard5';
}
function southFinalStill(g){
  const a=g.shun;
  // 同名收尾里，已离开商行的两人不会再坐在柜台后学账。
  const trust=(g.relation!==2||a.letter==='sealed')&&(a.print!==2||a.apology);
  if(!trust&&a.choice==='pay')return 'ledger';
  if(!trust&&a.choice==='own'&&a.advice===2)return 'reverse';
  return southEndArt[g.final.newTitle];
}
function southRecordPic(n,pic){
  const id=({names:'slips',tool:'pad',coins:'envelopes',southQuiet:'ticket',girl:'letter',roll:'ledger'})[n];
  return id?'south-'+id:pic;
}

const southInserts={
  stub:'abacus',abacus:'abacus',tab:'slips',rain:'rain',practice:'rain',
  southFront:'counter',southFinger:'counter',southListen:'counter',southBlame:'counter',
  wheel:'driver',gauze:'driver',freight:'slips',names:'slips',southXu:'driver',
  southPublic:'driver',southQuiet:'driver',southNo:'driver',
  southStand:'vendor',southCard:'vendor',southWalk:'walk',southDoor:'clerk',
  southDelivery:'vendor',southBundle:'vendor',southCourier:'vendor',southStay:'vendor',
  book:'ledger',rub:'ledger',empty:'notch',keepLetter:'letter',southLeft:'letter',
  sheng:'uneasy',signed:'uneasy',wage:'uneasy',lift:'notch',
  tool:'pad',pad:'father',pay:'envelopes',coins:'envelopes',
  four:'father',tell:'father',admit:'father',wait:'father',
  boss:'owner',count:'owner',ledger:'owner',debt:'ledger',wish:'smile',
  fall:'crates',southReceipt:'ticket'
};
const southEvidenceArt={
  crate:'crates',rope:'crates',shop:'counter',hand:'counter',voice:'counter',
  tab:'slips',red:'slips',fare:'slips',rest:'driver',book:'ledger',rub:'ledger',
  notch:'notch',lift:'notch',pad:'pad',pay:'envelopes',count:'owner',
  signed:'uneasy',wage:'uneasy',eight:'abacus'
};
function southScenePic(g,scene){
  const a=g.shun,n=a.node,b=g.beat;
  const still=id=>'south-'+id;
  // 离开后，第三日的账本、空车、女学生及纸条都不能再露出春生。
  const wide=scene.pic==='yard'+g.day?southYard(g):scene.pic;
  if(n==='girl'&&b===1||n==='giveLetter'&&b===1)return still('letter');
  if(n==='southQuiet'&&b===2)return still('ticket');
  if(n==='names'&&b!==1||n==='freight'&&b!==0)return still('driver');
  if(n==='tool'&&b===1||n==='coins'&&!b)return still('father');
  if(n==='roll'&&b===1)return still('ledger');
  if(n==='southProof'&&b===0&&southEvidenceArt[a.evidence])return still(southEvidenceArt[a.evidence]);
  if(['southPause','southProof','southSnap'].includes(n)){
    return still(a.who==='sheng'?(n==='southSnap'?'angry':'uneasy'):'owner');
  }
  if(n==='settle'&&a.lie&&g.reply!==1&&b>=1)return still(b===1||b===4?'guarantee':'hurt');
  if(n==='reckon'){
    if(a.choice==='silent')return still(b===1||b===3?'hurt':'guarantee');
    if(a.choice==='witness'&&b===3)return still('brick');
    if(a.choice==='trade'&&b>=2)return still('smile');
  }
  return southInserts[n]?still(southInserts[n]):wide;
}
