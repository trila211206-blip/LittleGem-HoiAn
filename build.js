import fs from 'node:fs'
import React from 'react'
import {renderToString} from 'react-dom/server'
import {App} from './App.js'
import config from './config.json' with {type:'json'}
const read=p=>fs.readFileSync(p,'utf8')
const put=(p,s)=>fs.writeFileSync('dist/'+p,s)
fs.cpSync('public','dist',{recursive:true})
fs.copyFileSync('mobile.css','dist/mobile.css')
put('app.css',read('app.css')+'\n'+read('motion.css'))
let bundle='(()=>{const libs={},require=k=>libs[k];\n'
for(const name of ['react','scheduler','react-dom','react-dom-client']){
 const file='node_modules/'+name.replace('-client','')+'/cjs/'+name+'.production.js'
 bundle+='((exports)=>{\n'+read(file)+'\n})(libs["'+name+'"]={});\n'
}
bundle+='const React=libs.react;\n'+[read('data.js'),read('App.js'),read('motion.js')].map(s=>s.replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
bundle+='\nlibs["react-dom-client"].hydrateRoot(document.getElementById("app"),h(App,{page:JSON.parse(document.getElementById("page").textContent)}))})();'
put('app.js',bundle)
const avi=read('avi.html').trim()
const dialogs=JSON.parse(read('dialogs.json'))
const urls=[]
import {pages,prepare,visible} from './seo.js'
for(const page of pages){
 page.head=prepare(page)
 const {path,lang,body,head}=page
 const pending=!visible(page)
 delete page.head
 page.number=config.whatsapp
 const key=path.replace(/^\/ja\//,'/')
 const extra=lang==='ja'?(dialogs[key]||'').replace('href="/offers/"','href="/ja/offers/"'):(dialogs[key]||'')
 if(process.env.LITTLEGEM_MAPS_BROWSER_KEY&&extra.includes('offers-popup'))page.mapsKey=process.env.LITTLEGEM_MAPS_BROWSER_KEY
 const player=(key==='/'||key==='/vi/')?'<script defer src="https://player.vimeo.com/api/player.js"></script>':''
 const html=renderToString(React.createElement(App,{page}))
 fs.mkdirSync('dist'+path,{recursive:true})
 const meta=pending?'<meta name="robots" content="noindex,follow">':''
 put(path.slice(1)+'index.html','<!doctype html><html lang="'+lang+'"><head>'+head+meta+'<link rel="stylesheet" href="/app.css">'+player+'<script defer src="/app.js"></script></head><body class="'+body+'"><div id="app">'+html+'</div>'+extra+'<script id="page" type="application/json">'+JSON.stringify(page).replaceAll('<','\\u003c')+'</script>'+avi+'</body></html>')
 if(!pending)urls.push(config.origin+path)
}
put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+config.origin+'/sitemap.xml')
put('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')