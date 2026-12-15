// 用内置 Node 工具生成不依赖本地服务器的试玩包。素材文件保持原样。
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
// 新版单独出包，保留原版剧情树。
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read = path=>readFileSync(path,'utf8');
const data = path=>readFileSync(path).toString('base64');
// 从开发页读取模块顺序。在线入口合并脚本和样式，兼容已运行的旧启动器。
const template=read('dev.html');
const cssText=[...template.matchAll(/<link rel="stylesheet" href="([\w.-]+)">/g)].map(m=>read(m[1])).join('\n');
const scripts=[...template.matchAll(/<script defer src="([\w.-]+)"><\/script>/g)]
  .map(m=>'<script>\n'+read(m[1])+'\n</script>').join('\n');
if(!cssText || !scripts)throw Error('请检查 dev.html 的样式与脚本引用');
const online=template
  .replace('<head>', '<head>\n  <!-- 由 node pack.mjs 从 dev.html 生成，改动请写入源码。 -->')
  .replace(/<link rel="stylesheet"[^>]+>\s*/g,'')
  .replace(/<script defer src="[^"]+"><\/script>\s*/g,'')
  .replace('<script id="local-support">',m=>'<style>\n'+cssText+'\n</style>\n  '+m)
  .replace('</body>',()=>scripts+'\n</body>');
writeFileSync('index.html',online);
const font=data('assets/brush.woff2'), red=data('assets/red.png');
writeFileSync('assets/local.css',`@font-face{font-family:LocalInk;src:url(data:font/woff2;base64,${font}) format("woff2");font-display:swap}
:root{--title:LocalInk,var(--font);--brush:url(data:image/png;base64,${red}) center/100% 245% no-repeat}`);
const res={};
for(const name of readdirSync('assets').filter(x=>/\.(png|jpg|woff2)$/.test(x)))res['assets/'+name]=data('assets/'+name);
for(const name of readdirSync('assets/music').filter(n=>n.endsWith('.mp3')))res['assets/music/'+name]=data('assets/music/'+name);
const init=`<script>
  window.offlineArt = {};
  function unpackArt(encoded){
    if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(encoded);
    const chars=atob(encoded), bytes=new Uint8Array(chars.length);
    for(let i=0;i<chars.length;i++)bytes[i]=chars.charCodeAt(i);
    return bytes;
  }
  for (const [path,encoded] of Object.entries(${JSON.stringify(res)})) {
    const bytes=unpackArt(encoded);
    offlineArt[path]=URL.createObjectURL(new Blob([bytes],{type:path.endsWith('.mp3')?'audio/mpeg':path.endsWith('.png')?'image/png':path.endsWith('.jpg')?'image/jpeg':'font/woff2'}));
  }
  const css=document.createElement('style');
  css.textContent=${JSON.stringify(cssText)}.replace(/assets\\/[\\w.-]+/g,path=>offlineArt[path]||path);
  document.head.append(css);
</script>`;
const license=['brush-license.txt','icons-license.txt'].map(f=>read('assets/'+f)).join('\n');
const html=template
  .replace(/<link rel="preload"[\s\S]+?<\/head>/,()=>init+'\n</head>')
  .replace('</body>',()=>scripts+'\n</body>\n<!-- '+license+' -->');
const filename='../京报1926-两吊钱-南街追访版.html';
writeFileSync(filename,html);
console.log(filename, (Buffer.byteLength(html)/1048576).toFixed(1)+' MiB');

