import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const file = name => new URL(name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const [yard, scene, ending, endings, inserts, evidence, finalStill] =
  runInNewContext(read('south-art.js') +
    '\n;[southYard,southScenePic,southEndPic,southEndArt,southInserts,southEvidenceArt,southFinalStill]');
const g = { day:2, news:0, reply:0, beat:0, shun:{modern:true} };
const a = g.shun;
assert.equal(yard(g),'yard2');
g.news=3;
assert.equal(yard(g),'yardQuiet');
g.news=2;
a.lie=true;
assert.equal(yard(g),'yardRumor');
a.lie=false;
a.hint=true;
assert.equal(yard(g),'yardDoubt');
g.day=3;
for(const method of ['hand','stay','courier','bundle']){
  a.delivery=method;
  a.node='girl';
  assert.equal(scene(g,{pic:'yard3'}),method==='hand'?'yardGone':'yard3');
}
delete a.delivery;
a.hint=false;
assert.equal(yard(g),'yardAgent');
a.invited=true;
assert.equal(yard(g),'yardWaiting');
a.invited=false;
assert.equal(yard(g),'yard3');
a.node='southProof';
a.evidence='pad';
assert.equal(scene(g,{}),'south-pad');
g.day=5;
a.lie=true;
a.node='settle';
g.beat=1;
assert.equal(scene(g,{}),'south-guarantee');
g.beat=5;
assert.equal(scene(g,{}),'south-hurt');
g.reply=1;
assert.equal(scene(g,{pic:'yard5'}),'yard5');
const files=new Set(readdirSync(file('assets/')).filter(f=>/^south-.*\.jpg$/.test(f)));
assert.equal(Object.keys(endings).length,8);
for(const newTitle of Object.keys(endings)){
  g.final={newTitle,shun:true};
  assert(files.has(ending(g.final)+'.jpg'));
  assert.equal(finalStill(g),endings[newTitle]);
}
for(const id of [...Object.values(inserts),...Object.values(evidence),'angry','hurt','advert','tea','teacher','crumple','wall']){
  assert(files.has('south-'+id+'.jpg'),id);
}
for(const id of ['Gone','Rumor','Doubt','Quiet','Agent','Waiting']){
  const filename='south-'+id.toLowerCase()+'.jpg';
  assert(files.has(filename),filename);
  assert(read('south.css').includes('.yard'+id+',.pic-yard'+id+'{--yard:url("assets/'+filename+'")}'));
}
console.log('南街分支、对白取景、八个题名与美术文件检查通过，共 '+files.size+' 张。')
