// Orvane 0.9.84 · Telefon: Emeklilik, Sigorta, Belgeler ve profil fotoğrafı eşitlemesi.
// Kullanıcı kararı (2026-12-14): Emeklilik, Sigorta ve Belgeler için "telefona gitmez" kuralı kalktı; telefonda TAM görünür. Eşe gitmez (özet yalnız Çağlar'ın telefonuna).
//  - Özete aile.emk (S.emeklilik + hesap), aile.sig (S.sigortalar), aile.belge (klasör ve dosya ADLARI, boyut, tarih), aile.foto (256 px profil fotoğrafları + karma) eklenir.
//  - Belge DOSYA İÇERİKLERİ buluta gitmez; özet tablosuna Bordro klasörü ve Çöp Kutusu girmez (tam görünümde adlar kendi hesabına gider, 0.9.127). Telefon dosyayı açtırmak için belge_ac_iste yollar, bilgisayar kendisi açar.
//  - Profil fotoğrafı iki yönlü: telefondan foto_ese {kim, veri, h} / {kim, kaldir:1}. Aynı karma (h) zaten varsa kopya yapılmaz, yeniden yazılmaz.
// Mevcut kayıt değişmez; yalnız özet alanları ve iki yeni olay eklenir.
(function(){
var TEK=window.TEK={c:{foto:{},belge:null}};
var KISI=['cagla','kubra'],IZINLI=/\.(pdf|jpe?g|png|webp|gif|bmp|heic|txt|csv|xlsx?|docx?|pptx?|odt|ods|rtf)$/i; // telefondan yalnız belge/görsel açtırılır
// FNV-1a 32 bit: telefondaki mobil/src/lib/foto.ts › karma ile aynı
TEK.karma=function(s){s=String(s||'');var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)+'-'+s.length};
function iso(d){return d?d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2):null}
function bordro(ad){return /bordro/i.test(String(ad||''))}
function api(){return TEK.api?TEK.api():window.api}
// ---- Özet alanları ----
TEK.emk=function(){var v=window.EMK&&EMK.veri?EMK.veri():{};if(!v||!(v.dogum||v.basl||v.bilgi||(v.prim!==''&&v.prim!=null)||(v.kos&&v.kos.length)))return null;
 var h=EMK.hesap(v,new Date()),kos=(v.kos||[]).map(function(k){return {yas:k.yas===''?null:+k.yas,gun:k.gun===''?null:+k.gun}});
 return {dogum:v.dogum||'',basl:v.basl||'',prim:v.prim===''||v.prim==null?null:+v.prim,bilgi:v.bilgi||'',kos:kos,tahmin:h.tahmin,
  hes:h.kos.map(function(o){return {yas:o.yas,gun:o.gun,yasT:iso(o.yasT),kalanYas:o.kalanYas,kalanGun:o.kalanGun,yasYuz:o.yasYuz,gunYuz:o.gunYuz,gunT:iso(o.gunT),hak:iso(o.hak),tamam:!!o.tamam}})}};
TEK.sig=function(){var L=window.SIG&&SIG.liste?SIG.liste():[];return L.slice(0,200).map(function(p){var q=JSON.parse(JSON.stringify(p));q.kalan=SIG.kalan(p.bit);return q})};
TEK.belge=function(){var b=TEK.c.belge;return b&&Array.isArray(b.klasorler)?b:null};
TEK.fotoOzet=function(){var o={},k;KISI.forEach(function(k){var c=TEK.c.foto[k];if(!c||!c.v||!window.S||!S.foto||S.foto[k]!=c.ad)return;
 var m=S.fotoKarma&&S.fotoKarma[k];o[k]={h:m&&m.ad==c.ad?m.h:TEK.karma(c.v),v:c.v}});return o};
var _oz=bulutOzet;bulutOzet=function(){var oz=_oz();try{if(oz.aile){oz.aile.emk=TEK.emk();oz.aile.sig=TEK.sig();var b=TEK.belge();if(b)oz.aile.belge=b;oz.aile.foto=TEK.fotoOzet()}}catch(e){if(window.console)console.warn('[telefon-ek] özet',e)}return oz};
// ---- Önbellek: belge adları ve fotoğraflar eşzamansız okunur, özet eşzamanlı üretilir ----
TEK.tazele=function(){var A=api(),is=[];if(!A)return Promise.resolve();
 if(A.foto&&window.S)KISI.forEach(function(k){var ad=S.foto&&typeof S.foto=='object'?S.foto[k]:null,c=TEK.c.foto[k];if(!ad){delete TEK.c.foto[k];return}if(c&&c.ad==ad)return;
  is.push(A.foto.oku(ad).then(function(v){if(v)TEK.c.foto[k]={ad:ad,v:v}}).catch(function(){}))});
 if(A.belge&&A.belge.liste&&A.belge.icerik)is.push(A.belge.liste().then(function(r){if(!r||!r.ok)return;var kl=r.klasorler.filter(function(x){return !x.cop&&!bordro(x.ad)}).slice(0,40);
  return Promise.all(kl.map(function(x){return A.belge.icerik({klasor:x.ad}).then(function(c){return {ad:x.ad,say:x.say,d:c&&c.ok?c.dosyalar:[]}}).catch(function(){return {ad:x.ad,say:x.say,d:[]}})})).then(function(R){
   var d=[];R.forEach(function(x){x.d.slice(0,100).forEach(function(f){d.push({k:x.ad,ad:f.ad,boyut:f.boyut,ts:f.ts})})});
   TEK.c.belge={klasorler:R.map(function(x){return {ad:x.ad,say:x.say}}),dosyalar:d.slice(0,600)}})}).catch(function(){}));
 return Promise.all(is)};
var _bt=bulutTick;bulutTick=function(z){if(window.INFO&&INFO.smoke&&!z)return _bt(z);return TEK.tazele().then(function(){return _bt(z)},function(){return _bt(z)})};
// ---- Telefondan gelen olaylar ----
var acildi={};
TEK.fotoGel=function(v,id){if(!v||KISI.indexOf(v.kim)<0||!window.S)return;var k=v.kim;
 if(v.kaldir){if(S.foto&&S.foto[k]&&ORV.fotoKaldir){delete (S.fotoKarma||{})[k];delete TEK.c.foto[k];ORV.fotoKaldir(k)}return}
 var s=String(v.veri||'');if(!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s)||s.length>400000)return;
 var h=TEK.karma(s),c=TEK.c.foto[k],m=S.fotoKarma&&S.fotoKarma[k];
 // aynı fotoğraf zaten bu bilgisayarda: yeniden yazma, kopyalama yok
 if(S.foto&&S.foto[k]&&((m&&m.ad==S.foto[k]&&m.h==h)||(c&&c.ad==S.foto[k]&&TEK.karma(c.v)==h)))return;
 var A=api();if(!A||!A.foto)return;
 return A.foto.kaydet({kim:k,b64:s.slice(s.indexOf(',')+1)}).then(function(r){if(!r||!r.ok)return;
  if(ORV.fotoKaydet(k,r)){var km=Object.assign({},S.fotoKarma||{});km[k]={ad:r.ad,h:h};ORV.ayar('fotoKarma',km);TEK.c.foto[k]={ad:r.ad,v:r.veri};try{ORV.yenile()}catch(e){}}})};
TEK.belgeAc=function(v,e){if(!v||typeof v.klasor!='string'||typeof v.ad!='string')return false;
 if(bordro(v.klasor)||!IZINLI.test(v.ad)||/[\\\/]/.test(v.ad))return false;
 if(e&&e.ts&&Date.now()-e.ts>300000){try{toast('Telefondan gelen "'+v.ad+'" açma isteği 5 dakikadan eski, açılmadı')}catch(x){}return false}
 var anah=(e&&e.id)||v.klasor+'/'+v.ad;if(acildi[anah])return false;acildi[anah]=1;
 var A=api();if(!A||!A.belge||!A.belge.ac)return false;A.belge.ac({klasor:v.klasor,ad:v.ad});return true};
var _bu=bulutUygula;bulutUygula=function(e){if(e&&e.tur=='foto_ese'){TEK.fotoGel(e.veri||{},e.id);return}if(e&&e.tur=='belge_ac_iste'){TEK.belgeAc(e.veri||{},e);return}return _bu(e)};
})();
