// ========================================================================
// Orvane 0.9.150 · Telefon: Bütçe, Anasayfa ve Yatırım grafikleri için özete eklenen okunur alanlar.
// Yalnız bulutOzet'e eklenir (Çağlar'ın telefonu). Eş özeti (OAI.esOzet) kendi nesnesini kurar; bu alanlar oraya girmez.
// Telefon hesap yapmaz: tahmin OA.ayTahmin'den, günlük gider GG.veri'den, yılbaşı getirisi YT.satirlar'dan gelir.
//   tahmin     {ay, gun, kalanGun, az, neden, altNeden, gelir, gelirKay, gider, sabit, hiz, bilinen, tahmin, yeter, durum}
//   butceGun   {bu:{ay,g:[gün gün gider],bir:[birikimli]}, gec:{…}}
//   giderHedef sayı | null
//   kurGec     [[tarih, usd, eur, gramAltin]] (en çok 366 gün)
//   yilbasi    {yil, tutar, satir:[{id, ad, deger, yuzde}]}  (hisseler yok: telefonda Hisse bölümünde)
//   projGun    {kod: [[tarih, dk]]} (projede kayıt olan son 40 gün)
// Kayıtlı veri değişmez.
// ========================================================================
var T150=window.T150={};
(function(){
var sayi=function(x){var v=+x;return isFinite(v)?Math.round(v*100)/100:null};
T150.tahmin=function(){if(!OA.ayTahmin)return null;var t=OA.ayTahmin(),r={};
 ['ay','gun','ayGun','kalanGun','az','neden','altNeden','gelir','gelirKay','gider','sabit','hiz','bilinen','tahmin','yeter','durum'].forEach(function(k){r[k]=t[k]===undefined?null:t[k]});return r};
T150.butceGun=function(){if(!window.GG||!GG.veri)return null;var bir=function(ay){var v=GG.veri(ay);return{ay:ay,g:(v.gunluk||[]).map(sayi),bir:(v.bir||[]).map(sayi)}},bu=GG.buAy();
 return{bu:bir(bu),gec:bir(GG.ayKay(bu,-1))}};
T150.kurGec=function(){var k=(S.orvA&&S.orvA.kur)||{};return Object.keys(k).sort().slice(-366).map(function(d){var e=k[d]||{};return[d,sayi(e.usd)||null,sayi(e.eur)||null,sayi(e.au)||null]})};
T150.yilbasi=function(){if(!window.YT||!YT.veri||!YT.satirlar)return null;
 return{yil:YT.veri.yil||new Date().getFullYear(),tutar:YT.tutar,satir:YT.satirlar().filter(function(r){return !r.hisse}).map(function(r){return{id:r.id,ad:r.ad,deger:r.h?sayi(r.h.deger):null,yuzde:r.h?sayi(r.h.yuzde):null}})}};
T150.projGun=function(kodlar){var istek={},r={};(kodlar||[]).forEach(function(k){istek[k]=1});
 Object.keys(E).forEach(function(g){var top={};(E[g]||[]).forEach(function(x){var k=x.k=='Diğer'&&DG.indexOf(x.i)>=0?x.i:x.k;if(istek[k])top[k]=(top[k]||0)+x.d});Object.keys(top).forEach(function(k){if(top[k])(r[k]=r[k]||[]).push([g,top[k]])})});
 Object.keys(r).forEach(function(k){r[k]=r[k].sort(function(a,b){return pk(a[0])-pk(b[0])}).slice(-40)});return r};
// Yılbaşı fiyatları Yatırım sayfası açılmadan da gelsin (ana süreç dosyada saklar); saatte en çok bir kez.
var sonCek=0;
T150.cek=function(){if(!window.YT||YT.veri||(typeof INFO!='undefined'&&INFO.smoke)||!window.API||!API.piyasa||!API.piyasa.yilbasi||Date.now()-sonCek<36e5)return;sonCek=Date.now();
 API.piyasa.yilbasi(false).then(function(r){if(r&&r.ok&&!YT.veri)YT.veri=r.v},function(){})};
var _oz=bulutOzet;bulutOzet=function(){var oz=_oz();
 var ekle=function(ad,fn){try{oz[ad]=fn()}catch(e){if(window.console)console.warn('[telefon] özet alanı '+ad,e)}};
 T150.cek();
 ekle('tahmin',T150.tahmin);ekle('butceGun',T150.butceGun);ekle('giderHedef',function(){return window.GG&&GG.hedef()||null});
 ekle('kurGec',T150.kurGec);ekle('yilbasi',T150.yilbasi);ekle('projGun',function(){return T150.projGun(Object.keys(oz.projAd||{}))});
 return oz};
})();
