import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chat,route,rooms} from './data.js'
test('WhatsApp',()=>{
 assert.equal(chat('',0,''),null)
 assert.throws(()=>chat('abc',0,''))
 const u=new URL(chat('+84 900 000 000',1,'A & B'))
 assert.equal(u.pathname,'/84900000000')
 assert.equal(u.searchParams.get('text'),'Xin chào, tôi muốn hỏi về A & B')
})
test('unique paths',()=>assert.equal(new Set([0,1,2].flatMap(i=>['','rooms',...rooms.map(r=>'rooms/'+r[0])].map(s=>route(i,s)))).size,24))
import {booking,tomorrow} from './App.js'
test('Booking and child ages',()=>{
 const url=new URL(booking('vi','2027-01-01','2027-01-03',2,['0','10']))
 const p=new URLSearchParams(url.hash.split('?')[1])
 assert.equal(url.hostname,'www.swiftbook.io')
 assert.equal(p.get('cage0'),'0,10')
 assert.equal(p.get('adult0'),'2')
 assert.equal(p.get('lang'),'VI')
 assert.equal(p.get('child0'),'2')
 assert.throws(()=>booking('vi','2027-01-01','2027-01-01',1,[]))
 assert.throws(()=>booking('vi','2027-01-01','2027-01-03',1,['11']))
 assert.equal(tomorrow('2028-02-28'),'2028-02-29')
})
