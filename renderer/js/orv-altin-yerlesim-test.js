// Orvane 0.9.17 · Altın Hesabım ve FuzulEv yerleşim testleri (yalnız smoke). Pencere içerik genişliği 1024 / 1280 / 1440 px yapılır;
// her genişlikte sayfa ve tablo kapsayıcıları yatay kaymamalı (sekme program içinde kalır). Uydurma veri; durum ve pencere boyutu sonunda geri alınır.
window.__altinYerlesimTest=function(){var R=[],t=function(n,ok,m){R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})};
 var api=window.api;if(!api||!api.smoke||!api.smoke.boyut||!INFO.smoke)return Promise.resolve(R);
 var bekle=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
 var y={a:S.orvA?JSON.stringify(S.orvA):null,fn:S.finans?JSON.stringify(S.finans):null,ah:JSON.stringify(AH.ui),fe:JSON.stringify(FE.ui),ag:AH._ag,pg:typeof pg!='undefined'?pg:null},W0=window.outerWidth,w0=window.innerWidth,h0=window.innerHeight;
 // Taşma ölçümü: belge, içerik alanı ve sayfadaki her tablo kapsayıcısı (gg-ts) kendi genişliğine sığmalı
 var olc=function(ad,kok){var bad=[],de=document.documentElement,c=document.getElementById('ct');
  if(de.scrollWidth>window.innerWidth+1)bad.push(ad+': belge '+de.scrollWidth+'>'+window.innerWidth);
  if(c&&c.scrollWidth>c.clientWidth+1)bad.push(ad+': içerik +'+(c.scrollWidth-c.clientWidth));
  [].forEach.call(document.querySelectorAll(kok+' .gg-ts'),function(x,i){if(x.scrollWidth>x.clientWidth+1){var tb=x.querySelector('table');bad.push(ad+': tablo '+(i+1)+' ('+(tb?tb.className:'')+') +'+(x.scrollWidth-x.clientWidth))}});
  var k=document.querySelector(kok);if(k&&k.scrollWidth>k.clientWidth+1)bad.push(ad+': sayfa +'+(k.scrollWidth-k.clientWidth));return bad};
 var p=Promise.resolve();
 try{
  // Uydurma veri: aynı türden birden çok alım (farklı tarih ve fiyat), uzun notlar, bilezik ve takı
  var a=OA.st();a.altin={kalem:[{id:'ay1',tur:'gram',miktar:25,alis:90000,tarih:'2025-03-10',not:'Düğün takısından bozdurulan gram altınlar',ts:1},{id:'ay2',tur:'gram',miktar:10.5,alis:42000,tarih:'2025-09-01',ts:2},{id:'ay3',tur:'gram',miktar:5,alis:24000,tarih:'2026-06-15',ts:3},
   {id:'ay4',tur:'ceyrek',miktar:6,ts:4},{id:'ay5',tur:'ceyrek',miktar:4,gram:7.2,alis:26000,tarih:'2025-11-20',not:'Kuyumcudan',ts:5},{id:'ay6',tur:'cumhuriyet',miktar:2,alis:60000,tarih:'2024-09-02',ts:6},{id:'ay7',tur:'bilezik',miktar:42.35,ayar:22,alis:150000,tarih:'2025-01-05',not:'Burma bilezik çifti',ts:7},{id:'ay8',tur:'taki',miktar:6.1,ayar:14,ts:8}],
   fiyat:AH.fiyatOku({ham:{GRA:{Buying:4100,Selling:4150,Change:0.8},HAS:{Buying:4080,Selling:4120,Change:0.8},YIA:{Buying:3800,Selling:3950,Change:0.7},'14AYARALTIN':{Buying:2300,Selling:2450,Change:0.3},CEYREKALTIN:{Buying:6700,Selling:6850,Change:-0.4},YARIMALTIN:{Buying:13400,Selling:13700,Change:-0.4},TAMALTIN:{Buying:26800,Selling:27300,Change:-0.4},CUMHURIYETALTINI:{Buying:27500,Selling:27900,Change:0.2}},kaynak:'Truncgil',tarih:'örnek',alindi:Date.now()})};
  (function(){var d=new Date(),x=new Date(d.getFullYear(),d.getMonth()-1,1),son=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'),tf={'2025-03':100,'2025-09':110,'2026-06':124,'2025-11':114,'2024-09':88,'2025-01':95};tf[son]=131;
   AH._ag=AH.agOku({tufe:tf,kur:{'2025-03-10':{usd:36.5,eur:39.6,d:'2025-03-10'},'2025-09-01':{usd:41,eur:48,d:'2025-09-01'},'2026-06-15':{usd:41.5,eur:48.5,d:'2026-06-15'},'2025-11-20':{usd:42,eur:48.6,d:'2025-11-20'},'2024-09-02':{usd:34,eur:37.6,d:'2024-09-02'},'2025-01-05':{usd:35.3,eur:36.5,d:'2025-01-03'}},bugun:{usd:42.4,eur:49.1,d:OA.bugunKey()}})})();
  var b=OA.bugunKey(),p2=function(n){return String(n).padStart(2,'0')},ek=function(m,g){var x=new Date(+b.slice(0,4),+b.slice(5,7)-1+m,g);return x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate())};
  a.fuzulev={};FE.iceUygula({soz:{plan:'Örnek Esnek Plan',planKod:'ORN-01',sozNo:'000-TEST',tarih:ek(-4,10),kampanya:'Örnek',finTur:'Konut',bedel:240000,orgUcret:18000,pesinat:0,taksitSay:12,teslimat:6,durum:'Kesin Kayıt'},
   taksit:[1,2,3,4,5,6,7,8,9,10,11,12].map(function(i){return{no:i,tur:i<6?'Tasarruf':i==6?'Tahsisat':'Finansman',vade:ek(i-5,10),tutar:i<4?null:i<6?15000:i==6?30000:20000,odendi:i<4}})});
  AH.ui={edit:null,yeni:false};FE.ui={suz:'tum',edit:null,yeni:false};
 }catch(e){t('Yerleşim: test verisi kurulamadı',false,e.stack);return Promise.resolve(R)}
 [1024,1280,1440].forEach(function(w){p=p.then(function(){return api.smoke.boyut(w,820)}).then(function(){return new Promise(function(ok){var n=0,k=function(){if(Math.abs(window.innerWidth-w)<=2||++n>100)ok();else setTimeout(k,50)};k()})}).then(function(){var bad=[];
   if(Math.abs(window.innerWidth-w)>2)bad.push('pencere '+window.innerWidth+' px oldu');
   ORV.git0('altin');return bekle(250).then(function(){bad=bad.concat(olc('Altın Hesabım','#ahKok'));
    // Satır düzenleme açıkken de sığmalı (yeni alım ve var olan alımı düzelt)
    AH.yeniAc();return bekle(80)}).then(function(){bad=bad.concat(olc('Altın · yeni alım formu','#ahKok'));AH.duzenle('ay7');return bekle(80)}).then(function(){bad=bad.concat(olc('Altın · düzenleme','#ahKok'));AH.vazgec();
    ORV.git0('fuzulev');return bekle(250)}).then(function(){bad=bad.concat(olc('FuzulEv','.fe'));var t1=FE.st().taksit[0];if(t1){FE.duzenle(t1.id);return bekle(80).then(function(){bad=bad.concat(olc('FuzulEv · düzenleme','.fe'));FE.vazgec()})}}).then(function(){
    t('Yerleşim ('+w+' px): Altın Hesabım ve FuzulEv yatay kaymaz, tablolar sığar',bad.length==0,bad.slice(0,6).join(' ; '))})})});
 return p.then(null,function(e){t('Yerleşim testi',false,e&&e.stack||e)}).then(function(){
  if(y.a)S.orvA=JSON.parse(y.a);else delete S.orvA;if(y.fn)S.finans=JSON.parse(y.fn);else delete S.finans;AH.ui=JSON.parse(y.ah);FE.ui=JSON.parse(y.fe);AH._ag=y.ag;
  return api.smoke.boyut(w0,h0)}).then(function(){try{ORV.git0(y.pg&&ORV.sayfalar[y.pg]?y.pg:'altin')}catch(e){}return R},function(){return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__altinYerlesimTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Yerleşim testi çöktü',ok:false,m:String(e)}])})})}})();
