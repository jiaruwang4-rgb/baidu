import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const {shunPlay,shunDrafts}=runInNewContext(readFileSync(new URL('apprentice.js',import.meta.url),'utf8')+'\n;({shunPlay,shunDrafts})');
const roots=[['stub','rain'],['wheel','second'],['third','book','empty','girl','sheng'],['fourth','tool','pay','four','boss'],['fifth','beads','ramp','roll','askKid','settle']];
const exits=['$finish','$back','$day3','$coda','$boy'], titles=new Set(), bodies=new Set(), nodes=new Set();
function visit(g,node){
 const a=g.shun;
 a.node=node;
 const sc=shunPlay(g);
 assert.ok(sc?.lines.length&&sc.choices.length,node);
 nodes.add(node);
 for(const [who,s] of sc.lines)assert.ok(who&&typeof s==='string'&&!s.includes('undefined'),node);
 if(sc.ending){titles.add(sc.ending[0]);bodies.add(sc.ending[1])}
 for(const [t,d,extra] of sc.choices){
   assert.ok(t&&d);
   if(d.startsWith('$'))assert.ok(exits.includes(d));
   else visit({...g,shun:{...a,...extra}},d)
 }
}
for(const met of [false,true])for(const advice of [0,1,2])for(const relation of [0,1,2])for(const print of [undefined,0,1,2]){
 const g={days:[{seen:met?[2]:[]},{seen:met?[0]:[]}],path:[],meeting:met?0:-1,reply:1,news:relation===2?1:0,lead:{mode:met?'hold':null},relation,shun:{visits:met?['count','fall','roll','coins','pay','tool','lift','pad','signed','wage','beads','rub','book','ramp','empty']:[],advice,tab:met,carrier:met?'named':null,print}};
 roots.forEach((r,i)=>{g.day=i+1;for(const k of r)visit(g,k);
 if(i<2)assert.equal(shunDrafts(g).length,met?i+1:0);
 });
}
assert.equal(titles.size,6);assert.equal(bodies.size,12);
const libel={day:5,days:[{seen:[2],sales:{sales:1992}},{seen:[]}],news:2,meeting:1,lead:{},reply:3,path:[],relation:2,
  shun:{lie:true,advice:0,visits:['count','fall','debt','beads'],node:'settle'}};
assert.deepEqual(Array.from(shunPlay(libel).choices,c=>c[2]?.choice),['confess','silent',undefined]);
for(const choice of ['confess','silent']){
  const {ending}=shunPlay({...libel,shun:{...libel.shun,node:'reckon',choice}});
  assert.equal(ending[0],'连买了三天');assert.match(ending[1],/1992/);
  titles.add(ending[0]);bodies.add(ending[1]);
}
assert.equal(shunPlay({...libel,reply:1}).choices.length,6);
assert.equal(titles.size,7);assert.equal(bodies.size,14);
console.log(nodes.size+' 个剧情节点，'+titles.size+' 个收尾题名，'+bodies.size+' 种结果。');
