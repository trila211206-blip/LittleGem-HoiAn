import fs from 'node:fs'
import assert from 'node:assert/strict'
import {load} from 'cheerio'
import {pages,visible} from './seo.js'
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8'),descriptions=new Set()
for(const p of pages){
 const file='dist'+p.path+'index.html'
 const $=load(fs.readFileSync(file,'utf8'))
 if(fs.existsSync('../StaticGem/'+file)){
 const old=load(fs.readFileSync('../StaticGem/'+file,'utf8'))
 // Additional slides add whitespace and original counters use zero padding.
 const bodyText=doc=>{
  const copy=doc('#app').clone()
  copy.find('.room-page-count,.venue-slider-count').each((_,el)=>{
   doc(el).text(doc(el).text().replace(/\b0(?=\d\b)/g,''))
  })
  return copy.text().replace(/\s+/g,' ').trim()
 }
 assert.equal(bodyText($),bodyText(old),p.path)
 }
 const url=$('link[rel=canonical]').attr('href')
 assert.equal(url,'https://littlegem.com.vn'+p.path)
 assert.equal(sitemap.includes('<loc>'+url+'</loc>'),!!visible(p))
 assert.equal($('meta[name=robots][content*=noindex]').length,visible(p)?0:1)
 assert.equal($('title').length,1)
 assert.equal($('meta[property="og:title"]').attr('content'),$('title').text())
 assert(fs.existsSync('dist'+new URL($('meta[property="og:image"]').attr('content')).pathname))
 const graph=JSON.parse($('script[type="application/ld+json"]').text())['@graph']
 assert.equal(graph.some(n=>n['@type']==='HotelRoom'),/\/rooms\/.+\//.test(p.path))
 for(const img of $('img[srcset]').toArray())for(const src of $(img).attr('srcset').split(','))assert(fs.existsSync('dist'+src.trim().split(' ')[0]))
 if(p.lang!=='ja')descriptions.add($('meta[name=description]').attr('content'))
}
assert.equal(descriptions.size,32)
console.log('SEO, images and body text OK',pages.length,pages.filter(visible).length)
