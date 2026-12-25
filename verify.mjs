import fs from 'node:fs'
import {load} from 'cheerio'
import assert from 'node:assert/strict'
const all=fs.readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('index.html'))
assert.equal(all.length,48)
const missing=new Set()
for(const file of all){
 const $=load(fs.readFileSync('dist/'+file,'utf8'))
 assert($('main').length&&$('title').text()&&$('a.reservation').length && JSON.parse($('#page').text()).tree.some(n=>n.props?.id==='reservation-panel'),file)
 for(const el of $('a[href],img[src],link[href],script[src],source[src]').toArray()){
 const v=$(el).attr('href')||$(el).attr('src')
 if(!v?.startsWith('/')||v.startsWith('//'))continue
 const path=v.split(/[?#]/)[0]
 if(!fs.existsSync('dist'+path+(path.endsWith('/')?'index.html':'')))missing.add(path)
 }
}
console.log(all.length,missing)
assert.equal(missing.size,0)

