import React from 'react'
import {chat} from './data.js'
const {createElement:h,useState:state,useEffect:effect,useRef:ref}=React
const wrap=(i,n)=>(i%n+n)%n
export const tomorrow=d=>new Date(Date.parse(d+'T00:00:00Z')+86400000).toISOString().slice(0,10)
export function booking(lang,start,end,adults,ages){
 if(!start||end<=start||adults<1||adults>20||ages.length>2||ages.some(x=>!/^([0-9]|10)$/.test(x)))throw Error('Invalid reservation')
 const params=new URLSearchParams({propertyId:'903NTgtFo5o6JxasXQa0nm2C7XItBAebm2Q38OKY3TBUSPIHfzj5MDk=',JDRN:'Y',checkIn:start,checkOut:end,noofrooms:1,adult0:adults,child0:ages.length,lang:lang.toUpperCase()})
 if(ages.length)params.set('cage0',ages.join(','))
 return 'https://www.swiftbook.io/inst/#/home?'+params
}
function track(event){
 try{(window.dataLayer??=[]).push({event,page_path:location.pathname,language:document.documentElement.lang})}catch{}
}
function Modal({close,children,css,label}){
 const box=ref(null)
 effect(()=>{const el=box.current;el.showModal();document.body.classList.add('modal-open');return()=>{el.close();document.body.classList.remove('modal-open')}},[])
 return h('dialog',{ref:box,id:css==='reservation-panel'?'reservation-panel':css==='site-menu'?'site-menu':undefined,className:css+' is-visible','aria-label':label,onCancel:close,onClick:e=>{if(e.target===box.current&&e.clientX<box.current.getBoundingClientRect().left)close()}},children)
}
function Reservation({node,draw,lang,t,close}){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date())
 const [start,setStart]=state(today),[end,setEnd]=state(tomorrow(today)),[adults,setAdults]=state(1),[ages,setAges]=state([])
 const change=(k,n)=>k==='adults'?setAdults(Math.min(20,Math.max(1,n))):setAges(Array.from({length:Math.max(0,Math.min(2,n))},(_,i)=>ages[i]??''))
 function field(v,p,c){
 if(c('reservation-close'))p.onClick=close
 if(v.tag==='form')p.onSubmit=e=>{e.preventDefault();track('swiftbook_click');window.open(booking(lang,start,end,adults,ages),'_blank','noopener,noreferrer')}
 if(c('reservation-date')){
 const first=v.children.some(x=>x.props?.name==='arrival'),date=first?start:end
 return h('label',p,v.children[0],h('span',{className:'reservation-day'},date.slice(-2)),h('span',{className:'reservation-month'},new Intl.DateTimeFormat(lang,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date))),h('input',{className:'date-input',type:'date',required:true,value:date,min:first?today:tomorrow(start),onClick:e=>{try{e.target.showPicker()}catch{}},onChange:e=>{const d=e.target.value;if(!d)return;if(first){setStart(d);if(end<=d)setEnd(tomorrow(d))}else setEnd(d)}}))
 }
 const k=p['data-count']
 if(k){const n=(k==='adults'?adults:ages.length)+Number(p['data-change']);p.disabled=k==='adults'?n<1||n>20:n<0||n>2;p.onClick=()=>change(k,n)}
 if(v.tag==='input'&&p.type==='number'){delete p.defaultValue;p.value=p.name==='adults'?adults:ages.length;p.onChange=e=>change(p.name,Math.trunc(+e.target.value))}
 if(c('reservation-submit'))return h(React.Fragment,{key:p.key},ages.map((age,i)=>h('label',{className:'age',key:i},t('Child age','Tuổi của trẻ','子供の年齢')+' '+(i+1),h('select',{required:true,value:age,onChange:e=>setAges(ages.map((x,j)=>j===i?e.target.value:x))},h('option',{value:''},'—'),...Array.from({length:11},(_,j)=>h('option',{key:j,value:j},j))))),h('button',p,...v.children.map((x,i)=>draw(x,i))))
 }
 return h(Modal,{close,css:'reservation-panel',label:t('Reservation','Đặt phòng','ご予約')},node.children.map((x,i)=>draw(x,i,field)))
}
function Film({node,t,draw}){
 const [ready,set]=state(false),[playing,play]=state(true),[sound,audio]=state(false),frame=ref(null)
 const send=(method,value)=>frame.current?.contentWindow.postMessage({method,value},'https://player.vimeo.com')
 effect(()=>{const listen=e=>{if(e.origin!=='https://player.vimeo.com'||e.source!==frame.current?.contentWindow)return
 try{let d=typeof e.data==='string'?JSON.parse(e.data):e.data;if(d.event==='ready')send('addEventListener','timeupdate');if(d.event==='timeupdate'||d.method==='getCurrentTime'&&d.value>0)set(true)}catch{}}
 window.addEventListener('message',listen);const timer=setInterval(()=>send('getCurrentTime'),1200);setTimeout(()=>clearInterval(timer),20000);return()=>{clearInterval(timer);window.removeEventListener('message',listen)}},[])
 return h('section',{...node.props,className:'hero hero-video'+(ready?' is-video-ready is-video-playing':'')},node.children.map((x,i)=>draw(x,i,(v,p,c)=>{
 if(c('hero-video-controls'))p.hidden=false
 if(v.tag==='iframe'){p.ref=frame;p.onLoad=()=>send('addEventListener','timeupdate')}
 if('data-video-play'in p){p.onClick=()=>{send(playing?'pause':'play');play(!playing)};if(playing)p.className+=' is-playing';p['aria-label']=playing?t('Pause','Tạm dừng','一時停止'):t('Play','Phát','再生')}
 if('data-video-sound'in p){p.onClick=()=>{send('setMuted',sound);send('setVolume',sound?0:1);audio(!sound)};if(sound)p.className+=' is-audible';p['aria-pressed']=sound}
 })))
}
function swipe(step){
 let x=0
 return {onTouchStart:e=>{x=e.touches[0].clientX},onTouchEnd:e=>{let d=x-e.changedTouches[0].clientX;if(Math.abs(d)>55)step(Math.sign(d))}}
}
export function App({page}){
 const {lang,tree,rooms,photos}=page
 const t=(en,vi,ja)=>({en,vi,ja})[lang]
 const [dialog,show]=state(''),[contact,toggle]=state(false),[room,setRoom]=state(0),[dine,setDine]=state(0),[filter,select]=state('All'),[query,search]=state(''),[photo,setPhoto]=state(0),[venue,setVenue]=state(0)
 const close=()=>show(''),step=n=>setPhoto(x=>wrap(x+n,photos.length))
 const moveRoom=n=>setRoom(x=>wrap(x+n,rooms.length)),moveDine=n=>setDine(x=>wrap(x+n,4))
 effect(()=>{if(!rooms.length||dialog||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const id=setInterval(()=>{if(!document.hidden&&!document.querySelector('.home-room-carousel:hover,.home-room-carousel:focus-within'))moveRoom(1)},8500)
 return()=>clearInterval(id)},[room,dialog])
 effect(()=>{const key=e=>{if(dialog==='photo'&&['ArrowRight','ArrowLeft'].includes(e.key))step(e.key==='ArrowRight'?1:-1)}
 document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[dialog])
 function draw(v,key,custom){
 if(typeof v==='string')return v
 const p={...v.props,key},c=name=>v.props.className?.split(' ').includes(name),tag=v.tag
 const special=custom?.(v,p,c)
 if(special!==undefined)return special
 const children=()=>v.children.map((x,i)=>draw(x,i,custom))
 if(c('reservation-panel'))return dialog==='booking'?h(Reservation,{node:v,draw,lang,t,close,key}):null
 if(c('site-menu'))return dialog==='menu'?h(Modal,{close,css:p.className,key,label:'Menu'},children()):null
 if(c('hero-video'))return h(Film,{key,node:v,t,draw})
 if(c('menu-toggle')){p.onClick=()=>show('menu');p['aria-expanded']=dialog==='menu'}
 if(c('menu-close'))p.onClick=close
 if(c('reservation')||c('room-detail-book')||p['aria-controls']==='reservation-panel')p.onClick=e=>{e.preventDefault();track('open_booking');show('booking')}
 if(c('footer-back-top'))p.onClick=()=>window.scrollTo({top:0,behavior:'smooth'})
 if(c('float-contact-toggle')){p.onClick=()=>toggle(!contact);p['aria-expanded']=contact}
 if(p.id==='float-contact-links')p.hidden=!contact
 if(c('subscribe-form'))return h('a',{key,href:'mailto:info@littlegem.com.vn?subject='+encodeURIComponent(t('Newsletter subscription request','Yêu cầu đăng ký nhận tin','ニュースレター登録希望'))},t('Request subscription by email','Gửi email yêu cầu đăng ký','メールで登録を依頼'))
 if(c('home-room-slide')||c('dining-panorama-slide')){
 const active=v.index===(c('home-room-slide')?room:dine)
 p.hidden=!active;p['aria-hidden']=!active;p.className=p.className.replace(' is-active','')+(active?' is-active':'')
 }
 if(c('home-room-carousel-window'))Object.assign(p,swipe(moveRoom))
 if(c('dining-panorama'))Object.assign(p,swipe(moveDine))
 if(c('home-room-arrow'))p.onClick=()=>moveRoom(c('home-room-arrow-next')?1:-1)
 if(c('home-room-dots'))return h(tag,p,rooms.map((r,i)=>h('button',{key:i,'aria-label':r,'aria-pressed':room===i,className:i===room?'is-active':'',onClick:()=>setRoom(i)})))
 if(p['data-dining-step'])p.onClick=()=>moveDine(+p['data-dining-step'])
 if('data-dining-index'in p){p['aria-pressed']=dine===+p['data-dining-index'];p.onClick=()=>setDine(+p['data-dining-index'])}
 if(p['data-gallery-filter']){p.onClick=()=>select(p['data-gallery-filter']);p['aria-pressed']=p['data-gallery-filter']===filter}
 if(c('gallery-item')){p.hidden=filter!=='All'&&p['data-category']!==filter;p.onClick=()=>{setPhoto(v.index);show('photo')}}
 if(c('room-gallery-open'))p.onClick=()=>show('photo')
 if(p['data-room-step'])p.onClick=()=>step(+p['data-room-step'])
 if(c('room-page-count'))return h(tag,p,(photo+1)+' / '+photos.length)
 if(c('room-page-track')||c('venue-slider-track')){
 const isRoom=c('room-page-track'),items=v.children.filter(x=>x.tag),pos=isRoom?photo:venue
 return h(tag,{...p,...swipe(isRoom?step:n=>setVenue(x=>wrap(x+n,items.length))),className:p.className+' single-track'},draw(items[pos%items.length],0))
 }
 if(p['data-venue-step'])p.onClick=()=>setVenue(x=>wrap(x+Number(p['data-venue-step']),5))
 if(c('venue-slider-count'))return h(tag,p,(venue+1)+' / 5')
 if(c('destination-carousel-arrow')||p['data-other-step'])p.onClick=()=>{
 const el=document.querySelector(c('destination-carousel-arrow')?'.experience-editorial-grid':'.other-rooms-grid')
 const n=Number(p['data-other-step'])||(c('destination-carousel-next')?1:-1)
 if(el)el.scrollBy({left:n*(el.firstElementChild.offsetWidth+20),behavior:'smooth'})
 }
 if(c('directory-search'))p.hidden=false
 if(p.id==='directory-search')p.onChange=e=>search(e.target.value.trim().toLowerCase())
 if(tag==='details'&&query){p.hidden=!v.search.includes(query);p.open=!p.hidden}
 if(c('gem-map-fallback'))p.hidden=true
 if(p.id==='gem-location-map')return h('iframe',{key,title:p['aria-label'],loading:'lazy',src:'https://maps.google.com/maps?q=Little+Gem+Hoi+An+Boutique+Hotel+Spa&output=embed',style:{border:0,width:'100%',height:'100%',minHeight:320}})
 return h(tag,p,...children())
 }
 const link=chat(page.number,['en','vi','ja'].indexOf(lang),page.title.split(/\s*\||｜/)[0])
 return h(React.Fragment,null,...tree.map((x,i)=>draw(x,i)),link&&!dialog?h('a',{className:'lg-whatsapp',onClick:()=>track('whatsapp_click'),href:link,target:'_blank',rel:'noopener noreferrer'},'WhatsApp'):null,
 dialog==='photo'&&photos[photo]?h(Modal,{css:'lg-zoom',close,label:photos[photo].alt||'Gallery'},h('img',{...photos[photo],...swipe(step)}),h('button',{onClick:close,'aria-label':t('Close','Đóng','閉じる')},'×'),h('button',{onClick:()=>step(-1),'aria-label':t('Previous','Trước','前')},'‹'),h('span',null,(photo+1)+' / '+photos.length),h('button',{onClick:()=>step(1),'aria-label':t('Next','Sau','次')},'›')):null)
}
