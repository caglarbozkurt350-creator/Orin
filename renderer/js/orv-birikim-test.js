// Orvane 0.9.44 · Birikim testleri (yalnız `electron . --smoke`). Durum geçici kurulur, sonunda eski haline döner; iz bırakmaz.
window.__birikimTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Birikim: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Birikim: '+n,ok:false,m:e.message})}}
 var y={fn:S.finans?JSON.stringify(S.finans):null,a:S.orvA?JSON.stringify(S.orvA):null,ui:JSON.stringify(BRK.ui)},toast0=window.toast,yen=ORV.yenile;
 function bak(k){var b=OA.st().bak[k];return b?b.t:null}
 try{
  window.toast=function(){};ORV.yenile=function(){};
  var now=Date.now()-5000;delete S.finans;S.orvA={cep:{c:20,e:20},bak:{aile:{t:10000,ts:now,bts:now,kim:'test'}},odeme:[],hareket:[]};OA.st();fnS();
  var bugun=OA.bugunKey(),ay=bugun.slice(0,7),T0=JSON.stringify(OA.ayToplam(ay)),kayit0=fnS().kayit.length;
  var d=function(n){return new Date(new Date(bugun+'T12:00').getTime()-n*864e5).toISOString().slice(0,10)};

  t('Menü: Finans › Birikim, Bordro ile Yatırım arasında; sayfa kayıtlı',function(){var L=ORV.katBul('finans').alt.map(function(a){return a.id}),i=L.indexOf('birikim');return i>0&&L[i-1]=='bordro'&&L[i+1]=='yatirim'&&!!ORV.sayfalar.birikim&&!ORV.altBul('birikim').ust},function(){return ORV.katBul('finans').alt.map(function(a){return a.id}).join(',')});
  t('Boş durumda öneri metni var, kayıt oluşmaz',function(){var h=BRK.sayfa();return /Henüz birikim kartı yok/.test(h)&&/İhtiyaç/.test(h)&&/Tatil/.test(h)&&BRK.st().kart.length==0});

  var hedefTarih=(function(){var x=new Date(new Date(bugun+'T12:00').getTime()+180*864e5);return x.toISOString().slice(0,10)})();
  var k1=BRK.kartKaydet({ad:'Deneme kartı',simge:'ucak',renk:'mavi',hedef:'12.000',tarih:hedefTarih,ortak:true}).k,k2=BRK.kartKaydet({ad:'İkinci',hedef:5000}).k;
  t('Kart oluşur; ad ve hedef zorunlu, tarih isteğe bağlı',function(){return k1&&k2&&k1.hedef==12000&&k1.ortak&&!k2.ortak&&k2.tarih==''&&!!BRK.kartKaydet({ad:'',hedef:1}).hata&&!!BRK.kartKaydet({ad:'x',hedef:0}).hata&&!!BRK.kartKaydet({ad:'x',hedef:1,tarih:'2026-02-31'}).hata});

  var a1=BRK.aktar(k1.id,'ekle',3000,{tarih:d(40)}),a2=BRK.aktar(k1.id,'ekle','1.500,50',{tarih:bugun,not:'ilk'});
  t('Para ekle iç aktarımdır: gelir/gider kaydı yazılmaz, bakiyeler ve ay toplamı değişmez',function(){return a1.ok&&a2.ok&&fnS().kayit.length==kayit0&&JSON.stringify(OA.ayToplam(ay))==T0&&bak('aile')==10000});
  t('Kart bakiyesi hareketlerin toplamı',function(){return BRK.bakiye(k1.id)==4500.5});
  var H=BRK.hesap(k1,bugun);
  t('Kalan, yüzde, aylık gerekir ve tahmini bitiş hesaplanır',function(){return H.kalan==7499.5&&Math.abs(H.yuzde-37.504)<0.01&&H.ay>=5&&H.ay<=7&&H.aylik==Math.round(7499.5/H.ay*100)/100&&/^\d{4}-\d{2}$/.test(H.bitis)},function(){return JSON.stringify(H)});
  t('Hedef tarih yoksa aylık gerekir yok; ekleme yoksa bitiş yok',function(){var x=BRK.hesap(k2,bugun);return x.aylik==null&&x.bitis==null&&x.kalan==5000});
  t('Birikime aktarılan bu ayın net tutarı',function(){return BRK.ayNet(ay)==1500.5});
  t('Çekme bakiyeyi aşamaz',function(){return !!BRK.aktar(k1.id,'cek',5000).hata});
  var c1=BRK.aktar(k1.id,'cek',500);
  t('Karttan çekme bakiyeyi azaltır, ay neti düşer',function(){return c1.ok&&BRK.bakiye(k1.id)==4000.5&&BRK.ayNet(ay)==1000.5});

  var dz=BRK.duzelt(a2.h.id,{tutar:'2000',not:'yeni'},'test');
  t('Hareket düzeltilir; eski değer nota yazılır',function(){var h=BRK.st().har.filter(function(x){return x.id==a2.h.id})[0];return dz.ok&&h.t==2000&&/\[eski: 1\.500,5 ₺/.test(h.not)&&BRK.aciklama(h)=='yeni'},function(){return JSON.stringify(dz)});
  t('Bakiyeyi eksiye düşüren düzeltme ve silme reddedilir',function(){var e1=BRK.duzelt(c1.h.id,{tutar:'99999'}),e2=BRK.st().har;return !!e1.hata&&BRK.bakiye(k1.id)==4500});
  var s1=BRK.sil(c1.h.id,'test');
  t('Silinen hareket Silinenler’e gider, geri alınır',function(){var n=BRK.silinenler(k1.id).length,ok=s1.ok&&n==1&&BRK.bakiye(k1.id)==5000;var g=BRK.geriAl(BRK.silinenler(k1.id)[0].id);return ok&&g.ok&&BRK.bakiye(k1.id)==4500&&BRK.silinenler(k1.id).length==0});
  t('Hareketi olan kart kalıcı silinmez; boş kart onayla silinir',function(){return !!BRK.kartSil(k1.id).hata&&BRK.bosMu(k2.id)&&BRK.kartSil(k2.id).ok&&!BRK.kart(k2.id)});
  var k3=BRK.kartKaydet({ad:'Arşiv',hedef:100}).k;BRK.aktar(k3.id,'ekle',100);BRK.arsiv(k3.id,1);
  t('Arşivlenen karta para eklenmez, geri açılır',function(){var r=!!BRK.aktar(k3.id,'ekle',1).hata;BRK.arsiv(k3.id,0);var ok=r&&BRK.aktar(k3.id,'ekle',1).ok;BRK.arsiv(k3.id,1);return ok});

  // Telefon
  var ben=BRK.tel(false),es=BRK.tel(true);
  t('Telefon özeti: Çağlar’a aktif kartlar, eşe yalnız ortak kartlar; arşiv gitmez',function(){return ben&&ben.length==1&&ben[0].id==k1.id&&ben[0].bak==4500&&es&&es.length==1&&es[0].ortak==1&&!ben.some(function(x){return x.id==k3.id})},function(){return JSON.stringify(ben)});
  var kOz=BRK.kartKaydet({ad:'Özel',hedef:1000}).k;
  t('Ortak olmayan kart eşin özetine gitmez',function(){return BRK.tel(true).every(function(x){return x.id!=kOz.id})&&BRK.tel(false).some(function(x){return x.id==kOz.id})});
  var ev1={id:'tst1',tur:'birikim_ekle',veri:{kart:k1.id,tutar:'250',not:'telefondan'},ts:Date.now()};
  t('Çağlar’ın telefonu para ekler; aynı olay ikinci kez işlenmez',function(){var r=BRK.olay(ev1,'ben'),r2=BRK.olay(ev1,'ben');return r&&r2&&BRK.bakiye(k1.id)==4750&&BRK.st().har.filter(function(h){return h.kaynak=='telefon'}).length==1});
  t('Eş yalnız ortak karta para ekler',function(){var a=OAI.uygula({id:'tst2',tur:'birikim_ekle',veri:{kart:kOz.id,tutar:'10'},ts:Date.now()},'es'),b=OAI.uygula({id:'tst3',tur:'birikim_ekle',veri:{kart:k1.id,tutar:'10'},ts:Date.now()},'es');return !a&&b&&BRK.bakiye(kOz.id)==0&&BRK.bakiye(k1.id)==4760&&!!OAI.ES_TUR.birikim_ekle});
  t('Gelir ve ay toplamı hiçbir adımda değişmedi',function(){return JSON.stringify(OA.ayToplam(ay))==T0&&fnS().kayit.length==kayit0&&bak('aile')==10000});
  t('Bütçe sayfasında (Özet) “Birikime aktarılan” satırı',function(){GG.ui.gor='sekmeli';GG.ui.sek='pano';GG.ui.ay=null;var h=OA.butce();return /Birikime aktarılan/.test(h)&&/brk-butce/.test(h)});

  // Ekran
  t('Masaüstü ekranı ve pencereler açılır',function(){BRK.ui.kart=null;BRK.ui.suz='aktif';var h=BRK.sayfa(),ok=/brk-kart/.test(h)&&/Toplam biriken/.test(h);BRK.ui.kart=k1.id;var dh=BRK.sayfa();ok=ok&&/Hareket geçmişi/.test(dh)&&/Para ekleme/.test(dh);BRK.ui.kart=null;
   BRK.kartDlg();BRK.kartDlg(k1.id);BRK.aktarDlg(k1.id,'ekle');BRK.aktarDlg(k1.id,'cek');BRK.duzeltDlg(a1.h.id);BRK.silOnay(a1.h.id);BRK.arsivOnay(k1.id);var ov=document.getElementById('ov'),v=ov&&/Hareket|arşiv/i.test(ov.innerHTML);OA.dlgKapat();return ok&&v});
  t('Telefondan tarihsiz aktarım yerel güne yazılır (gece yarısından hemen sonra)',function(){var d=new Date(),ts=new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,0,1).getTime();BRK.olay({id:'tstgece',tur:'birikim_ekle',veri:{kart:k1.id,tutar:'1'},ts:ts},'ben');var h=BRK.st().har.filter(function(x){return x.id=='bttstgece'})[0];return h&&h.tarih===OA.bugunKey()});
 }catch(e){t('test',false,e.stack)}
 finally{window.toast=toast0;ORV.yenile=yen;BRK.ui=JSON.parse(y.ui);if(y.a)S.orvA=JSON.parse(y.a);else delete S.orvA;if(y.fn)S.finans=JSON.parse(y.fn);else delete S.finans}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__birikimTest()}catch(e){y=[{n:'Birikim: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
// Ekran görüntüsü (yalnız smoke, geçici veri klasörü): boş durum, kartlar, kart ayrıntısı. Kayıtlar deneme içindir ve klasörle silinir.
(function(){var sr=window.__smokeRoutes,sg=window.__smokeGo;window.__smokeRoutes=function(){return sr().concat([['orvbrk','bos',''],['orvbrk','bos',''],['orvbrk','liste',''],['orvbrk','liste',''],['orvbrk','detay',''],['orvbrk','detay','']])};
 window.__smokeGo=function(r){if(r[0]!='orvbrk')return sg(r);try{var b=BRK.st();BRK.ui.kart=null;BRK.ui.suz='aktif';
  if(r[1]=='bos'){b.kart=[];b.har=[];b.cop=[]}
  else if(!b.kart.length){var g=OA.bugunKey(),ileri=new Date(Date.now()+200*864e5).toISOString().slice(0,10),eski=new Date(Date.now()-50*864e5).toISOString().slice(0,10);
   var k1=BRK.kartKaydet({ad:'Deneme A',simge:'ucak',renk:'mavi',hedef:20000,tarih:ileri,ortak:true}).k,k2=BRK.kartKaydet({ad:'Deneme B',simge:'kamera',renk:'altin',hedef:8000}).k;BRK.kartKaydet({ad:'Deneme C',simge:'ev',renk:'mor',hedef:5000});
   BRK.aktar(k1.id,'ekle',4000,{tarih:eski});BRK.aktar(k1.id,'ekle',1500,{tarih:g,kaynak:'telefon'});BRK.aktar(k1.id,'cek',300,{tarih:g});BRK.aktar(k2.id,'ekle',8000,{tarih:eski})}
  if(r[1]=='detay')BRK.ui.kart=b.kart[0]&&b.kart[0].id;
  ORV.git0('birikim');ORV.yenile();return new Promise(function(res){setTimeout(function(){res({})},400)})}catch(e){return {error:e.message}}}})();
