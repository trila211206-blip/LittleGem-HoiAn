export const rooms = [
 ['deluxe-double',30,'Deluxe Double','Deluxe giường đôi','デラックス ダブル'],
 ['deluxe-twin',30,'Deluxe Twin','Deluxe hai giường đơn','デラックス ツイン'],
 ['premium-deluxe-double',35,'Premium Deluxe Double','Premium Deluxe giường đôi','プレミアデラックス ダブル'],
 ['premium-deluxe-twin',35,'Premium Deluxe Twin','Premium Deluxe hai giường đơn','プレミアデラックス ツイン'],
 ['family-suite',38,'Family Suite','Suite gia đình','ファミリースイート'],
 ['connecting-room',60,'Connecting Room','Phòng thông nhau','コネクティングルーム']
]
export const langs=['en','vi','ja']
export function route(i,slug=''){return (i?'/'+langs[i]+'/':'/')+(slug?slug+'/':'')}
export function chat(number,i,title){
 if(!number)return null
 const n=number.replace(/[ +()-]/g,'')
 if(!/^[1-9][0-9]{7,14}$/.test(n))throw Error('Invalid WhatsApp number')
 return 'https://wa.me/'+n+'?text='+encodeURIComponent(['Hello, I would like to ask about ','Xin chào, tôi muốn hỏi về ','お問い合わせ：'][i]+title)
}
