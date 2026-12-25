import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root=path.resolve('dist')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.xml':'application/xml','.pdf':'application/pdf','.json':'application/json'}
const server=http.createServer((req,res)=>{
 try{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 let f=path.resolve(root,'.'+name)
 if(!f.startsWith(root+path.sep)&&f!==root)throw Error()
 if(fs.statSync(f).isDirectory()){
 if(!name.endsWith('/')){res.writeHead(301,{Location:encodeURI(name+'/')});return res.end()}
 f=path.join(f,'index.html')
 }
 res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream')
 fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
 }catch{res.writeHead(404);res.end('Not found')}
})
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/vi/'
 console.log(url)
 if(process.argv.includes('--test')){
 try{const r=await fetch(url);console.log(r.status,(await r.text()).includes('<main'))}finally{server.close()}
 }else if(!process.argv.includes('--qa'))spawn('explorer.exe',[url],{detached:true,stdio:'ignore'}).unref()
})
