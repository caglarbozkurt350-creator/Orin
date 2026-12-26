// Orvane 0.9.122 · Eş telefon özeti: araç/ev giderleri girer (ad, tutar, vade, gecikti, grup); bordro, şirket, sağlık girmez. Yalnız `--smoke`, geçici veri.
window.__esOzetTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Eş özeti: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Eş özeti: '+n,ok:false,m:e.message})}}
 var y={oa:JSON.stringify(S.orvA||null),fn:JSON.stringify(S.finans||null),br:JSON.stringify(S.bordro||null),sg:JSON.stringify(S.sigortalar||null)};
 var sv=window.save;window.save=function(){};
 function g(n){return VR.ekleGun(OA.bugunKey(),n)}
 try{
  S.orvA={};S.finans={kayit:[]};S.sigortalar=[{id:'p1',tur:'Kasko',urun:'POLICEISARET',sirket:'POLSIRKETISARET',bit:g(3),no:'POLNOISARET'}];
  S.bordro={aylar:[{ay:'2026-01',net:'BORDRONETISARET',ad:'BORDROISARET'}]};
  var a=OA.st();a.odeme=[{id:'k1',ad:'Deneme kira',tutar:5,tarih:g(2),odendi:false}];
  a.ilac=[{id:'i1',ad:'CAGLARILACISARET',kim:'cagla'}];
  a.varlik={arac:[{id:'v1',ad:'Deneme araç',ayrinti:'PLAKAISARET'}],ev:[{id:'v2',ad:'Deneme ev',ayrinti:'ADRESISARET'}],pol:{p1:{g:'arac',id:'v1'}}};
  a.odeme.push({id:'o1',ad:'MTV · Deneme araç',tutar:1250,tarih:g(-3),odendi:false,grup:'arac',varlikId:'v1',tur:'MTV',tekrar:'yillik'});
  a.odeme.push({id:'o2',ad:'Aidat · Deneme ev',tutar:900,tarih:g(5),odendi:false,grup:'ev',varlikId:'v2',tur:'Aidat'});
  a.odeme.push({id:'o3',ad:'Ödenmiş araç gideri',tutar:300,tarih:g(-9),odendi:true,grup:'arac',varlikId:'v1'});
  S.finans.kayit=[{id:'s1',tur:'gider',kim:'sirket',tutar:'111',kalem:'SIRKETISARET',tarih:OA.bugunKey()},{id:'br2026-12',tur:'gelir',kim:'cagla',tutar:'7777',kalem:'Maaş · BORDROAYISARET',not:'Bordrodan otomatik (Net Ödenen) BORDRONOTISARET',tarih:OA.bugunKey(),bakEk:'KASAISARET'},{id:'c1',tur:'gider',kim:'cagla',tutar:'20',kalem:'Market',tarih:OA.bugunKey()}];
  a.takvim=[{id:'t1',tur:'randevu',ad:'CAGLARRANDEVUISARET',kim:'cagla',kisi:'cagla',tarih:g(3),yer:'CAGLARHASTANEISARET'},{id:'t2',tur:'etkinlik',ad:'Deneme veli toplantısı',kim:'cagla',kisi:'aile',tarih:g(4)},{id:'t3',tur:'randevu',ad:'Deneme eş randevusu',kim:'kubra',kisi:'kubra',tarih:g(5)}];
  a.beslenme={not:'BESLENMENOTUISARET',dikkat:['SEKERDIKKATISARET'],por:{},su:0};
  a.tarifler=[{id:'tr1',ad:'Deneme tarif',mz:[{ad:'Un',m:100,b:'g',fiyat:'MALZEMEFIYATISARET'}],kisi:2,ogun:'a',yap:'Deneme yapılış',kcal:4321,plan:true,saglik:'TARIFSAGLIKISARET',not:'TARIFNOTUISARET',maliyet:'MALIYETISARET',bilinmeyen:'BILINMEYENISARET'}];
  t('Tarif eşe gider: yalnız id, ad, malzeme (ad, miktar, birim), kişi, öğün, yapılış; kayıt değişmez',function(){var once=JSON.stringify(a.tarifler),g=JSON.stringify(OAI.esOzet().aile.tarifler);return g==JSON.stringify([{id:'tr1',ad:'Deneme tarif',mz:[{ad:'Un',m:100,b:'g'}],kisi:2,ogun:'a',yap:'Deneme yapılış'}])&&JSON.stringify(a.tarifler)==once});
  var tk=(OAI.esOzet().aile.ortak.takvim||[]).map(function(x){return x.id}).join();
  t('Sağlık randevusu eşe gitmez; etkinlik ve eşin kendi randevusu kalır',tk=='t2,t3',tk);
  t('Çağlar’ın kendi özetinde randevu durur; kayıt değişmez',OAI.ortak().takvim.length==3&&OA.st().takvim.length==3);
  var ort=OAI.ortak(),od=ort.odeme||[],by=function(ad){return od.filter(function(o){return o.ad==ad})[0]};
  t('Araç gideri özette: ad, tutar, vade, geciken işareti, grup',function(){var m=by('MTV · Deneme araç');return m&&m.tutar==1250&&m.tarih==g(-3)&&m.gecikti==1&&m.grup=='arac'});
  t('Ev gideri özette: geciken değil, grup ev',function(){var m=by('Aidat · Deneme ev');return m&&m.tutar==900&&!m.gecikti&&m.grup=='ev'});
  t('Ödenmiş gider özete girmez; eski beklenen ödeme aynen (grupsuz)',function(){var k=by('Deneme kira');return !by('Ödenmiş araç gideri')&&k&&!k.grup&&!k.gecikti});
  t('Sıra: vadeye göre (geciken önce); en çok 20 kayıt',function(){var tr=od.map(function(o){return o.tarih});return tr.join()==tr.slice().sort().join()&&od.length<=20});
  var js=JSON.stringify(OAI.esOzet()),js2=JSON.stringify(OAI.ortak());
  ['CAGLARRANDEVUISARET','CAGLARHASTANEISARET','BESLENMENOTUISARET','SEKERDIKKATISARET','SIRKETISARET','BORDRONETISARET','BORDROISARET','CAGLARILACISARET','PLAKAISARET','ADRESISARET','POLICEISARET','POLSIRKETISARET','POLNOISARET','BORDROAYISARET','BORDRONOTISARET','KASAISARET','MALZEMEFIYATISARET','TARIFSAGLIKISARET','TARIFNOTUISARET','MALIYETISARET','BILINMEYENISARET'].forEach(function(m){
   t('Eşin özetine girmez: '+m,js.indexOf(m)<0&&(/RANDEVU|HASTANE/.test(m)||js2.indexOf(m)<0))});
  t('Bordro maaş kaydı eşe yalnız Maaş + net tutar + tarih gider',function(){var h=(OAI.esOzet().aile.ortak.hareket||[]).filter(function(x){return x[4]==7777})[0];return h&&h[0]==OA.bugunKey()&&h[1]==1&&h[2]=='Maaş'&&h[3]==''&&h[4]==7777});
  t('Şirket (kim:sirket) kaydı ortak blokta yok; kişisel kayıt var',function(){var h=(ort.hareket||[]).map(function(x){return x[2]}).join();return h.indexOf('SIRKETISARET')<0&&h.indexOf('Market')>=0});
 }catch(e){t('test',false,e.stack)}
 finally{window.save=sv;S.orvA=JSON.parse(y.oa)||{};if(y.fn!='null')S.finans=JSON.parse(y.fn);else delete S.finans;if(y.br!='null')S.bordro=JSON.parse(y.br);else delete S.bordro;if(y.sg!='null')S.sigortalar=JSON.parse(y.sg);else delete S.sigortalar}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__esOzetTest()}catch(e){y=[{n:'Eş özeti: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
