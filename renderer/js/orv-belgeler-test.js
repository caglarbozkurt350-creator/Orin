// Orvane 0.9.70 · Belgeler sayfa testleri (yalnız `electron . --smoke`, geçici veri klasörü). Dosya işlemleri main.js testlerinde.
window.__belgeTest=function(){return new Promise(function(done){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Belgeler sayfa: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Belgeler sayfa: '+n,ok:false,m:e.message})}}
 // 0.9.152: bağ güncelleme, tür sorusu, fatura önerisi (onaysız kayıt yok), pdfjs çizimi, izlenen sayfası
 function ek(){var f0=S.tasarruf,s0=S.sigortalar,sv=window.save,oku=window.api.belge.faturaOku,ham=window.api.belge;window.save=function(){};
  S.tasarruf={fatura:[{id:'t1',tur:'su',donem:'2030-01',tutar:1,dosya:{klasor:'Fatura',ad:'a.pdf'}}]};S.sigortalar=[{id:'s1',belge:[{klasor:'Fatura',ad:'a.pdf'}]}];
  var f=S.tasarruf.fatura[0],p=S.sigortalar[0];
  BEL.bagla('Fatura','a.pdf','Garanti','b.pdf');t('Bağ: dosya taşınınca yalnız bağ alanı değişir',f.dosya.klasor=='Garanti'&&f.dosya.ad=='b.pdf'&&p.belge[0].ad=='b.pdf'&&f.tutar===1);
  BEL.bagla('Garanti',null,'Ev');t('Bağ: klasör adı değişince taşınır',f.dosya.klasor=='Ev'&&p.belge[0].klasor=='Ev'&&f.dosya.ad=='b.pdf');
  BEL.sorAc([{yol:'x',ad:'deneme.pdf',boyut:1}]);var k=document.getElementById('blKopyala');
  t('Tür sorusu: tür seçilmeden Kopyala kapalı',!!k&&k.disabled);BEL.soruHep('Garanti');k=document.getElementById('blKopyala');t('Tür sorusu: hepsine aynı seçince açılır',!!k&&!k.disabled);BEL.soruVazgec();
  S.tasarruf={fatura:[]};BEL.ui.fq={liste:[{klasor:'Fatura',ad:'yok.pdf',hal:'form',alan:{tur:'su',donem:'2030-01'}}],i:0};BEL.ui.gor='fatura';
  var el=document.createElement('div');el.innerHTML=BEL.ciz();
  t('Fatura formu: okunan alan dolu, okunamayan boş ve işaretli',el.querySelector('#ftDonem').getAttribute('value')=='2030-01'&&el.querySelector('#ftTutar').getAttribute('value')==''&&/bos/.test(el.querySelector('#ftTutar').className)&&/Okunamadı/.test(el.textContent));
  t('Fatura formu: eksik zorunlu alanda Onayla kapalı; toplu kaydet yok',el.querySelector('#blOnay').disabled&&!/Hepsini kaydet/i.test(el.textContent));
  BEL.fatura.onayla();t('Fatura: tutarsız onay kayıt açmaz',S.tasarruf.fatura.length==0);
  var fn0=S.finans,fd0=FT.d;S.finans={kayit:[{id:'g1',tur:'gider',kalem:'Su',tutar:50,tarih:'2030-01-05'}]};
  var oneri=function(){S.tasarruf={fatura:[]};BEL.ui.fq={liste:[{klasor:'Fatura',ad:'yok.pdf',hal:'form',alan:{tur:'su',donem:'2030-02',tutar:60}}],i:0};BEL.ui.gor='fatura'};
  oneri();FT.d={id:'',bag:{tip:'gider',id:'g1'}};BEL.fatura.onayla(true);
  t('Fatura önerisi: önceki pencereden kalan bağ yeni faturaya geçmez',S.tasarruf.fatura.length==1&&!S.tasarruf.fatura[0].bag,JSON.stringify(S.tasarruf.fatura[0]));
  oneri();FT.d=null;var kap=document.createElement('div');kap.innerHTML=BEL.ciz();document.body.appendChild(kap);var ga=kap.querySelector('#ftGa');if(ga){ga.value='g1';ga.dispatchEvent(new Event('change',{bubbles:true}))}BEL.fatura.onayla(true);kap.remove();
  var gf=S.tasarruf.fatura[0]||{};t('Fatura önerisi: "Giderden al" gidere bağlar, ikinci gider yazılmaz',!!gf.bag&&gf.bag.id=='g1'&&gf.durum=='odendi'&&S.finans.kayit.length==1,JSON.stringify(gf));
  S.finans=fn0;if(fn0===undefined)delete S.finans;FT.d=fd0;
  BEL.ui.fq=null;BEL.ui.gor='ana';
  BEL.ui.izl=[{tur:'bordro',yol:'',durum:'secilmedi',yeni:[],bakilan:0},{tur:'fatura',yol:'x',durum:'bulundu',yeni:[{ad:'n.pdf',boyut:1,ts:0}],bakilan:0}];BEL.ui.izlTs=Date.now();
  t('Ana ekran: yeni dosya bildirimi',/1 yeni dosya var/.test(BEL.ciz()));BEL.ui.gor='izlenen';var iz=BEL.ciz();
  t('İzlenen sayfası: yalnız bakılır notu ve durumlar',/taşımaz, silmez/.test(iz)&&/Seçilmedi/.test(iz)&&/İncele/.test(iz));BEL.ui.gor='ana';BEL.ui.izl=null;BEL.ui.izlTs=0;
  window.save=sv;S.tasarruf=f0;S.sigortalar=s0;if(f0===undefined)delete S.tasarruf;if(s0===undefined)delete S.sigortalar;
  // pdfjs arayüzde yüklenip sayfa çizebiliyor mu (taranmış PDF yolu)
  var pdf='%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 100]/Contents 4 0 R>>endobj\n4 0 obj<</Length 22>>stream\n0 0 0 rg 10 10 50 50 re f\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
  return BEL.fatura.pdfCiz(new TextEncoder().encode(pdf),1,2).then(function(c){var d=c[0]&&c[0].getContext('2d').getImageData(60,140,1,1).data;t('PDF sayfası arayüzde resme çizilir',c.length==1&&c[0].width==400&&d[0]<40,c.length?c[0].width+' '+(d&&d[0]):'sayfa yok')},function(e){t('PDF sayfası arayüzde resme çizilir',false,e.message)})}
 var yd0=S.arayuz,yen=ORV.yenile;ORV.yenile=function(){};
 function bit(){S.arayuz=yd0;ORV.ydUygula();ORV.yenile=yen;done(R)}
 try{
  S.arayuz='mevcut';ORV.ydUygula();
  t('Mevcut temada menüde Belgeler (yeni) yok',!ORV.altBul('belgeler'));
  t('Mevcut temada sayfa Gece yönlendirmesi gösterir',/Gece/.test(BEL.ciz())&&!/bl-k/.test(BEL.ciz()));
  S.arayuz='gece';ORV.ydUygula();
  t('Gece\'de menüde Belgeler var',!!ORV.altBul('belgeler'));
  BEL.ui.veri=null;BEL.ui.hata='';BEL.yukle().then(function(){
   var h=BEL.ciz();
   t('Gece: başlangıç klasörleri ve Çöp Kutusu kartları',['Sağlık','Fatura','Garanti','Kimlik','Diğer','Çöp Kutusu'].every(function(k){return h.indexOf('data-k="'+k+'"')>=0}),h.slice(0,200));
   t('Gece: gizlilik notu ve kopya notu görünür',/Telefona yalnız adlar gider/.test(h)&&/aslı yerinde kalır/.test(h));
   t('Gece: ortak bırakma alanı, Dosya seç, İzlenen klasörler',/data-birak=""/.test(h)&&/Dosya seç/.test(h)&&/İzlenen klasörler/.test(h));
   t('Gece: Son yüklenenler ve Yeni not kalktı',!/Son yüklenenler|Yeni not/.test(h)&&!window.api.belge.notEkle&&!BEL.notEkle);
   t('Gece: durum.json\'a belge girmez',!JSON.stringify(S).match(/Belgeler\\|"belgeler"/));
   ek().then(function(){S.arayuz='mevcut';ORV.ydUygula();t('Mevcut\'e dönünce menüden kalkar',!ORV.altBul('belgeler'));bit()}).catch(function(e){t('Ek test hatası',false,e.message);bit()})
  }).catch(function(e){t('Test hatası',false,e.message);bit()})
 }catch(e){t('Test çöktü',false,e.message);bit()}})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__belgeTest().then(function(y){return x.concat(y)})})}})()
