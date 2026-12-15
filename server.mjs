import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,extname} from 'node:path';
const root=fileURLToPath(new URL('.',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2'};
createServer(async(req,res)=>{
  try{
    let url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(url==='/')url='/index.html';
    if(!/^\/(?:assets\/(?:music\/)?)?[\w.-]+$/.test(url)||!types[extname(url)])throw Error();
    const file=join(root,url); if(await realpath(file)!==file)throw Error();
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]});res.end(data)
  }catch{res.writeHead(404);res.end()}
}).listen(1927,'127.0.0.1',()=>console.log('http://127.0.0.1:1927'));
