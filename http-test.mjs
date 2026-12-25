import http from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>resolve(f.parentPath,f.name).slice(resolve('dist').length).replaceAll('\\','/'))
const server=http.createServer((req,res)=>{let p=decodeURI(req.url);if(!files.includes(p)){res.writeHead(404);return res.end()}res.end(readFileSync('dist'+p))})
server.listen(0,'127.0.0.1',async()=>{
 try{
 for(const f of files){
 const res=await fetch('http://127.0.0.1:'+server.address().port+encodeURI(f))
 assert.equal(res.status,200,f)
 const bytes=Buffer.from(await res.arrayBuffer());assert(bytes.length>0,f)
 if(f.endsWith('.html')){
 const s=bytes.toString()
 assert(s.includes('id="app"')&&s.includes('rel="canonical"')&&s.includes('name="description"'),f)
 assert(!s.includes('subscribe.php')&&!s.includes('src="/js/'),f)
 }
 }
 console.log(files.length,'static files OK')
 }finally{server.close()}
})
const bundle=readFileSync('dist/app.js','utf8')
const start=bundle.lastIndexOf('libs["react-dom-client"].hydrateRoot')
assert(start>0)
vm.runInNewContext(bundle.slice(0,start)+'if(typeof App!=="function"||typeof libs["react-dom-client"].hydrateRoot!=="function")throw Error("Bundle");})()',{setTimeout,clearTimeout,console})
