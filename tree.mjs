import {readFileSync,writeFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const script=['stories.js','daytwo.js','followups.js','swallow.js','story-map.js'].map(read).join('\n');
const images=['paper.png','red.png','street.png','swallow.png',...['3-2','2-0','3-1','2-3','1-1','12-3','5-1','11-3','5-0','4-2'].map(n=>'ledger-'+n+'.jpg')];
const art={};
for(const name of images){
 const file='assets/'+name;
 art[file]='data:image/'+(name.endsWith('.png')?'png':'jpeg')+';base64,'+readFileSync(new URL(file,import.meta.url)).toString('base64');
}
const font=readFileSync(new URL('assets/brush.woff2',import.meta.url)).toString('base64');
const template=read('tree-template.html').replace('/*font*/','@font-face{font-family:Ink;src:url(data:font/woff2;base64,'+font+') format("woff2");font-display:swap}')+'<!-- '+read('assets/brush-license.txt')+' -->';
const init=`window.treeArt={};
for(const [path,uri] of Object.entries(${JSON.stringify(art)})){
  const split=uri.indexOf(',');
  const bytes=Uint8Array.from(atob(uri.slice(split+1)),c=>c.charCodeAt(0));
  treeArt[path]=URL.createObjectURL(new Blob([bytes],{type:uri.slice(5,uri.indexOf(';'))}));
}
`;
writeFileSync(new URL('../京报1926-原五日篇剧情树-副本.html',import.meta.url),template.replace('/*game*/',()=>init+script));