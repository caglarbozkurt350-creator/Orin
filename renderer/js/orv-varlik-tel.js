// ========================================================================
// Orvane 0.9.14 · Altın Hesabım ve FuzulEv → Çağlar'ın telefonu (salt okunur).
// Özete (bulutOzet) ve eşin özetine (OAI.esOzet, 0.9.24'ten beri) aile.altin ve aile.fuzulev blokları eklenir.
// Veri yalnız okunur: S.orvA.altin ve S.orvA.fuzulev değiştirilmez (fiyat önbelleği AH'nin kendi alanıdır).
// Veri tasarrufu: özet bulut.js'te yalnız değişince gönderilir; burada zaman damgası yok, tutarlar kuruşa yuvarlanır.
//  • aile.altin  = {fiyat:{t:{tur:[satis,alis,deg%,kapali?1:0]},kaynak,tarih,eski}, kalem:[{id,tur,ad,birim,miktar,tarih,alis,not,deger,kar,gunluk}],
//                   (0.9.15 kalem: gram, gramStd (1 = standart ağırlıkla), ayar, has)
//                   (0.9.17 grup:[{tur,ad,birim,n,ids,miktar,gram,gramStd,has,deger,gunluk,eksik,alis,ortAlis,kar,karP,fiyat}] · ag.tur:[{tur,n,alis,deger,nominal,reel,usd,eur}])
//                   top:{deger,bozdur,alis,karDeger,kar,karP,gunluk,gunlukP,gram,adet,eksik,gramTop,has,gramStd}, ag:{guncel,tufeSon,kurTarih,uyari,top,satir}|null}
//  • aile.fuzulev = {soz:{plan,tarih,kampanya,finTur,bedel,orgUcret,pesinat,taksitSay,teslimat,durum}, bugun, ozet:{…}, sonraki, geciken:[…], teslim, son,
//                   taksit:[[no,tur,vade,tutar,odenen,kalan,durum,gecikmeGun,odemeTarih,id]]}  (0.9.26: id telefondan düzenleme için)
// 0.9.26 · Ortak ve düzenlenebilir: iki eşin telefonu da olay yazar (altin_kaydet, fe_taksit, fe_odendi). Masaüstü olayı kayıt bazında (id) işler:
//   yalnız gelen alanlar değişir, öteki alanlar ve öteki kayıtlar korunur (aynı anda iki taraf yazarsa kayıt kaybolmaz). Silme telefondan yapılmaz.
//   fe_odendi Aile Bütçesine FE.butceYaz ile yazar (kayıt id 'fe'+taksit id) → aynı taksit kim girerse girsin bir kez yazılır.
// Telefondaki karşılığı: mobil/src/bilesen/Varlik.tsx (tipler lib/depo.ts → Altin, FuzulEv). Birini değiştirirken ötekini de güncelle.
// ========================================================================
var OVT=window.OVT||{};
(function(){
var r2=function(n){return n==null||!isFinite(+n)?null:Math.round(+n*100)/100};
var SMOKE=function(){return typeof INFO!='undefined'&&INFO&&INFO.smoke};
OVT.ANA=['gram','ceyrek','yarim','tam','cumhuriyet'];
OVT.SOZ=['plan','tarih','kampanya','finTur','bedel','orgUcret','pesinat','taksitSay','teslimat','durum'];

// Telefon özeti açıkken fiyat bayatsa (60 dk) sessizce yenilenir; alım gücü verisi uygulama başına bir kez istenir.
// Ağ isteği yalnız masaüstünde; telefona giden veri yine yalnız değişince gider.
OVT.tazele=function(){if(SMOKE()||typeof AH=='undefined'||typeof API=='undefined'||!API||!API.piyasa)return;var st=AH.st();if(!st.kalem.length)return;
 var f=AH.fiyat();if(API.piyasa.altin&&!AH._yuk&&(!f||Date.now()-(+f.ts||0)>60*60e3)&&Date.now()-(OVT._fts||0)>60*60e3){OVT._fts=Date.now();
  call(API.piyasa.altin(false)).then(function(raw){var y=AH.fiyatOku(raw);if(y){AH.st().fiyat=y;OA.kaydet()}},function(){})}
 if(!AH._ag&&!AH._agYuk&&!OVT._agDen&&st.kalem.some(function(k){return k.tarih&&+k.alis>0})){OVT._agDen=1;try{AH.agCek(false)}catch(e){}}};

// ---------- Altın ----------
OVT.altin=function(){if(typeof AH=='undefined')return null;var st=AH.st();if(!st.kalem.length)return null;var f=AH.fiyat(),T=AH.hesap(f),fy=null;
 if(f&&f.t){var t={},ist={};OVT.ANA.forEach(function(id){ist[id]=1});st.kalem.forEach(function(k){ist[k.tur]=1});
  Object.keys(ist).forEach(function(id){var p=f.t[id];if(p)t[id]=[r2(p.satis),r2(p.alis),r2(p.deg),p.kaynak=='Kapalıçarşı'?1:0]});
  fy={t:t,kaynak:String(f.kaynak||'Truncgil'),tarih:String(f.tarih||'').slice(0,16),eski:f.eski?1:0}}
 var kalem=T.satir.map(function(r){return{id:r.id,tur:r.k.tur,ad:r.ad,birim:r.birim=='gram'?'gr':'adet',miktar:r.miktar,tarih:r.k.tarih||'',alis:r2(r.alis),not:String(r.k.not||'').slice(0,80),deger:r2(r.deger),kar:r2(r.kar),gunluk:r2(r.gunluk),gram:r.gram,gramStd:r.gramStd?1:0,ayar:r.ayar,has:r.has}});
 var top={};['deger','bozdur','alis','karDeger','kar','karP','gunluk','gunlukP','gram','adet','eksik','gramTop','has','gramStd'].forEach(function(k){top[k]=T[k]==null?null:k=='gram'||k=='gramTop'||k=='has'?Math.round(T[k]*1000)/1000:r2(T[k])});
 // 0.9.17 · Çoklu alım: tür başına toplam (alımların toplamı) ve alım kimlikleri, işlem tarihi sırasıyla. Telefon alımları tür altında alt alta gösterir.
 var grup=AH.gruplar(T).map(function(g){return{tur:g.tur,ad:g.ad,birim:g.birim=='gram'?'gr':'adet',n:g.n,ids:g.satir.map(function(r){return r.id}),miktar:g.miktar,gram:g.gram,gramStd:g.gramStd,has:g.has,
  deger:r2(g.deger),gunluk:r2(g.gunluk),eksik:g.eksik,alis:g.alisTop?r2(g.alisTop):null,ortAlis:r2(g.ortAlis),kar:r2(g.kar),karP:g.karP,fiyat:g.fiyat?r2(g.fiyat.satis):null}});
 return{fiyat:fy,kalem:kalem,grup:grup,top:top,ag:OVT.ag(T)}};
// Alım gücü: masaüstündeki AH.alimGucu sonucunun özeti; veri yoksa null (telefon "masaüstünde henüz alınmadı" yazar)
OVT.ag=function(T){var ag=AH._ag;if(!ag)return null;var A=AH.alimGucu(T,ag),t=A.top,uy=[];
 if(!ag.tufe||!A.guncel)uy.push(ag.tufe?'TÜFE güncel değil; reel getiri gösterilmiyor.':'TÜFE alınamadı; reel getiri gösterilmiyor.');if(!ag.bugun)uy.push('Kur alınamadı; dolar/euro karşılaştırması yok.');
 var satir=A.satir.filter(function(o){return o.nominal!=null}).map(function(o){var x={id:o.id,nominal:o.nominal};
  if(o.enf!=null){x.enf=o.enf;x.reel=o.reel}else x.tufeNeden=o.tufeNeden||'';if(o.usd!=null){x.usd=o.usd;if(o.eur!=null)x.eur=o.eur}else x.kurNeden=o.kurNeden||'';
  if(o.asAlis!=null){x.asAlis=o.asAlis;x.asBugun=o.asBugun}else x.asNeden=o.asNeden||'';return x});
 return{guncel:A.guncel?1:0,tufeSon:ag.tufeSon||'',kurTarih:ag.bugun&&ag.bugun.d||'',uyari:uy.join(' '),satir:satir,
  top:OVT.agT(t,A.guncel),
  // 0.9.17 · tür toplamı (türde birden çok hesaplanan alım varsa)
  tur:AH.gruplar(T).map(function(g){var L=A.satir.filter(function(o){return o.tur==g.tur&&o.nominal!=null});return L.length>1?Object.assign({tur:g.tur},OVT.agT(AH.agTopla(L),A.guncel)):null}).filter(Boolean)}};
OVT.agT=function(t,guncel){return{n:t.n,alis:t.alis,deger:t.deger,nominal:t.nominal==null?null:t.nominal,reel:t.reel!=null&&guncel?t.reel:null,usd:t.usdTam&&t.n?t.usd:null,eur:t.eurTam&&t.n?t.eur:null}};

// ---------- FuzulEv ----------
OVT.fuzulev=function(){if(typeof FE=='undefined')return null;var f=FE.st();if(!f.taksit.length&&!Object.keys(f.soz).length)return null;var b=FE.bugun(),H=FE.hesap(b),soz={};
 OVT.SOZ.forEach(function(k){if(f.soz[k]!=null&&f.soz[k]!=='')soz[k]=f.soz[k]});
 var kis=function(r){return{no:r.t.no,tur:r.t.tur,vade:r.t.vade||'',tutar:r2(r.tutar),kalan:r2(r.kalan)}};
 var ozet={};['say','odenenSay','odenen','odenenEksik','kalan','kalanEksik','kalanSay','toplam','toplamEksik','ilerleme'].forEach(function(k){ozet[k]=H[k]});
 return{soz:soz,bugun:b,ozet:ozet,
  sonraki:H.sonraki?Object.assign(kis(H.sonraki),{gun:H.sonraki.kalanGun}):null,
  geciken:H.geciken.map(function(r){return Object.assign(kis(r),{gun:r.gecikme})}),
  teslim:H.teslim?{no:H.teslim.r.t.no,vade:H.teslim.r.t.vade||'',taksit:H.teslim.taksit,gun:H.teslim.gun,tamam:H.teslim.tamam?1:0}:null,
  son:H.son?{no:H.son.t.no,vade:H.son.t.vade||''}:null,
  kural:OVT.feKural(H.kural),
  taksit:H.satir.map(function(r){var a=[r.t.no,r.t.tur,r.t.vade||'',r2(r.tutar),r2(r.odenen),r2(r.kalan),r.durum,r.gecikme||0,r.t.odemeTarih||'',r.t.id];if(r.t.not)a.push(r.t.not);return a})}};

// 0.9.34 · Teslim kuralı (FE.teslimHesap): telefon hesaplamaz, masaüstünün sonucunu ve "neden" metnini gösterir
OVT.feKural=function(K){if(!K)return null;return{oran:K.oran,gerekAy:K.gerekAy,gereken:K.gereken,yatirilan:K.yatirilan,odenenEksik:K.odenenEksik,gecenAy:K.gecenAy,aksatilan:K.aksatilan,aksatilanAy:K.aksatilanAy.slice(),
 m1:K.m1||'',m2:K.m2||'',taban:K.taban||'',teslim:K.teslim||'',geldi:K.geldi?1:0,plan:K.plan?1:0,belirleyen:K.belirleyen,neden:FE.teslimNeden(K)}};

// ---------- Özet: yalnız Çağlar'ın telefonu ----------
var _ovtOz=bulutOzet;bulutOzet=function(){var oz=_ovtOz();try{OVT.tazele();oz.aile=oz.aile||OT9.aile();var al=OVT.altin(),fe=OVT.fuzulev();
 if(al)oz.aile.altin=al;else delete oz.aile.altin;if(fe)oz.aile.fuzulev=fe;else delete oz.aile.fuzulev}catch(e){if(window.console)console.warn('[telefon] altın/FuzulEv özeti',e)}return oz};
// Eşin özeti: güvence olarak iki blok da silinir (OT9.aile zaten içermez)
// 0.9.24: altın ve FuzulEv eşin özetine de gider (Çağlar'ın isteği: eş aynı sekmeleri kullanır); 0.9.26'dan beri eş de düzenler
if(typeof OAI!='undefined'&&OAI.esOzet){var _ovtEs=OAI.esOzet;OAI.esOzet=function(){var o=_ovtEs.apply(this,arguments);try{if(o&&o.aile){var al=OVT.altin(),fe=OVT.fuzulev();if(al)o.aile.altin=al;if(fe)o.aile.fuzulev=fe}}catch(e){}return o}}
// ---------- 0.9.26 · Telefondan düzenleme (iki eş) ----------
OVT.OLAY={altin_kaydet:1,fe_taksit:1,fe_odendi:1};
var idOk=function(x){return typeof x=='string'&&/^[\w-]{1,40}$/.test(x)};
var cizYenile=function(){try{if(typeof AH!='undefined'&&AH.cizYenile)AH.cizYenile();if(typeof pg!='undefined'&&pg=='fuzulev'&&typeof ORV!='undefined'&&ORV.yenile)ORV.yenile()}catch(e){}};
// Altın alımı ekle/düzelt: v={id, tur, miktar, alis, tarih, not}. Var olan kayıtta gelmeyen alanlar (gram, ayar…) korunur.
OVT.altinKaydet=function(v){if(typeof AH=='undefined'||!idOk(v.id))return false;var st=AH.st(),k=st.kalem.filter(function(x){return x.id==v.id})[0],o=Object.assign({},k||{});
 ['tur','miktar','alis','tarih','not'].forEach(function(a){if(v[a]!==undefined)o[a]=v[a]});if(o.alis==null)o.alis='';
 var d=AH.dogrula(o);if(d.hata){if(window.console)console.warn('[telefon] altın',d.hata);return false}
 if(!k){k={id:v.id};st.kalem.push(k)}k.tur=d.tur;k.miktar=d.miktar;k.tarih=d.tarih;k.not=d.not;if(d.alis)k.alis=d.alis;else delete k.alis;if(d.gram)k.gram=d.gram;else delete k.gram;if(d.ayar)k.ayar=d.ayar;else delete k.ayar;k.ts=Date.now();
 OA.kaydet();return true};
// FuzulEv taksidi ekle/düzelt: v={id, no, tur, vade, tutar}. Ödendi bilgisi ve bütçe bağı korunur; ödenmişse bütçe kaydı tutar/tarihe göre güncellenir.
OVT.feTaksit=function(v){if(typeof FE=='undefined'||!idOk(v.id))return false;var t=FE.bul(v.id),o=t?{no:t.no,tur:t.tur,vade:t.vade,tutar:t.tutar,odendi:t.odendi,odenen:t.odenen,odemeTarih:t.odemeTarih}:{};
 ['no','tur','vade','tutar'].forEach(function(a){if(v[a]!==undefined)o[a]=v[a]});
 var d=FE.dogrula(o);if(d.hata){if(window.console)console.warn('[telefon] FuzulEv',d.hata);return false}if(FE.st().taksit.some(function(x){return x.no==d.no&&x.id!=v.id}))return false;
 if(!t){t={id:v.id,odendi:false,odenen:null};FE.st().taksit.push(t)}var kl=FE.tutarKilidi(t,{odendi:t.odendi,tutar:d.tutar,odenen:t.odenen});if(kl){if(window.console)console.warn('[telefon] FuzulEv',kl);return false}if(t.odendi)FE.eskiNot(t,{tutar:d.tutar,odenen:t.odenen});
 t.no=d.no;t.tur=d.tur;t.vade=d.vade;t.tutar=d.tutar;if(t.odendi&&t.butceId)FE.butceGuncelle(t);
 FE.sirala();FE.st().ts=Date.now();OA.kaydet();return true};
// Ödendi: v={id, odenen, odemeTarih}. Bütçeye yazma masaüstündeki varsayılanla (FE.varsayilanYaz) ve Aile Bütçesi kasasından; var olan kayda dokunulmaz, ikinci kez yazılmaz.
OVT.feOdendi=function(v){if(typeof FE=='undefined')return false;var t=FE.bul(v.id);if(!t)return false;var once=!!t.odendi,tarih=FE.tarihOku(v.odemeTarih)||FE.bugun();
 var r=FE.odendi(v.id,{tutar:v.odenen==null?'':String(v.odenen),odemeTarih:tarih,butce:!once&&FE.varsayilanYaz(tarih),kasa:'aile'});if(!r)return false;
 if(once&&t.butceId){FE.butceGuncelle(t);OA.kaydet()}return true};
OVT.olay=function(e){var v=e.veri||{},r=false;try{r=e.tur=='altin_kaydet'?OVT.altinKaydet(v):e.tur=='fe_taksit'?OVT.feTaksit(v):e.tur=='fe_odendi'?OVT.feOdendi(v):false}catch(x){if(window.console)console.warn('[telefon] varlık olayı',e.tur,x)}if(r)cizYenile();return r};
// Çağlar'ın telefonu (orvane_olay) ve eşin telefonu (orvane_aile_olay) aynı işleyiciyi kullanır
var _ovtBu=bulutUygula;bulutUygula=function(e){if(e&&OVT.OLAY[e.tur])return OVT.olay(e);return _ovtBu(e)};
if(typeof OAI!='undefined'&&OAI.uygula){Object.keys(OVT.OLAY).forEach(function(t){OAI.ES_TUR[t]=1});var _ovtUy=OAI.uygula;OAI.uygula=function(e,kaynak){if(e&&OVT.OLAY[e.tur])return OVT.olay(e);return _ovtUy.apply(this,arguments)}}
})();
