import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const content = ['beats.js','chapters.js'].map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const [beats,neighbours,learning,smallFavours,notes,retries,delivery]=runInNewContext(content+'\n[cityBeats,neighbours,learning,smallFavours,galleyNotes,againLines,delivery]');
const unique=(items,n)=>{
  assert.equal(items.length,n);
  assert.ok(items.every(s=>typeof s==='string'&&s.trim()));
  assert.equal(new Set(items).size,n)
};
for(const list of [beats,neighbours,smallFavours,notes,retries])assert.equal(list.length,6);
for(const [i,n] of neighbours.entries()){
  assert.equal(n.questions.length,3);
  assert.equal(n.ends.length,2);
  assert.equal(n.reply.length,2);
  assert.equal(smallFavours[i].length,5);
  assert.equal(retries[i].length,3);
  const original=[beats[i].opening[0][3],beats[i].risk];
  original.forEach((line,index)=>{
    const [removed,title,body,followup]=notes[i][index];
    assert.ok(line.includes(removed),n.pin+' 未定位初样');
    assert.ok(!body.includes(removed)&&title&&followup)
  });
}
const ends=neighbours.flatMap(n=>n.ends);
unique(ends.map(x=>x[0]),12);
unique(ends.flatMap(x=>x.slice(3)),24);
unique(smallFavours.flatMap(f=>f.slice(3).map(x=>x[3])),12);
unique(learning.flatMap((m,i)=>[delivery[i].end,m.after,m.fate]),9);
unique(beats.flatMap(r=>r.coda.flatMap(t=>t.slice(1))),36);
console.log('六条主线数据校验通过');
