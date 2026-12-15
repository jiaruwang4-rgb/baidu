import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const [raw,expand,clips,match,compose,impact,finish]=runInNewContext(
 ['apprentice.js','south.js'].map(p=>readFileSync(new URL(p,import.meta.url),'utf8')).join('\n')+
 '\n;[shunPlay,southScene,southClips,southMatch,southDraft,southHeat,southEnd]');
function fresh(){
 return {id:2,day:1,meeting:-1,relation:1,reply:0,news:0,lead:{},path:[],
   days:[{seen:[],draft:{},board:{slots:[2,1,0]},printed:[['头条']]},{seen:[],spent:1}],
   shun:{advice:0,modern:true,visits:[]}};
}
const g=fresh(),a=g.shun;
const scene=(id,state=g)=>{state.shun.node=id;const s=expand(state,raw(state));assert.ok(s.choices.length&&s.lines.length,id);return s};
assert.equal(clips(g).length,0);
for(const [l,r,kind] of [['red','rest','name'],['early','last','hour'],['crate','shop','road'],['fare','tab','pay'],['notch','pad','lift'],['drug','book','medicine'],['tag','shop','']]){
 assert.equal(match([l,r]),kind);assert.equal(match([r,l]),kind)
}
g.days[0].head='hint';assert.equal(compose(g).head,'plain');a.tab=true;
assert.equal(compose(g).head,'hint');
assert.equal(impact(g,1,[2,1,0],compose(g)).copies,224);
assert.equal(impact(g,1,[3,1,0],compose(g)),undefined);
for(const k of ['southFront','southFinger','southBlame','southListen'])scene(k);
g.day=2;
assert.equal(scene('southStand').choices.length,3);g.days[1].spent=3;
assert.equal(scene('southStand').choices.length,2);
for(const k of ['southWalk','southCard','southXu','southQuiet','southPublic','southNo'])scene(k);
a.visits.push('names');a.carrier='named';g.days[1].voice='xu';
assert.equal(compose(g).voice,'none');a.xu='quiet';assert.equal(compose(g).voice,'xu');
g.day=3;a.who='sheng';a.evidence='red';
assert.ok(scene('southProof').choices.some(r=>r[1]==='southPause'));
a.sourceBurned=true;assert.equal(scene('southProof').choices.length,1);a.sourceBurned=false;
a.evidence='fare';assert.equal(scene('southProof').choices[0][1],'$proof');
for(const k of ['southDelivery','southStay','southEmpty','southLeft','southAgent','southInvite','southPass','southPause','southSnap'])scene(k);
g.day=4;a.evidence='pad';a.who='boss';a.visits.push('tool');scene('southProof');
g.day=5;a.theory={name:{i:1}};a.visits.push('signed','count');
assert.ok(scene('settle').choices.some(r=>r[1]==='southReceipt'));
assert.equal(scene('southReceipt').ending[0],'一人一半');
a.sourceBurned=true;assert.ok(!scene('settle').choices.some(r=>r[1]==='southReceipt'));
for(const lie of [true,false])for(const corrected of [true,false])for(const slot of [0,1,2])for(const delivery of ['stay','hand','bundle','courier']){
 const s=fresh();s.day=3;s.reply=corrected?1:0;
 Object.assign(s.shun,{lie,hint:!lie,cleared:!lie&&corrected,stand:'follow',correctionPos:corrected?slot:-1,delivery,choice:'trade'});
 const dests=scene('southDelivery',s).choices.map(r=>r[1]);
 assert.equal(dests.includes('southCourier'),corrected);
 assert.equal(dests.includes('southBundle'),corrected);
 if(corrected){scene('southCourier',s);scene('southBundle',s)}
 scene('southDoor',s);
 s.day=5;
 assert.equal(scene('settle',s).choices[0][2]?.choice==='confess',lie&&!corrected);
 s.final={body:'收笔'};finish(s);
 if(corrected&&lie)assert.equal(s.final.after[0].startsWith('更正送到东四'),delivery==='hand'||delivery==='courier'||delivery==='bundle'&&slot===0);
 const text=JSON.stringify(s.final);finish(s);assert.equal(text,JSON.stringify(s.final))
}
console.log('南街追访通过：材料对照、引文授权、出示、保人送报、对票与更正分支。');
