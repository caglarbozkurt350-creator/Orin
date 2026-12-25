// Orvane 0.9.127 · Telefon köprüsü: masaüstünün window.api'si (preload.js) yerine geçer. Sayfadaki İLK betik.
// Veri: yanındaki durum.js → window.__ORV_VERI = {st, ek, eposta, foto, ts}. st = durum.json, ek = masaüstünün son "salt okunur kanal" sonuçları.
// Dosya, kanal ve ağ işleri telefonda yapılmaz: bilinmeyen/yazan her çağrı {ok:false} döner ve kullanıcıya söylenir. Kayıtlar (S, E, ...) son.js + orv-tel-yaz.js ile yazılır. Yeni bir masaüstü kanalı eklense de burada kırılmaz.
(function(){
var V=window.__ORV_VERI||{},SALT='Bu işlem telefonda yapılamaz. Bilgisayardan yap.';
function kopya(x){return x==null?x:JSON.parse(JSON.stringify(x))}
function rn(m){try{window.ReactNativeWebView.postMessage(JSON.stringify(m))}catch(e){}}
var T=window.ORV_TEL={v:V,salt:SALT,rn:rn,hata:[],son:0,uyar:function(m){var n=Date.now();if(n-T.son<1200)return;T.son=n;try{toast(m||SALT)}catch(e){}}};
window.addEventListener('error',function(e){T.hata.push(String(e.message)+' '+String(e.filename||'').split('/').pop()+':'+e.lineno);rn({t:'hata',m:T.hata[T.hata.length-1].slice(0,300)})});
window.addEventListener('unhandledrejection',function(e){T.hata.push('söz: '+(e.reason&&e.reason.message||e.reason))});
function ek(ch){var E=T.v.ek||{},k=Object.keys(E).filter(function(x){return x.toLowerCase()==ch.toLowerCase()})[0];return k?kopya(E[k]):null}
function oku(ch){return function(){var r=ek(ch);return Promise.resolve(r||{ok:false,err:'Bu bilgi bilgisayardan henüz gelmedi',v:null})}}
function red(){T.uyar();return Promise.resolve({ok:false,iptal:true,canceled:true,err:SALT})}
function bos(){return Promise.resolve({ok:true,v:null})}
// ad alanı: tanımlı işlev varsa o; "on/olay/ilerleme/kilitlendi" dinleyicileri sessiz; kalan her şey reddedilir
function alan(o){return new Proxy(o||{},{get:function(t,k){if(typeof k!='string'||k=='then'||k=='toJSON')return undefined;if(k in t)return t[k];if(/^(on|olay|ilerleme|kilitlendi)$/.test(k))return function(){};return red}})}
var RESIM='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#33343a"/><text x="160" y="106" fill="#c9c9cf" font-family="sans-serif" font-size="15" text-anchor="middle">Dosya bilgisayarda</text></svg>');
var P=['tcmb','gecmis','altin','alimGucu','yilbasi','hisseler','otomatik'],piyasa={};P.forEach(function(k){piyasa[k]=oku('piyasa:'+k)});
var B={
 info:function(){return {version:T.v.surum||'telefon',userData:'',smoke:false,belgeler:'',telefon:true}},
 load:function(){var s=kopya(T.v.st||{});s.S=s.S||{};s.S.orvAcilis=false;s.S.orvAcilisSes=false;return s}, // açılış ekranı ve sesi uygulamanın kendisinde
loadUyari:function(){return ''},
 save:function(){return Promise.resolve({ok:true})},saveSync:function(){return {ok:true}}, // son.js save()'i devralır ve değişikliği olay olarak gönderir; buraya düşen saklanmaz
 surumNotlar:oku('surum:notlar'),
 images:function(){var r=ek('images:list')||{ok:false,items:[]};(r.items||[]).forEach(function(x){x.url=RESIM});return Promise.resolve(r)},
 notes:alan({list:function(){var r=ek('notes:list');return Promise.resolve(r||{ok:false})}}),
 belge:alan({liste:oku('belge:liste'),icerik:function(o){var r=ek('belge:icerik'),k=o&&o.klasor;return Promise.resolve(r&&r.v&&r.v[k]||{ok:true,klasor:k,yol:'',dosyalar:[]})},yol:function(){return ''}}),
 foto:alan({oku:function(ad){var f=T.v.foto||{},k=String(ad||'').split('-')[0];return Promise.resolve(f[k]&&f[k].v||null)}}),
 data:alan({info:function(){return Promise.resolve(ek('data:info')||{dir:'',file:'Bilgisayarda',custom:true})},dismiss:bos}),
 exp:alan({}),update:alan({}),surum:alan({liste:oku('surum:liste')}),
 openPath:function(){T.uyar('Klasörler ve dosyalar bilgisayarda açılır');return Promise.resolve('')},pickFolder:function(){T.uyar();return Promise.resolve(null)},
 external:function(u){if(/^https?:/.test(u))rn({t:'ac',url:u});return Promise.resolve(true)},
 win:function(){},pencere:alan({bas:function(){},bit:function(){}}),
 iceaktar:alan({liste:function(){return Promise.resolve([])}}),dokum:alan({}),bordro:alan({oku:function(){return Promise.resolve(null)}}),
 gelistirme:alan({oneriler:oku('gelistirme:oneriler'),kuyruk:oku('gelistirme:kuyruk')}),piyasa:alan(piyasa),
 bulut:alan({status:function(){return Promise.resolve({ok:true,v:{ayarli:true,varsayilan:true,url:'',anahtar:'',eposta:T.v.eposta||null}})},pull:function(){return Promise.resolve({ok:true,v:[]})},ailePull:function(){return Promise.resolve({ok:true,v:[]})},push:bos,aileYayin:bos})
 // kasa, ses, arkaPlan bilerek yok: kasa telefonun kendi ekranında (son.js), sesli komut ve tepsi/widget yalnız Windows'ta
};
window.api=new Proxy(B,{get:function(t,k){if(k in t)return t[k];return undefined}});
})();
