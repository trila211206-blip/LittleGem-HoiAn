import fs from 'node:fs'
import {load} from 'cheerio'
import images from './images.json' with {type:'json'}
import config from './config.json' with {type:'json'}
const copy={
home:['Stay by the river at Little Gem Hoi An Boutique Hotel & Spa, near Hoi An Ancient Town. Explore our rooftop pool, Vietnamese restaurant and spa.','Nghỉ bên sông tại Little Gem Hội An, cách phố cổ khoảng 5–10 phút đi ô tô. Khám phá hồ bơi sân thượng, ẩm thực Việt và spa.'],
'about-us':['Discover the riverside setting, Vietnamese design and greener hospitality behind Little Gem Hoi An Boutique Hotel & Spa.','Tìm hiểu câu chuyện Little Gem Hội An, nét kiến trúc Việt và cách khách sạn hướng tới kỳ nghỉ xanh bên sông.'],
compendium:['Find practical information for your stay at Little Gem Hoi An, from guest services to dining and hotel facilities.','Tra cứu thông tin lưu trú, dịch vụ dành cho khách, ẩm thực và tiện ích tại Little Gem Hội An.'],
contact:['Contact Little Gem Hoi An near Hoi Muong Bridge for directions, room availability and airport transfer enquiries.','Liên hệ Little Gem Hội An gần cầu Hói Muống để hỏi phòng, đường đi và dịch vụ đưa đón sân bay Đà Nẵng.'],
destination:['Plan your visit to Hoi An Ancient Town, An Bang Beach and Tra Que Vegetable Village from Little Gem Hoi An.','Lên lịch tham quan phố cổ Hội An, biển An Bàng và làng rau Trà Quế từ khách sạn Little Gem Hội An.'],
dining:['Explore Vietnamese cuisine at Herb Restaurant and enjoy drinks at Telescope Bar or Pergola Bar at Little Gem Hoi An.','Thưởng thức ẩm thực Việt tại nhà hàng Herb và khám phá đồ uống tại Telescope Bar và Pergola Bar của Little Gem Hội An.'],
gallery:['See photos of rooms, the rooftop pool and dining spaces at Little Gem Hoi An Boutique Hotel & Spa.','Xem hình ảnh phòng nghỉ, hồ bơi sân thượng và không gian ẩm thực tại Little Gem Hội An.'],
offers:['Explore current offers at Little Gem Hoi An Boutique Hotel & Spa and check dates for your next stay.','Xem các ưu đãi hiện có tại Little Gem Hội An và kiểm tra ngày lưu trú phù hợp cho chuyến đi của bạn.'],
rooms:['Compare double, twin, family and connecting rooms at Little Gem Hoi An. Explore room layouts and views before booking.','So sánh phòng giường đôi, hai giường đơn, suite gia đình và phòng thông nhau tại Little Gem Hội An trước khi đặt.'],
wellness:['Explore spa treatments and wellness facilities at Little Gem Hoi An, a peaceful riverside hotel near the Ancient Town.','Khám phá dịch vụ spa và chăm sóc sức khỏe tại Little Gem Hội An trong không gian yên tĩnh bên sông gần phố cổ.'],
'connecting-room':['Explore 60 m² of connecting rooms in Hoi An with two bedrooms and two bathrooms for families or friends travelling together.','Phòng thông nhau 60 m² tại Little Gem Hội An có hai phòng ngủ và hai phòng tắm, phù hợp cho gia đình hoặc nhóm bạn.'],
'family-suites':['Explore the 38 m² Family Suite with a private city-view balcony at Little Gem Hoi An. Check child and extra bed policies before booking.','Khám phá Suite gia đình 38 m² có ban công riêng nhìn ra thành phố tại Little Gem Hội An. Xem chính sách trẻ em và giường phụ trước khi đặt.']
}
const base=JSON.parse(JSON.parse(fs.readFileSync('pages/home.json')).head.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'][0]
export const pages=fs.readdirSync('pages').map(f=>JSON.parse(fs.readFileSync('pages/'+f)))
const slug=p=>p.path.replace(/^\/(vi|ja)\//,'/')
export const visible=p=>p.lang!=='ja'||p.verified||['/destination/','/compendium/'].includes(slug(p))
export function prepare(p){
 const $=load(p.head,{},false),key=slug(p).split('/').filter(Boolean).pop()||'home'
 const vi=p.lang==='vi',url=config.origin+p.path,room=slug(p).startsWith('/rooms/')&&key!=='rooms'
 const premium=key.startsWith('premium'),size=key==='connecting-room'?60:key==='family-suites'?38:premium?35:30
 const name=p.title.split(/\s*\||｜/)[0]
 let desc=$('meta[name="description"]').attr('content')||p.title
 if(p.lang!=='ja'){
 desc=copy[key]?.[+vi]??(vi?'Khám phá '+name+' '+size+' m² tại Little Gem Hội An '+(premium?'với ban công riêng nhìn ra thành phố.':'với tầm nhìn ra kênh.'):'Explore the '+size+' m² '+name+' at Little Gem Hoi An '+(premium?'with a private balcony overlooking the city.':'with a peaceful canal view.'))
 if(key==='connecting-room'&&!vi)p.title='Connecting Rooms for Families | Little Gem Hoi An'
 if(key==='rooms'&&!vi)p.title='Rooms & Suites | Little Gem Hoi An Boutique Hotel'
 }
 let photo,first=true
 function walk(v){
 if(!v?.props)return
 const a=v.props
 if(v.tag==='img'&&images[a.src]){
 photo??=a.src
 a.srcSet=images[a.src];a.sizes='100vw';a.decoding='async'
 if(first){a.loading='eager';a.fetchPriority='high';first=false}else a.loading='lazy'
 }
 v.children?.forEach(walk)
 }
 p.tree.forEach(walk)
 const image=config.origin+(photo||'/img/banner/thegem-banner-1.jpg')
 $('title,meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[hreflang],link[rel="canonical"],script[type="application/ld+json"]').remove()
 const add=(tag,attrs)=>$.root().append($('<'+tag+'>').attr(attrs))
 $.root().append($('<title>').text(p.title))
 add('link',{rel:'canonical',href:url})
 if(visible(p))for(const q of pages.filter(q=>slug(q)===slug(p)&&visible(q))){
 for(const lang of q.lang==='en'?['en','x-default']:[q.lang])add('link',{rel:'alternate',hreflang:lang,href:config.origin+q.path})
 }
 for(const [property,content] of Object.entries({type:'website',url,title:p.title,description:desc,image,'image:alt':name,site_name:base.name,locale:({vi:'vi_VN',en:'en_US',ja:'ja_JP'})[p.lang]}))add('meta',{property:'og:'+property,content})
 for(const [name,content] of Object.entries({description:desc,'twitter:card':'summary_large_image','twitter:title':p.title,'twitter:description':desc,'twitter:image':image}))add('meta',{name,content})
 const hotel={'@id':base['@id']}
 const graph=[base,{'@type':'WebSite','@id':config.origin+'/#website',url:config.origin+'/',name:base.name,publisher:hotel},{'@type':'WebPage','@id':url+'#webpage',url,name:p.title,description:desc,inLanguage:p.lang,isPartOf:{'@id':config.origin+'/#website'},about:room?{'@id':url+'#room'}:hotel}]
 if(room)graph.push({'@type':'HotelRoom','@id':url+'#room',name,url,image,description:desc,containedInPlace:hotel,floorSize:{'@type':'QuantitativeValue',value:size,unitCode:'MTK'}})
 return $.html()+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>'
}
