import React from 'react'
import {chat} from './data.js'
const {createElement:h,useState:state,useEffect:effect,useRef:ref}=React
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
 effect(()=>{
  const el=box.current
  el.showModal()
  document.body.classList.add('modal-open')
  void el.offsetWidth
  el.classList.add('is-visible')
  return()=>{el.close();document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'))}
 },[])
 return h('dialog',{ref:box,id:'reservation-panel',className:css,'aria-label':label,onCancel:e=>{e.preventDefault();close()},onClick:e=>{if(e.target===box.current&&e.clientX<box.current.getBoundingClientRect().left)close()}},children)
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
import {useMotion} from './motion.js'
export function App({page}){
 const [ready,mount]=state(false)
 effect(()=>mount(true),[])
 useMotion(ready)
 const {lang,tree}=page
 const t=(en,vi,ja)=>({en,vi,ja})[lang]
 const [dialog,show]=state(''),[contact,toggle]=state(false),[query,search]=state('')
 const close=()=>{
  const panel=document.getElementById('reservation-panel')
  if(!panel?.classList.contains('is-visible'))return
  panel.classList.remove('is-visible')
  setTimeout(()=>show(''),matchMedia('(prefers-reduced-motion: reduce)').matches?0:650)
 }
 function draw(v,key,custom){
 if(typeof v==='string')return v
 const p={...v.props,key},c=name=>v.props.className?.split(' ').includes(name),tag=v.tag
 const special=custom?.(v,p,c)
 if(special!==undefined)return special
 const children=()=>v.children.map((x,i)=>draw(x,i,custom))
 if(c('reservation-panel'))return dialog==='booking'?h(Reservation,{node:v,draw,lang,t,close,key}):null
 if(c('site-menu')&&!ready)return null
 if(c('home-room-slide')){
  p.hidden=v.index!==0
  if(!p.hidden)p.className+=' is-active'
 }
 if(c('reservation')||c('room-detail-book')||p['aria-controls']==='reservation-panel')p.onClick=e=>{e.preventDefault();track('open_booking');window.dispatchEvent(new CustomEvent('lg-reserve',{detail:()=>show('booking')}))}
 if(c('float-contact-toggle')){p.onClick=()=>toggle(!contact);p['aria-expanded']=contact}
 if(p.id==='float-contact-links')p.hidden=!contact
 if(c('subscribe-form'))return h('a',{key,href:'mailto:info@littlegem.com.vn?subject='+encodeURIComponent(t('Newsletter subscription request','Yêu cầu đăng ký nhận tin','ニュースレター登録希望'))},t('Request subscription by email','Gửi email yêu cầu đăng ký','メールで登録を依頼'))
 if(c('directory-search'))p.hidden=false
 if(p.id==='directory-search')p.onChange=e=>search(e.target.value.trim().toLowerCase())
 if(tag==='details'&&query){p.hidden=!v.search.includes(query);p.open=!p.hidden}
 if(c('gem-map-fallback'))p.hidden=true
 if(p.id==='gem-location-map'&&page.mapsKey)return h(tag,{...p,'data-maps-key':page.mapsKey},...children())
 if(p.id==='gem-location-map')return h('iframe',{key,title:p['aria-label'],loading:'lazy',src:'https://maps.google.com/maps?q=Little+Gem+Hoi+An+Boutique+Hotel+Spa&output=embed',style:{border:0,width:'100%',height:'100%',minHeight:320}})
 return h(tag,p,...children())
 }
 const link=chat(page.number,['en','vi','ja'].indexOf(lang),page.title.split(/\s*\||｜/)[0])
 return h(React.Fragment,null,...tree.map((x,i)=>draw(x,i)),link&&!dialog?h('a',{className:'lg-whatsapp',onClick:()=>track('whatsapp_click'),href:link,target:'_blank',rel:'noopener noreferrer'},'WhatsApp'):null)
}
