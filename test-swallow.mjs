// 在内存中遍历剧情，不读写浏览器存档。
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const {arcScene,arcVariants,arcEndings,arcState}=runInNewContext(readFileSync(new URL('./swallow.js',import.meta.url),'utf8')+'\n;({arcScene,arcVariants,arcEndings,arcState})');
// 不能只因为去过就拿到证词。核对回溯、改口、拒签以及旧档的证据。
const visit='paperEdge quiet begin tea teaName teaPass again shop clerk shopPass night'.split(' ');
assert.deepEqual([...arcState(visit,{}).notes],['slip']);
assert.deepEqual([...arcState(visit.map(x=>x==='teaPass'?'saucer':x==='clerk'?'loose':x).filter(x=>x!=='shopPass'),{}).notes],['slip','pot','thread']);
assert.ok(!arcState(visit.slice(0,4),{}).pot);
assert.ok(!arcState([...visit,'token','cross','face','take','check','write','unwilling'],{}).certain);
assert.ok(arcState('quiet begin tea again school night token cross copy leave'.split(' '),{}).certain);
assert.ok(!arcState('quiet begin tea again school night token cross take leave'.split(' '),{}).certain);
const cast=new Set(),endings=new Map();
let total=0;
function crawl(path,mem,day=3){
 assert.ok(path.length<=32);
 const scene=arcScene(path,mem);
 assert.ok(scene.day===day||scene.day===day+1);
 if(scene.end!==undefined){
   assert.equal(scene.day,5);
   assert.ok(arcEndings[scene.end]);
   if(!endings.has(scene.end))endings.set(scene.end,path);
   for(const [i,v] of arcVariants(path,mem).entries())cast.add(i*3+v);
   total++;return;
 }
 assert.ok(scene.options.length);
 assert.ok(scene.lines.every(([speaker,line])=>speaker&&line));
 assert.equal(new Set(scene.options.map(o=>o.id)).size,scene.options.length);
 for(const opt of scene.options){
   if(['slip','proof'].includes(opt.id))continue;
   crawl([...path,opt.id],mem,scene.day);
 }
}
for(const m of [{},{paper:true,reader:true,tea:true,printed:true,student:true,open:true,replies:true,help:true,mark:'。'},{shop:true,tea:true,reader:true,mark:'？',replies:true}])crawl([],m);
assert.equal(cast.size,24);
assert.equal(endings.size,8);
console.log(total+' 条选择路径，'+cast.size+' 则人物后记，'+endings.size+' 个结局');
for(const [id,path] of endings)console.log(arcEndings[id][0],path.join(' '));