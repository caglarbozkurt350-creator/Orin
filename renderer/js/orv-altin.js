// ========================================================================
// Orvane 0.9.12 · Ailem › Altın Hesabım. Tasarım 0.8.0 dili ve Aylık Bütçe sayfasının kart/tablo sınıfları (orv-butce.css: gg-*).
// Veri: S.orvA.altin = {kalem:[{id,tur,miktar,alis,tarih,not,ts}], fiyat:{t:{tur:{satis,alis,deg,kaynak}},kaynak,tarih,ts}} (durum.json).
//  • miktar: gram türlerinde gram (3 basamağa kadar), adetli türlerde tam sayı adet. alis: toplam alış tutarı (TL, isteğe bağlı).
//  • Birim fiyat = satış fiyatı (Anasayfa'daki gram altın kartı gibi); "bozdurursan" değeri alış fiyatıyla ayrıca gösterilir.
//  • Fiyat: Truncgil v4 (ücretsiz; ana süreç 'piyasa:altin'). KARARLAR › 4: Kapalıçarşı tercih edilir → Otto'nun bugünkü piyasa verisi
//    Kapalıçarşı kaynaklıysa gram ve çeyrek satış fiyatı ondan alınır. Günlük değişim Truncgil'in günlük % değişiminden (▲ / ▼).
//  • 0.9.15 gram ve ayar: kalem.gram (isteğe bağlı) adetli üründe toplam ağırlık (adet başı ağırlık × adet). Yoksa türün standart ağırlığıyla
//    GÖSTERİLİR (≈), veriye yazılmaz. Standart ağırlığa eşit girilen gram da yazılmaz (aynı sonuç). kalem.ayar yalnız Bilezik/Takı'da (24/22/18/14);
//    değeri o ayarın gram fiyatıyla (24 → gram altın, 22 → 22 ayar, 18, 14) hesaplanır, işçilik hesaba girmez. Has karşılığı = gram × milyem.
//  • Altın Aile Bütçesine işlenmez. 0.9.26: iki eşin ortak hesabı; iki telefon da alım ekler/düzeltir (orv-varlik-tel.js OVT.altinKaydet).
// ========================================================================
var AH=window.AH||{};
(function(){
var E=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var r2=function(n){return Math.round((+n||0)*100)/100};
var tl=function(n){return Math.round(+n||0).toLocaleString('tr-TR')};
var sayi=function(n,b){return (+n||0).toLocaleString('tr-TR',{maximumFractionDigits:b==null?3:b})};
var SMOKE=function(){return typeof INFO!='undefined'&&INFO&&INFO.smoke};
AH.TUR=[['gram','Gram altın','gram','GRA'],['has','Has altın (24 ayar)','gram','HAS'],['bilezik22','22 ayar altın','gram','YIA'],['ayar18','18 ayar altın','gram','18AYARALTIN'],['ayar14','14 ayar altın','gram','14AYARALTIN'],
 ['ceyrek','Çeyrek altın','adet','CEYREKALTIN'],['yarim','Yarım altın','adet','YARIMALTIN'],['tam','Tam altın','adet','TAMALTIN'],['cumhuriyet','Cumhuriyet altını','adet','CUMHURIYETALTINI'],['ata','Ata altın','adet','ATAALTIN'],
 ['resat','Reşat altın','adet','RESATALTIN'],['gremse','Gremse altın','adet','GREMSEALTIN'],['ikibucuk','İkibuçuk altın','adet','IKIBUCUKALTIN'],['besli','Beşli altın','adet','BESLIALTIN'],
 ['bilezik','Bilezik','gram',''],['taki','Takı (kolye, küpe, yüzük)','gram','']];
// 0.9.15 · Gram ve ayar. Sikkeler 22 ayar; adet başı standart (brüt) ağırlık gram. Milyem: 24 ayar gram altın 995, 22 → 916, 18 → 750, 14 → 585.
// Yeni türler listenin SONUNDA (tür sırası → renk tonu; telefondaki TURLER ile aynı sıra). Formdaki sıra AH.SIRA.
AH.AYAR={gram:24,has:24,bilezik22:22,ayar18:18,ayar14:14,ceyrek:22,yarim:22,tam:22,cumhuriyet:22,ata:22,resat:22,gremse:22,ikibucuk:22,besli:22};
AH.STD={ceyrek:1.75,yarim:3.5,tam:7,cumhuriyet:7.216,ata:7.216,resat:7.216,gremse:17.54,ikibucuk:18.04,besli:36.08};
AH.MILYEM={24:0.995,22:0.916,18:0.75,14:0.585};
AH.AYARLI={bilezik:1,taki:1};
AH.AYAR_FIYAT={24:'gram',22:'bilezik22',18:'ayar18',14:'ayar14'};
AH.SIRA=['gram','has','bilezik22','ayar18','ayar14','bilezik','taki','ceyrek','yarim','tam','cumhuriyet','ata','resat','gremse','ikibucuk','besli'];
var r3=function(n){return Math.round((+n||0)*1000)/1000};
AH.ayarOf=function(k){return AH.AYARLI[k.tur]?(AH.MILYEM[+k.ayar]?+k.ayar:22):(AH.AYAR[k.tur]||null)};
// Döner {gram, std}: std=true → kayıtta gram yok, standart ağırlıkla gösteriliyor (veriye yazılmaz)
AH.gramOf=function(k){var d=AH.tur(k.tur),m=+k.miktar||0;if(!d)return{gram:null,std:false};if(d[2]=='gram')return{gram:r3(m),std:false};
 if(+k.gram>0)return{gram:r3(k.gram),std:false};var s=AH.STD[k.tur];return s?{gram:r3(s*m),std:true}:{gram:null,std:false}};
AH.tur=function(id){return AH.TUR.filter(function(x){return x[0]==id})[0]||null};
AH.ui={edit:null,yeni:false};
AH.st=function(){var a=OA.st();if(!a.altin||typeof a.altin!='object')a.altin={};if(!Array.isArray(a.altin.kalem))a.altin.kalem=[];return a.altin};
// Gram/adet: nokta ondalıktır ("1.754" = 1,754); binlik nokta okuması yalnız para tutarında (tutarCoz burada kullanılmaz)
AH.miktarOku=function(x,birim){var s=String(x==null?'':x).trim().replace(/\s/g,'');if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');var n=+s;if(!isFinite(n)||n<=0)return 0;return birim=='adet'?(Math.round(n)==n&&n<=100000?n:0):(n<=100000?Math.round(n*1000)/1000:0)};

// ---------- Fiyat ----------
// raw: ana süreçten {ham:{GRA:{Buying,Selling,Change},…},kaynak,tarih}. Döner {t:{tur:{satis,alis,deg,kaynak}},kaynak,tarih,ts} ya da null
AH.fiyatOku=function(raw){if(!raw||!raw.ham)return null;var t={};AH.TUR.forEach(function(x){var h=raw.ham[x[3]];if(!h)return;var s=+h.Selling||0,a=+h.Buying||0;if(!(s>0||a>0))return;t[x[0]]={satis:r2(s||a),alis:r2(a||s),deg:Math.round((+h.Change||0)*100)/100,kaynak:raw.kaynak||'Truncgil'}});
 if(!t.gram)return null;var f={t:t,kaynak:raw.kaynak||'Truncgil',tarih:String(raw.tarih||''),ts:+raw.alindi||Date.now()};if(raw.eski)f.eski=true;return AH.kapali(f)};
// Kapalıçarşı tercihi: Otto'nun bugünkü verisi Kapalıçarşı kaynaklıysa gram/çeyrek satış fiyatı ondan
AH.kapali=function(f){try{var p=fnS().piyasa||{},o=p.otto,v=o&&o.veri;if(!v||o.gun!=OA.bugunKey()||!/kapal/i.test(String(v.kaynak||'')))return f;
  [['gram','gram_altin'],['ceyrek','ceyrek_altin']].forEach(function(x){var n=+v[x[1]];if(n>0&&f.t[x[0]]){f.t[x[0]].satis=r2(n);f.t[x[0]].kaynak='Kapalıçarşı'}})}catch(e){}return f};
AH.fiyat=function(){return AH.st().fiyat||null};
AH.yenile=function(zorla){if(typeof API=='undefined'||!API||!API.piyasa||!API.piyasa.altin||SMOKE())return Promise.resolve(null);AH._yuk=true;
 return call(API.piyasa.altin(!!zorla)).then(function(raw){var f=AH.fiyatOku(raw);AH._yuk=false;if(f){AH.st().fiyat=f;OA.kaydet()}else toast('Altın fiyatı okunamadı');if(typeof pg!='undefined'&&pg=='altin')ORV.yenile();return f},
  function(e){AH._yuk=false;if(zorla)toast('Altın fiyatı alınamadı: '+(e&&e.message||e));if(typeof pg!='undefined'&&pg=='altin')ORV.yenile();return null})};
AH.cek=function(){var f=AH.fiyat();if(AH._yuk||SMOKE())return;if(!f||Date.now()-(+f.ts||0)>15*60e3)AH.yenile(false)};

// ---------- Hesap ----------
// Satır: değer = miktar × satış; bozdurma = miktar × alış; kâr/zarar = değer − alış tutarı (girildiyse); günlük = değer × d/(100+d)
AH.hesap=function(f){f=f===undefined?AH.fiyat():f;var L=AH.st().kalem.map(function(k){var d=AH.tur(k.tur)||['?',k.tur,'adet',''],p=f&&f.t&&f.t[k.tur],m=+k.miktar||0;
  var ay=AH.ayarOf(k),g=AH.gramOf(k);if(AH.AYARLI[k.tur])p=f&&f.t&&f.t[AH.AYAR_FIYAT[ay]];
  var r={id:k.id,k:k,ad:d[1],birim:d[2],miktar:m,ayar:ay,gram:g.gram,gramStd:g.std,has:g.gram!=null&&ay?r3(g.gram*AH.MILYEM[ay]):null,fiyat:p||null,deger:p?r2(m*p.satis):null,bozdur:p?r2(m*p.alis):null,alis:+k.alis>0?r2(k.alis):null,deg:p?p.deg:null};
  r.kar=r.deger!=null&&r.alis!=null?r2(r.deger-r.alis):null;r.gunluk=r.deger!=null&&p?r2(r.deger*p.deg/(100+p.deg)):null;return r});
 var T={satir:L,deger:0,bozdur:0,alis:0,karDeger:0,gunluk:0,gram:0,adet:0,eksik:0,gramTop:0,has:0,gramStd:0};
 // gram: yalnız gram türlerinin miktarı (eski anlam, telefon uyumu); gramTop: tüm kayıtların toplam ağırlığı; has: has altın karşılığı
 L.forEach(function(r){if(r.birim=='gram')T.gram+=r.miktar;else T.adet+=r.miktar;if(r.gram!=null)T.gramTop+=r.gram;if(r.has!=null)T.has+=r.has;if(r.gramStd)T.gramStd++;if(r.deger==null){T.eksik++;return}T.deger+=r.deger;T.bozdur+=r.bozdur;T.gunluk+=r.gunluk;if(r.alis!=null){T.alis+=r.alis;T.karDeger+=r.deger}});
 ['deger','bozdur','alis','karDeger','gunluk'].forEach(function(k){T[k]=r2(T[k])});T.gram=Math.round(T.gram*1000)/1000;T.gramTop=r3(T.gramTop);T.has=r3(T.has);T.kar=T.alis?r2(T.karDeger-T.alis):null;T.karP=T.alis?Math.round((T.karDeger-T.alis)/T.alis*1000)/10:null;
 T.gunlukP=T.deger&&T.deger-T.gunluk?Math.round(T.gunluk/(T.deger-T.gunluk)*10000)/100:0;return T};
// 0.9.17 · Çoklu alım: aynı türden her kayıt ayrı bir alımdır (kendi miktarı, gramı, işlem tarihi ve alış tutarı). Kayıtlar birleştirilmez,
// üstüne yazılmaz; görünümde türe göre gruplanır. Tür toplamı = alımların toplamı. Ortalama alış = alış tutarı girilen alımların toplam alışı ÷ miktarı.
// Kâr/zarar yalnız fiyatı ve alış tutarı olan alımlardan (genel toplamdaki kuralla aynı). Alımlar işlem tarihine göre sıralanır; tarihsizler başta, ekleme sırasıyla.
AH.gruplar=function(T){T=T||AH.hesap();var G={},L=[];T.satir.forEach(function(r,i){var t=r.k.tur;if(!G[t]){G[t]={tur:t,ad:r.ad,birim:r.birim,s:[]};L.push(G[t])}G[t].s.push({r:r,i:i})});
 var sira=function(t){var i=AH.SIRA.indexOf(t);return i<0?999:i};L.sort(function(a,b){return sira(a.tur)-sira(b.tur)});
 return L.map(function(g){g.s.sort(function(a,b){var x=a.r.k.tarih||'',y=b.r.k.tarih||'';return x<y?-1:x>y?1:a.i-b.i});var S=g.s.map(function(x){return x.r});
  var o={tur:g.tur,ad:g.ad,birim:g.birim,satir:S,n:S.length,miktar:0,gram:0,gramStd:0,has:0,deger:0,bozdur:0,gunluk:0,eksik:0,alis:0,karDeger:0,alisTop:0,alisMiktar:0},gv=false,hv=false;
  S.forEach(function(r){o.miktar+=r.miktar;if(r.gram!=null){o.gram+=r.gram;gv=true}if(r.gramStd)o.gramStd++;if(r.has!=null){o.has+=r.has;hv=true}if(r.alis!=null){o.alisTop+=r.alis;o.alisMiktar+=r.miktar}
   if(r.deger==null){o.eksik++;return}o.deger+=r.deger;o.bozdur+=r.bozdur;o.gunluk+=r.gunluk;if(r.alis!=null){o.alis+=r.alis;o.karDeger+=r.deger}});
  o.miktar=r3(o.miktar);o.gram=gv?r3(o.gram):null;o.has=hv?r3(o.has):null;['deger','bozdur','gunluk','alis','karDeger','alisTop'].forEach(function(k){o[k]=r2(o[k])});o.alisMiktar=r3(o.alisMiktar);
  if(o.eksik==o.n){o.deger=null;o.bozdur=null;o.gunluk=null}
  o.kar=o.alis?r2(o.karDeger-o.alis):null;o.karP=o.alis?Math.round((o.karDeger-o.alis)/o.alis*1000)/10:null;o.ortAlis=o.alisMiktar?r2(o.alisTop/o.alisMiktar):null;
  var p=S[0].fiyat;o.fiyat=p&&S.every(function(r){return r.fiyat&&r.fiyat.satis==p.satis})?p:null;return o})};

// ---------- Ekle / düzelt / sil ----------
AH.dogrula=function(o){var d=AH.tur(o&&o.tur);if(!d)return{hata:'Altın türünü seç'};var m=AH.miktarOku(o.miktar,d[2]);if(!m)return{hata:d[2]=='adet'?'Adedi tam sayı olarak yaz':'Gramı yaz (ör. 12,5)'};
 var tr=String(o.tarih||'').trim();var dt=new Date(tr+'T00:00:00Z');if(tr&&(!/^\d{4}-\d{2}-\d{2}$/.test(tr)||isNaN(dt)||dt.toISOString().slice(0,10)!==tr||tr>OA.bugunKey()||tr<'1950-01-01'))return{hata:'İşlem tarihi geçerli ve bugünden ileri olmayan bir tarih olmalı'};
 var a=String(o.alis==null?'':o.alis).trim(),al=a===''?null:GG.tutarOku(a);if(a!==''&&!al)return{hata:'Alış tutarını TL olarak yaz ya da boş bırak'};
 var ay=null,gr=null;if(AH.AYARLI[d[0]]){ay=o.ayar==null||o.ayar===''?22:+o.ayar;if(!AH.MILYEM[ay])return{hata:'Ayarı seç (24, 22, 18 ya da 14)'}}
 if(d[2]=='adet'){var gs=String(o.gram==null?'':o.gram).trim();if(gs!==''){gr=AH.miktarOku(gs,'gram');if(!gr)return{hata:'Gramı yaz (ör. 1,75) ya da boş bırak'};var sd=AH.STD[d[0]];if(sd&&Math.abs(gr-r3(sd*m))<0.0005)gr=null}}
 return{tur:d[0],miktar:m,alis:al,gram:gr,ayar:ay,tarih:/^\d{4}-\d{2}-\d{2}$/.test(o.tarih||'')?o.tarih:'',not:String(o.not||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,80)}};
AH.ekle=function(o){var v=AH.dogrula(o);if(v.hata){toast(v.hata);return null}var k={id:'au'+(typeof uid=='function'?uid():Date.now().toString(36)),tur:v.tur,miktar:v.miktar,tarih:v.tarih,not:v.not,ts:Date.now()};if(v.alis)k.alis=v.alis;if(v.gram)k.gram=v.gram;if(v.ayar)k.ayar=v.ayar;
 AH.st().kalem.push(k);OA.kaydet();return k};
AH.guncelle=function(id,o){var k=AH.st().kalem.filter(function(x){return x.id==id})[0];if(!k)return null;o=BKK.doldur(o,{tur:k.tur,miktar:k.miktar,alis:k.alis,tarih:k.tarih,not:k.not,gram:k.gram,ayar:k.ayar});var v=AH.dogrula(o);if(v.hata){toast(v.hata);return null}
 k.tur=v.tur;k.miktar=v.miktar;k.tarih=v.tarih;k.not=v.not;if(v.alis)k.alis=v.alis;else delete k.alis;if(v.gram)k.gram=v.gram;else delete k.gram;if(v.ayar)k.ayar=v.ayar;else delete k.ayar;k.ts=Date.now();OA.kaydet();return k};
AH.silKayit=function(id){var x=AH.st(),n=x.kalem.length;x.kalem=x.kalem.filter(function(k){return k.id!=id});if(x.kalem.length==n)return false;OA.kaydet();return true};

// ---------- Alım gücü karşılaştırması (işlem tarihinden bugüne) ----------
// Ölçütler (KARARLAR › 6): nominal TL getirisi; TÜFE'ye göre reel getiri (TÜİK endeksi, BIS veri servisi); aynı tutarla o gün dolar/euro
// alınsaydı bugünkü TL karşılığı (ECB/Frankfurter); asgari ücret cinsinden alış ve bugünkü değer (Resmi Gazete net tutarları).
// Veri yoksa değer gösterilmez, sebebi yazılır.
// Net asgari ücret (bekâr, AGİ/istisna sonrası), Resmi Gazete / ÇSGB. Yeni yıl gelince tabloya eklenmeli; eklenmezse "veri yok" yazar.
AH.ASGARI=[['2023-07-01',11402.32],['2024-01-01',17002.12],['2025-01-01',22104.67],['2026-01-01',28075.50]];AH.ASGARI_SON='2026-12-31';
AH.asgari=function(t){if(!t||t<AH.ASGARI[0][0]||t>AH.ASGARI_SON)return null;var v=null;AH.ASGARI.forEach(function(x){if(x[0]<=t)v=x[1]});return v};
AH.AYK=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
AH.tarihYaz=function(t){return +t.slice(8,10)+' '+AH.AYK[+t.slice(5,7)-1]+' '+t.slice(0,4)};
AH.ayYaz=function(a){return AH.AYK[+a.slice(5,7)-1]+' '+a.slice(0,4)};
// raw: ana süreçten {tufe:{'YYYY-AA':endeks}, tufeHata, tufeEski, kur:{tarih:{usd,eur,d}}, bugun:{usd,eur,d}, kurHata}
AH.agOku=function(raw){if(!raw)return null;var tufe=raw.tufe&&typeof raw.tufe=='object'?raw.tufe:null,aylar=tufe?Object.keys(tufe).filter(function(a){return +tufe[a]>0}).sort():[];
 return{tufe:aylar.length?tufe:null,tufeSon:aylar.length?aylar[aylar.length-1]:'',tufeKaynak:raw.tufeKaynak||'TÜİK (BIS)',tufeHata:raw.tufeHata||'',tufeEski:!!raw.tufeEski,kur:raw.kur||{},bugun:raw.bugun&&+raw.bugun.usd>0?raw.bugun:null,kurKaynak:raw.kurKaynak||'ECB (Frankfurter)',kurHata:raw.kurHata||'',ts:Date.now()}};
// TÜFE yeterince güncel mi: son yayımlanan ay, içinde bulunulan aydan en çok 2 ay geride olmalı (TÜİK ayın 3'ünde bir önceki ayı açıklar)
AH.tufeGuncel=function(ag,bugun){if(!ag||!ag.tufe)return false;var b=bugun||OA.bugunKey(),x=new Date(+b.slice(0,4),+b.slice(5,7)-3,1),sinir=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');return ag.tufeSon>=sinir};
// Satır başına sonuç; T: AH.hesap() çıktısı. Döner {satir:[…], top:{…}, eksik:[nedenler]}
AH.alimGucu=function(T,ag,bugun){bugun=bugun||OA.bugunKey();var guncel=AH.tufeGuncel(ag,bugun),asB=AH.asgari(bugun),top={alis:0,deger:0,usd:0,eur:0,tufeAlis:0,n:0,usdTam:true,eurTam:true,tufeTam:true};
 var L=T.satir.map(function(r){var k=r.k,o={id:r.id,tur:k.tur,ad:r.ad,tarih:k.tarih||'',alis:r.alis,deger:r.deger,neden:''};
  if(!o.tarih||o.alis==null){o.neden='İşlem tarihi ve alış tutarı gerekli';return o}if(o.deger==null){o.neden='Bu türün güncel fiyatı yok';return o}
  o.nominal=r2((o.deger-o.alis)/o.alis*100);
  // TÜFE: işlem ayı → son yayımlanan ay
  var ay0=o.tarih.slice(0,7);if(!ag||!ag.tufe)o.tufeNeden=ag&&ag.tufeHata?'TÜFE alınamadı: '+ag.tufeHata:'TÜFE verisi yok';else if(!guncel)o.tufeNeden='TÜFE güncel değil (son: '+AH.ayYaz(ag.tufeSon)+')';else if(!(+ag.tufe[ay0]>0))o.tufeNeden=ay0>ag.tufeSon?'İşlem ayının TÜFE’si henüz yayımlanmadı':'İşlem ayının TÜFE’si yok';
  else{o.enf=r2((ag.tufe[ag.tufeSon]/ag.tufe[ay0]-1)*100);o.tufeAralik=AH.ayYaz(ay0)+' → '+AH.ayYaz(ag.tufeSon);o.reel=r2(((o.deger/o.alis)/(ag.tufe[ag.tufeSon]/ag.tufe[ay0])-1)*100);o.tufeAlis=r2(o.alis*ag.tufe[ag.tufeSon]/ag.tufe[ay0])}
  // Döviz: aynı TL o gün dolar/euro olsaydı bugün kaç TL
  var k0=ag&&ag.kur&&ag.kur[o.tarih],kb=ag&&ag.bugun;if(!k0||!kb)o.kurNeden=ag&&ag.kurHata?'Kur alınamadı: '+ag.kurHata:'Kur verisi yok';
  else{o.usd=r2(o.alis/k0.usd*kb.usd);if(k0.eur&&kb.eur)o.eur=r2(o.alis/k0.eur*kb.eur);o.kurTarih=k0.d}
  // Asgari ücret
  var as0=AH.asgari(o.tarih);if(as0&&asB){o.asAlis=Math.round(o.alis/as0*100)/100;o.asBugun=Math.round(o.deger/asB*100)/100}else o.asNeden=!as0?'İşlem tarihindeki asgari ücret tabloda yok (2023 Temmuz öncesi)':'Bu yılın asgari ücreti tabloya eklenmedi';
  top.n++;top.alis+=o.alis;top.deger+=o.deger;if(o.usd!=null)top.usd+=o.usd;else top.usdTam=false;if(o.eur!=null)top.eur+=o.eur;else top.eurTam=false;if(o.tufeAlis!=null)top.tufeAlis+=o.tufeAlis;else top.tufeTam=false;return o});
 ['alis','deger','usd','eur','tufeAlis'].forEach(function(x){top[x]=r2(top[x])});if(top.n){top.nominal=r2((top.deger-top.alis)/top.alis*100);if(top.tufeTam)top.reel=r2((top.deger/top.tufeAlis-1)*100)}
 return{satir:L,top:top,guncel:guncel}};
// Alım gücü satırlarının toplamı (genel toplam ve 0.9.17 tür toplamı aynı kuralla): yalnız hesaplanabilen satırlar; bir satırda kur/TÜFE yoksa o toplam gösterilmez
AH.agTopla=function(L){var t={alis:0,deger:0,usd:0,eur:0,tufeAlis:0,n:0,usdTam:true,eurTam:true,tufeTam:true};L.forEach(function(o){if(!o||o.nominal==null)return;t.n++;t.alis+=o.alis;t.deger+=o.deger;if(o.usd!=null)t.usd+=o.usd;else t.usdTam=false;if(o.eur!=null)t.eur+=o.eur;else t.eurTam=false;if(o.tufeAlis!=null)t.tufeAlis+=o.tufeAlis;else t.tufeTam=false});
 ['alis','deger','usd','eur','tufeAlis'].forEach(function(x){t[x]=r2(t[x])});if(t.n){t.nominal=r2((t.deger-t.alis)/t.alis*100);if(t.tufeTam)t.reel=r2((t.deger/t.tufeAlis-1)*100)}return t};
AH.agCek=function(zorla){var t=AH.st().kalem.filter(function(k){return k.tarih&&+k.alis>0}).map(function(k){return k.tarih});if(!t.length||SMOKE()||AH._agYuk)return;if(typeof API=='undefined'||!API||!API.piyasa||!API.piyasa.alimGucu)return;
 if(!zorla&&AH._ag&&Date.now()-AH._ag.ts<30*60e3&&t.every(function(x){return AH._ag.kur[x]||AH._ag.kurHata}))return;AH._agYuk=true;
 call(API.piyasa.alimGucu({tarihler:t})).then(function(raw){AH._ag=AH.agOku(raw);AH._agYuk=false;AH.cizYenile()},function(e){AH._ag=AH.agOku({tufeHata:String(e&&e.message||e),kurHata:String(e&&e.message||e)});AH._agYuk=false;AH.cizYenile()})};
var yuzde=function(p){return p==null?'<span class="soluk">—</span>':'<span style="color:'+(p>0?'var(--g-iyi)':p<0?'var(--g-kotu)':'var(--yazi2)')+'">'+(p>0?'▲ ':p<0?'▼ ':'')+'%'+(Math.abs(p)).toLocaleString('tr-TR',{maximumFractionDigits:1})+'</span>'};
var yok=function(n){return '<span class="soluk" title="'+E(n||'Veri yok')+'">veri yok</span>'};
AH.agKart=function(T){var ag=AH._ag,A=AH.alimGucu(T,ag),u=A.satir.filter(function(o){return o.nominal!=null}),bek=A.satir.filter(function(o){return o.nominal==null});
 var kyn='TÜFE: '+(ag&&ag.tufe?E(ag.tufeKaynak)+' · son '+AH.ayYaz(ag.tufeSon)+(ag.tufeEski?' (önbellek)':''):'yok')+' · Kur: '+(ag&&ag.bugun?E(ag.kurKaynak)+' · '+E(ag.bugun.d||''):'yok')+' · Asgari ücret: Resmi Gazete net tutarı';
 var uyari=[];if(AH._agYuk)uyari.push('Veriler alınıyor…');else if(!ag)uyari.push(SMOKE()?'Testte ağ yok; TÜFE ve kur alınmadı.':'TÜFE ve kur henüz alınmadı.');else{if(!ag.tufe||!A.guncel)uyari.push(ag.tufe?'TÜFE güncel değil (son yayımlanan: '+AH.ayYaz(ag.tufeSon)+'); reel getiri gösterilmiyor.':'TÜFE alınamadı'+(ag.tufeHata?' ('+E(ag.tufeHata)+')':'')+'; reel getiri gösterilmiyor.');if(!ag.bugun)uyari.push('Kur alınamadı'+(ag.kurHata?' ('+E(ag.kurHata)+')':'')+'; dolar/euro karşılaştırması gösterilmiyor.')}
 // 0.9.17 · 6 sütun (1024 px'te sığar): enflasyon reel getirinin altında, dolar ve euro aynı hücrede. Satırlar türe göre gruplu; türde birden çok alım varsa tür toplamı.
 var th='<thead><tr><th scope="col" style="text-align:left">Tür · işlem tarihi</th><th scope="col" style="text-align:right">Alış → bugün</th><th scope="col" style="text-align:right">Nominal</th><th scope="col" style="text-align:right">Reel getiri · TÜFE</th><th scope="col" style="text-align:right">Dolar · euro alınsaydı</th><th scope="col" style="text-align:right">Asgari ücret</th></tr></thead>';
 var fk=function(v,d){return v==null?null:'<span style="color:'+(d>v?'var(--g-iyi)':d<v?'var(--g-kotu)':'var(--yazi2)')+'" title="Altın bugün '+tl(d)+' ₺">'+tl(v)+' ₺</span>'};
 var tire='<span class="soluk">—</span>';
 var satir=function(o){return '<tr class="gg-tr ah-agal"><td><b>'+E(o.ad)+'</b><small class="soluk">'+AH.tarihYaz(o.tarih)+'</small></td><td style="text-align:right"><span class="nw">'+tl(o.alis)+' →</span> <b class="nw">'+tl(o.deger)+' ₺</b></td><td class="nw" style="text-align:right">'+yuzde(o.nominal)+'</td>'+
   '<td class="nw" style="text-align:right">'+(o.reel!=null?yuzde(o.reel):yok(o.tufeNeden))+(o.enf!=null?'<small class="soluk" title="'+E(o.tufeAralik)+'">TÜFE %'+o.enf.toLocaleString('tr-TR',{maximumFractionDigits:1})+'</small>':'')+'</td>'+
   '<td class="nw" style="text-align:right">'+(o.usd!=null?'<span class="ah-dv"><small class="soluk">$</small> '+fk(o.usd,o.deger)+'</span>':yok(o.kurNeden))+(o.eur!=null?'<small class="ah-dv"><span class="soluk">€</span> '+fk(o.eur,o.deger)+'</small>':o.usd!=null?'':'')+'</td>'+
   '<td class="nw" style="text-align:right">'+(o.asAlis!=null?(o.asAlis.toLocaleString('tr-TR',{maximumFractionDigits:2})+' → <b>'+o.asBugun.toLocaleString('tr-TR',{maximumFractionDigits:2})+'</b> ay'):yok(o.asNeden))+'</td></tr>'};
 var topSatir=function(ad,t,sinif){return '<tr class="gg-tr '+sinif+'"><td><b>'+ad+'</b>'+(sinif=='ah-agtur'?'<small class="soluk">'+t.n+' alımın toplamı</small>':'')+'</td><td style="text-align:right"><span class="nw">'+tl(t.alis)+' →</span> <b class="nw">'+tl(t.deger)+' ₺</b></td><td class="nw" style="text-align:right">'+yuzde(t.nominal)+'</td>'+
   '<td class="nw" style="text-align:right">'+(t.reel!=null&&A.guncel?yuzde(t.reel):tire)+(t.tufeTam&&A.guncel?'<small class="soluk" title="Alışların bugünkü fiyatlarla karşılığı">'+tl(t.tufeAlis)+' ₺</small>':'')+'</td>'+
   '<td class="nw" style="text-align:right">'+(t.usdTam?'<span class="ah-dv"><small class="soluk">$</small> '+fk(t.usd,t.deger)+'</span>':tire)+(t.eurTam?'<small class="ah-dv"><span class="soluk">€</span> '+fk(t.eur,t.deger)+'</small>':'')+'</td><td></td></tr>'};
 var byId={};u.forEach(function(o){byId[o.id]=o});var rows='';
 AH.gruplar(T).forEach(function(g){var L=g.satir.map(function(r){return byId[r.id]}).filter(Boolean);L.forEach(function(o){rows+=satir(o)});if(L.length>1)rows+=topSatir(E(g.ad)+' toplamı',AH.agTopla(L),'ah-agtur')});
 var t=A.top;if(u.length>1)rows+=topSatir('Toplam',t,'ah-top');
 var ic=u.length?'<div class="gg-ts"><table class="gg-tab ah-tab ah-ag"><caption class="gg-gz">Alım gücü karşılaştırması</caption>'+th+'<tbody>'+rows+'</tbody></table></div>':'<div class="gg-alt">'+(T.satir.length?'Satırlara işlem tarihi ve alış tutarı girince her kaydın nominal ve reel getirisi, aynı parayla dolar/euro alınsaydı durumu ve asgari ücret karşılığı burada görünür.':'Altın eklenince burada karşılaştırma görünür.')+'</div>';
 return kart('<div class="gg-r"><b class="gg-bas">Alım gücü · işlem tarihinden bugüne</b>'+(u.length?'<button type="button" class="gg-btn ikinci kucuk" onclick="AH.agCek(true)"'+(AH._agYuk?' disabled':'')+'>↻ Verileri yenile</button>':'')+'</div>'+(uyari.length?'<div class="ah-uy" role="status">'+uyari.join(' ')+'</div>':'')+ic+
  (bek.length&&u.length?'<div class="gg-top">'+bek.length+' satırda işlem tarihi ya da alış tutarı yok; karşılaştırmaya girmedi.</div>':'')+'<div class="gg-top ah-kyn2">'+kyn+'. Reel getiri = altının bugünkü değeri ÷ (alış × TÜFE değişimi) − 1. Döviz: alış tutarıyla işlem günü ECB kuruyla alınıp bugünkü kurla bozdurulsaydı.</div>',.48,'tablo')};

// ---------- Görünüm ----------
var gec=function(s){return 'animation-delay:'+s.toFixed(3)+'s'};
var kart=function(ic,d,sinif){return '<section class="gg-k'+(sinif?' '+sinif:'')+'" style="'+gec(d)+'">'+ic+'</section>'};
var ok=function(d){return d>0?'▲':d<0?'▼':''};
var renk=function(d){return d>0?'var(--g-iyi)':d<0?'var(--g-kotu)':'var(--yazi2)'};
var degY=function(tlD,p){if(tlD==null)return '<span class="soluk">—</span>';return '<span class="ah-dg" style="color:'+renk(tlD)+'">'+ok(tlD)+' '+tl(Math.abs(tlD))+' ₺'+(p!=null?' <small>%'+sayi(Math.abs(p),2)+'</small>':'')+'</span>'};
AH.sayfa=function(){AH.cek();AH.agCek();var f=AH.fiyat(),T=AH.hesap(f),say=function(v,fm,d){return GG.say(v,fm,d)};
 var kyn=f?'<span class="gg-pil g ah-kyn" title="Fiyat zamanı">'+E((f.eski?'Son bilinen · ':'')+(f.t.gram&&f.t.gram.kaynak=='Kapalıçarşı'?'Kapalıçarşı + Truncgil':f.kaynak||'Truncgil')+(f.tarih?' · '+f.tarih.slice(0,16):''))+'</span>':'<span class="gg-pil ah-kyn">Fiyat bekleniyor</span>';
 var ust='<header class="gg-ust"><div class="gg-mk"><div><b>Altın Hesabım</b><small>Ailem · altın birikimi ve güncel değer</small></div></div><div class="gg-sag">'+kyn+'<button type="button" class="gg-btn cerceve kucuk" onclick="AH.yenile(true)"'+(AH._yuk?' disabled':'')+'>↻ Fiyatları yenile</button><button type="button" class="gg-btn kucuk" onclick="AH.yeniAc()">+ Altın ekle</button></div></header>';
 var bos=!T.satir.length;
 var k1='<div class="gg-r"><span class="gg-et"><span class="gg-nok" style="background:#e0a32e"></span>Toplam değer · satış fiyatıyla</span>'+(T.satir.length?'<span class="gg-pil">'+(T.adet?sayi(T.adet,0)+' adet · ':'')+(T.gramStd?'≈ ':'')+sayi(T.gramTop)+' gr</span>':'')+'</div>'+
  (bos?'<div class="gg-buyuk soluk"><span>—</span></div><div class="gg-alt">Henüz altın yok. Aşağıdan “+ Altın ekle” ile türünü ve miktarını gir.</div>'
   :f?'<div class="gg-buyuk"><span>'+say(T.deger,'tl')+'</span><i>₺</i></div><div class="gg-alt">Bugün '+degY(T.gunluk,T.gunlukP)+' · bozdurursan ≈ <b>'+say(T.bozdur,'tl',.15)+' ₺</b>'+(T.eksik?' · '+T.eksik+' türün fiyatı yok':'')+'</div>'
   :'<div class="gg-buyuk soluk"><span>—</span></div><div class="gg-alt">Fiyat bekleniyor · “Fiyatları yenile”ye bas (internet gerekir).</div>')+
  (T.satir.length?'<div class="gg-alt ah-gr">Toplam <b>'+(T.gramStd?'≈ ':'')+sayi(T.gramTop)+' gr</b> · has altın karşılığı <b>'+(T.gramStd?'≈ ':'')+sayi(T.has)+' gr</b>'+(T.gramStd?' <span class="soluk" title="Gramı girilmemiş adetli kayıtlar türün standart ağırlığıyla sayıldı">('+T.gramStd+' kayıt standart ağırlıkla)</span>':'')+'</div>':'')+
  AH.dagilim(T);
 var k2='<div class="gg-r gg-et"><span>Kâr / zarar</span><span>alış tutarına göre</span></div>'+(T.kar!=null?'<div class="gg-orta ah-kar" style="color:'+renk(T.kar)+'">'+ok(T.kar)+' '+say(Math.abs(T.kar),'tl',.25)+' ₺</div><div class="gg-alt">Alış '+tl(T.alis)+' ₺ → bugün '+tl(T.karDeger)+' ₺ · <b style="color:'+renk(T.kar)+'">%'+sayi(Math.abs(T.karP),1)+'</b>'+(T.karDeger<T.deger?' <span class="soluk">(alış tutarı girilen satırlar)</span>':'')+'</div>'
  :'<div class="gg-orta ah-kar soluk">—</div><div class="gg-alt">Satırlara alış tutarı girersen kâr/zarar burada hesaplanır.</div>')+'<div class="gg-alt2">Alış tutarı girilmeyen satırlar kâr/zarara katılmaz.</div>';
 var fl=['gram','ceyrek','yarim','tam','cumhuriyet'].map(function(id){var p=f&&f.t[id],d=AH.tur(id);return '<div class="ah-fs"><span>'+E(d[1])+(p&&p.kaynak=='Kapalıçarşı'?' <small class="soluk">Kapalıçarşı</small>':'')+'</span><b>'+(p?tl(p.satis)+' ₺':'—')+'</b><span class="ah-dg" style="color:'+renk(p?p.deg:0)+'">'+(p?ok(p.deg)+' %'+sayi(Math.abs(p.deg),2):'')+'</span></div>'}).join('');
 var k3='<div class="gg-r gg-et"><span>Güncel fiyatlar · satış</span><span>günlük</span></div><div class="ah-fl">'+fl+'</div>';
 return '<div class="gg ah" id="ahKok">'+ust+'<div id="ahGovde"'+(AH._sessiz?' class="gg-sessiz"':'')+'><div class="gg-sut"><div class="ah-ust">'+kart(k1,.12,'ah-hero')+kart(k2,.21)+kart(k3,.3)+'</div>'+kart('<div class="gg-r"><b class="gg-bas">Altınlarım</b><button type="button" class="gg-btn kucuk" onclick="AH.yeniAc()">+ Altın ekle</button></div><div id="ahTablo">'+AH.tablo(T)+'</div>',.39,'tablo')+AH.agKart(T)+'</div></div></div>'};
// 0.9.13 · Tasarım (Claude Design "Orvane · FuzulEv ve Altın Hesabım" › Altin): yalnız görünüm yardımcıları
AH.TON=['#fde68a','#e0a32e','#b7791f','#f5c451','#8a5a14','#fff1b8'];
AH.ton=function(tur){var i=AH.TUR.map(function(x){return x[0]}).indexOf(tur);return AH.TON[(i<0?0:i)%AH.TON.length]};
AH.dagilim=function(T){var G={},L=[];T.satir.forEach(function(r){if(!(r.deger>0))return;if(!G[r.k.tur]){G[r.k.tur]={ad:r.ad,v:0,tur:r.k.tur};L.push(G[r.k.tur])}G[r.k.tur].v+=r.deger});if(!L.length)return '';L.sort(function(a,b){return b.v-a.v});
 return '<div class="ah-dag" role="img" aria-label="Türlere göre dağılım">'+L.map(function(x){return '<span style="flex:'+x.v.toFixed(2)+';background:'+AH.ton(x.tur)+'"></span>'}).join('')+'</div><div class="ah-dl">'+L.map(function(x){return '<span><i style="background:'+AH.ton(x.tur)+'"></i>'+E(x.ad)+' <b>%'+sayi(x.v/T.deger*100,0)+'</b></span>'}).join('')+'</div>'};
// 0.9.17 · Altınlarım: türe göre gruplu liste. Tür başlığında toplam (miktar, gram/has, değer, alış ve ortalama alış, kâr/zarar);
// altında her alım ayrı satır, ayrı düzeltilir ve silinir. Sütunlar 1024 px pencerede de sığar (yatay kaydırma yok).
var mk=function(m,b){return sayi(m,b=='adet'?0:3)+' '+(b=='gram'?'gr':'adet')};
var bs=function(b){return b=='gram'?'gr':'adet'};
var karH=function(k,p){return k!=null?'<span style="color:'+renk(k)+'">'+ok(k)+' '+tl(Math.abs(k))+' ₺</span>'+(p!=null?'<small style="color:'+renk(k)+'">%'+sayi(Math.abs(p),1)+'</small>':''):'<span class="soluk">—</span>'};
var SVG_K='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
var SVG_S='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/></svg>';
AH.tablo=function(T){T=T||AH.hesap();var u=AH.ui,GR=AH.gruplar(T);
 var th='<thead><tr><th scope="col" style="text-align:left">Tür · işlem tarihi</th><th scope="col" style="text-align:right">Miktar · gram</th><th scope="col" style="text-align:right">Değer</th><th scope="col" style="text-align:right">Alış</th><th scope="col" style="text-align:right">Kâr / zarar</th><th scope="col" class="ah-isk"><span class="gg-gz">İşlem</span></th></tr></thead>';
 var s='';GR.forEach(function(g){s+=AH.grupSatir(g);g.satir.forEach(function(r){s+=u.edit==r.id?AH.duzenSatir(r.k):AH.alimSatir(r)});if(u.yeni&&u.yeni===g.tur)s+=AH.duzenSatir(null,g.tur)});
 if(u.yeni&&!GR.some(function(g){return g.tur===u.yeni}))s=AH.duzenSatir(null,typeof u.yeni=='string'?u.yeni:null)+s;
 if(!s)s='<tr><td colspan="6" class="gg-bos">Henüz altın yok. “+ Altın ekle” ile başla.</td></tr>';
 return '<div class="gg-ts"><table class="gg-tab ah-tab"><caption class="gg-gz">Altınlarım</caption>'+th+'<tbody>'+s+'</tbody></table></div>'+(T.satir.length?'<div class="gg-top">'+T.satir.length+' alım · '+GR.length+' tür · değer '+tl(T.deger)+' ₺'+(T.alis?' · alış '+tl(T.alis)+' ₺':'')+' · toplam '+(T.gramStd?'≈ ':'')+sayi(T.gramTop)+' gr · has '+(T.gramStd?'≈ ':'')+sayi(T.has)+' gr</div>':'')+'<div class="gg-alt2 ah-dn">Her alım ayrı satır: aynı türü farklı tarih ya da fiyatla aldıysan tür satırındaki + ile ekle · Altın Aile Bütçesine işlenmez · fiyat 15 dakikada bir yenilenir · ▲ / ▼ günlük değişim</div>'};
// Tür başlığı: alımların toplamı
AH.grupSatir=function(g){var b=bs(g.birim);
 return '<tr class="ah-grp" data-tur="'+E(g.tur)+'"><td><span class="gg-kal"><span class="gg-kr ah-kr" style="--ah-t:'+AH.ton(g.tur)+'" aria-hidden="true"></span><span class="ah-gad"><b>'+E(g.ad)+'</b><small class="soluk">'+g.n+' alım'+(g.fiyat?' · '+tl(g.fiyat.satis)+' ₺/'+b:'')+'</small></span></span></td>'+
  '<td class="nw" style="text-align:right"><b>'+mk(g.miktar,g.birim)+'</b>'+(g.birim=='adet'&&g.gram!=null?'<small class="soluk">'+(g.gramStd?'≈ ':'')+sayi(g.gram)+' gr</small>':'')+(g.has!=null?'<small class="soluk">has '+(g.gramStd?'≈ ':'')+sayi(g.has)+' gr</small>':'')+'</td>'+
  '<td class="gg-tt" style="text-align:right">'+(g.deger!=null?tl(g.deger)+' ₺':'—')+(g.deger!=null&&g.gunluk?'<small>'+degY(g.gunluk,null)+'</small>':'')+(g.eksik&&g.deger!=null?'<small class="soluk">'+g.eksik+' alımın fiyatı yok</small>':'')+'</td>'+
  '<td class="nw" style="text-align:right">'+(g.alisTop?'<b>'+tl(g.alisTop)+' ₺</b>'+(g.ortAlis!=null?'<small class="soluk" title="Alış tutarı girilen alımların ortalaması">ort. '+tl(g.ortAlis)+' ₺/'+b+'</small>':''):'<span class="soluk">—</span>')+'</td>'+
  '<td class="nw" style="text-align:right"><b>'+karH(g.kar,g.karP)+'</b></td>'+
  '<td class="gg-is"><button type="button" class="gg-kalem ah-art" aria-label="'+E(g.ad+' için yeni alım ekle')+'" title="Bu türe yeni alım ekle" onclick="AH.yeniAc(\''+E(g.tur)+'\')">+</button></td></tr>'};
// Tek alım satırı: kendi tarihi, miktarı, gramı, değeri, alışı ve kâr/zararı
AH.alimSatir=function(r){var k=r.k,b=bs(r.birim),ba=r.alis!=null&&r.miktar?r2(r.alis/r.miktar):null,g=r.gram!=null?(r.birim=='adet'?(r.gramStd?'≈ ':'')+sayi(r.gram)+' gr · ':'')+(r.ayar?r.ayar+' ayar':'')+(r.has!=null?' · has '+sayi(r.has)+' gr':''):'';
 var adb=r.birim=='adet'&&r.gram!=null&&r.miktar?r3(r.gram/r.miktar):null,ad=E(r.ad+' · '+(k.tarih?AH.tarihYaz(k.tarih):'işlem tarihi yok'));
 return '<tr class="gg-tr ah-alim"><td><span class="ah-at"><span class="nw">'+(k.tarih?AH.tarihYaz(k.tarih):'<span class="soluk">İşlem tarihi yok</span>')+'</span>'+(k.not?'<small class="soluk ah-not">'+E(k.not)+'</small>':'')+'</span></td>'+
  '<td class="ah-grh" style="text-align:right"'+(r.gramStd?' title="Gram girilmedi; türün standart ağırlığıyla gösteriliyor (adet başı '+sayi(adb)+' gr). Düzeltmek için satırı düzenle."':adb?' title="Adet başı '+sayi(adb)+' gr"':'')+'><span class="nw">'+mk(r.miktar,r.birim)+'</span>'+(g?'<small class="soluk">'+g+'</small>':'')+'</td>'+
  '<td class="nw" style="text-align:right">'+(r.deger!=null?tl(r.deger)+' ₺'+(r.gunluk?'<small>'+degY(r.gunluk,null)+'</small>':''):'<span class="soluk" title="Bu türün güncel fiyatı yok">—</span>')+'</td>'+
  '<td class="nw" style="text-align:right">'+(r.alis!=null?tl(r.alis)+' ₺<small class="soluk">'+tl(ba)+' ₺/'+b+'</small>':'<span class="soluk">—</span>')+'</td>'+
  '<td class="nw" style="text-align:right">'+karH(r.kar,r.kar!=null&&r.alis?Math.round(r.kar/r.alis*1000)/10:null)+'</td>'+
  '<td class="gg-is nw"><button type="button" class="gg-kalem" aria-label="'+ad+' alımını düzenle" onclick="AH.duzenle(\''+E(r.id)+'\')">'+SVG_K+'</button><button type="button" class="gg-kalem ah-silb" aria-label="'+ad+' alımını sil" onclick="AH.silSor(\''+E(r.id)+'\')">'+SVG_S+'</button></td></tr>'};
AH.duzenSatir=function(k,tur){var o=k||{tur:tur||'gram',miktar:'',alis:'',tarih:'',not:''};
 var opt=AH.SIRA.map(AH.tur).map(function(x){return '<option value="'+x[0]+'"'+(x[0]==o.tur?' selected':'')+'>'+E(x[1])+' ('+x[2]+')</option>'}).join('');
 return '<tr class="gg-ed" id="ahEd" data-id="'+E(k?k.id:'')+'"><td class="ah-edt"><select id="ahETu" aria-label="Altın türü" onchange="AH.formTur()">'+opt+'</select><input type="date" id="ahETa" aria-label="İşlem tarihi (alış tarihi)" title="İşlem tarihi (alış tarihi)" max="'+OA.bugunKey()+'" value="'+E(o.tarih||'')+'"></td>'+
  '<td class="ah-edm"><input type="text" id="ahEMi" inputmode="decimal" aria-label="Miktar (gram ya da adet)" value="'+E(o.miktar===''?'':String(o.miktar).replace('.',','))+'" placeholder="Miktar" class="gg-tin" data-once="'+E(String(+o.miktar||''))+'" oninput="AH.formMiktar()">'+AH.gramGiris(o)+'</td>'+
  '<td><input type="text" id="ahENo" aria-label="Not" value="'+E(o.not||'')+'" maxlength="80" placeholder="Not (ör. düğün takısı)"></td><td><input type="text" id="ahEAl" inputmode="decimal" aria-label="Toplam alış tutarı (TL, isteğe bağlı)" value="'+E(o.alis?String(o.alis).replace('.',','):'')+'" placeholder="Alış ₺" class="gg-tin"></td>'+
  '<td colspan="2"></td></tr>'+
  '<tr class="gg-ed2"><td colspan="6"><div class="gg-edd"><span class="gg-edn">'+(k?'Yalnız bu alım değişir; aynı türün öteki alımları olduğu gibi kalır. ':'Her kayıt ayrı bir alım: aynı türden farklı tarihte ya da fiyatla aldıklarını ayrı ayrı ekle, türün altında alt alta görünür. ')+'Gram türlerinde gram, adetli altınlarda adet yaz; adetlide gram adet başı standart ağırlıkla dolar, değiştirebilirsin. Bilezik ve takıda ayarı seç (işçilik girmez). İşlem tarihi ve alış tutarı girersen kâr/zarar ve alım gücü bu alımın kendi tarihi ve fiyatıyla hesaplanır.</span>'+(k?'<button type="button" class="gg-btn sil kucuk" onclick="AH.sil()">Sil</button>':'')+'<button type="button" class="gg-btn cerceve kucuk" onclick="AH.vazgec()">Vazgeç</button><button type="button" class="gg-btn kucuk" onclick="AH.kaydet()">Kaydet</button></div></td></tr>'};
// 0.9.15 · Gram · ayar hücresi ve formdaki Gram kutusu
AH.gramHucre=function(r){if(r.gram==null)return '<td class="nw soluk" style="text-align:right">—</td>';var adb=r.birim=='adet'&&r.miktar?r3(r.gram/r.miktar):null;
 return '<td class="nw ah-grh" style="text-align:right"'+(r.gramStd?' title="Gram girilmedi; türün standart ağırlığıyla gösteriliyor (adet başı '+sayi(adb)+' gr). Düzeltmek için satırı düzenle."':adb?' title="Adet başı '+sayi(adb)+' gr"':'')+'>'+(r.gramStd?'≈ ':'')+sayi(r.gram)+' gr<small class="soluk">'+(r.ayar?r.ayar+' ayar':'')+(r.has!=null?' · has '+sayi(r.has)+' gr':'')+'</small></td>'};
AH.gramGiris=function(o){var d=AH.tur(o.tur)||AH.TUR[0],g=AH.gramOf(o),ad=d[2]=='adet',ay=AH.AYARLI[o.tur]&&AH.MILYEM[+o.ayar]?+o.ayar:22;
 var aopt=[24,22,18,14].map(function(a){return '<option value="'+a+'"'+(a==ay?' selected':'')+'>'+a+' ayar</option>'}).join('');
 return '<div class="ah-grg"><input type="text" id="ahEGr" inputmode="decimal" aria-label="Gram (toplam ağırlık)" title="Toplam ağırlık: adet başı ağırlık × adet" placeholder="Gram" class="gg-tin" data-el="'+(+o.gram>0?1:0)+'" oninput="this.setAttribute(\'data-el\',\'1\')"'+(ad?'':' hidden')+' value="'+E(ad&&g.gram?String(g.gram).replace('.',','):'')+'">'+
  '<select id="ahEAy" aria-label="Ayar"'+(AH.AYARLI[o.tur]?'':' hidden')+'>'+aopt+'</select><small id="ahEAn" class="soluk">'+E(AH.ayarNot(d[0]))+'</small></div>'};
AH.ayarNot=function(tur){if(AH.AYARLI[tur])return '';var a=AH.AYAR[tur],s=AH.STD[tur];return (a?a+' ayar':'')+(s?' · adet başı ≈ '+sayi(s)+' gr':'')};
// Tür değişince: Gram kutusu yalnız adetli türde görünür ve standart ağırlık × adetle dolar; ayar seçimi yalnız Bilezik/Takı'da
AH.formTur=function(){var tu=document.getElementById('ahETu'),gr=document.getElementById('ahEGr'),ay=document.getElementById('ahEAy'),an=document.getElementById('ahEAn'),mi=document.getElementById('ahEMi');if(!tu||!gr)return;
 var d=AH.tur(tu.value),ad=!!d&&d[2]=='adet';gr.hidden=!ad;if(ay)ay.hidden=!AH.AYARLI[tu.value];if(an)an.textContent=AH.ayarNot(tu.value);
 var m=AH.miktarOku(mi&&mi.value,'adet'),s=AH.STD[tu.value];gr.value=ad&&m&&s?String(r3(s*m)).replace('.',','):'';gr.setAttribute('data-el','0');if(mi)mi.setAttribute('data-once',m||'')};
// Adet değişince gram, adet başı ağırlık korunarak ölçeklenir (adet başı = kutudaki gram ÷ önceki adet; kutu boşsa standart)
AH.formMiktar=function(){var tu=document.getElementById('ahETu'),gr=document.getElementById('ahEGr'),mi=document.getElementById('ahEMi');if(!tu||!gr||!mi)return;var d=AH.tur(tu.value);if(!d||d[2]!='adet')return;
 var m=AH.miktarOku(mi.value,'adet'),m0=+mi.getAttribute('data-once')||0,g0=AH.miktarOku(gr.value,'gram'),adb=g0&&m0?g0/m0:AH.STD[tu.value];if(!m)return;
 if(adb)gr.value=String(r3(adb*m)).replace('.',',');mi.setAttribute('data-once',m)};
AH.cizYenile=function(){if(typeof pg!='undefined'&&pg=='altin'){AH._sessiz=true;ORV.yenile();AH._sessiz=false}};
// tur verilirse (tür satırındaki +) form o türle açılır ve o türün alımlarının altına yerleşir
AH.yeniAc=function(tur){AH.ui.yeni=tur&&AH.tur(tur)?tur:true;AH.ui.edit=null;AH.cizYenile();var e=document.getElementById('ahEMi');if(e)e.focus()};
AH.duzenle=function(id){AH.ui.edit=id;AH.ui.yeni=false;AH.cizYenile();var e=document.getElementById('ahEMi');if(e)e.focus()};
AH.vazgec=function(){AH.ui.edit=null;AH.ui.yeni=false;AH.cizYenile()};
// Gram yalnız kullanıcı kutuya dokunduysa ya da kayıtta zaten gram varsa gönderilir; dokunulmamış ön dolu değer veriye yazılmaz (standart ağırlık adetle birlikte değişir)
AH.oku=function(){var g=function(id){var e=document.getElementById(id);return e?e.value:''};var ge=document.getElementById('ahEGr');return{tur:g('ahETu'),miktar:g('ahEMi'),gram:ge&&ge.getAttribute('data-el')=='1'?ge.value:'',ayar:g('ahEAy'),alis:g('ahEAl'),tarih:g('ahETa'),not:g('ahENo')}};
AH.kaydet=function(){var ed=document.getElementById('ahEd'),id=ed&&ed.getAttribute('data-id'),o=AH.oku(),k=id?AH.guncelle(id,o):AH.ekle(o);if(!k)return;
 var d=AH.tur(k.tur);toast((id?'Güncellendi: ':'Eklendi: ')+d[1]+' · '+sayi(k.miktar,d[2]=='adet'?0:3)+' '+(d[2]=='gram'?'gr':'adet'));AH.ui.edit=null;AH.ui.yeni=false;AH.cizYenile()};
AH.sil=function(){var ed=document.getElementById('ahEd'),id=ed&&ed.getAttribute('data-id'),k=AH.st().kalem.filter(function(x){return x.id==id})[0];if(!k)return;var d=AH.tur(k.tur)||['','Altın'];
 confirmBox('“'+E(d[1])+' · '+sayi(k.miktar)+'” silinsin mi?',function(){if(AH.silKayit(id))toast('Silindi');AH.ui.edit=null;AH.cizYenile()},'Sil')};
// 0.9.17 · Satırdaki çöp kutusu: yalnız o alım silinir (onay sorulur); aynı türün öteki alımları kalır
AH.silSor=function(id){var k=AH.st().kalem.filter(function(x){return x.id==id})[0];if(!k)return;var d=AH.tur(k.tur)||['','Altın','adet'];
 confirmBox('“'+E(d[1])+' · '+sayi(k.miktar)+' '+(d[2]=='gram'?'gr':'adet')+(k.tarih?' · '+AH.tarihYaz(k.tarih):'')+'” alımı silinsin mi? Aynı türün öteki alımları kalır.',function(){if(AH.silKayit(id))toast('Silindi');if(AH.ui.edit==id)AH.ui.edit=null;AH.cizYenile()},'Sil')};
ORV.sayfa('altin',{ciz:AH.sayfa,sonra:function(){var k=document.getElementById('ahKok');if(k&&GG.sayAnim)GG.sayAnim(k)},baslik:'Ailem › Altın Hesabım'});
})();
