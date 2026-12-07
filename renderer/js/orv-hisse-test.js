// Orvane 0.9.32 · Yatırım › Piyasa: kullanıcının eklediği hisseler (yalnız smoke; geçici veri klasöründe, ağ yok).
// Ana süreç çağrıları sahte yanıtla değiştirilir; deneme kodları (DNM1, DNM2) yalnız bu geçici oturumda kalır, sonunda liste eski hâline döner.
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return hisseTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Hisse testi çöktü',ok:false,m:String(e&&e.stack||e)}])})})};
function hisseTest(){var R=[],t=function(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}};
 var w=function(ms){return new Promise(function(r){setTimeout(r,ms||30)})},p=fnS().piyasa,eski=Array.isArray(p.hisseler)?p.hisseler.slice():undefined,api={},og0=p.otoGizli,oto0=YT.oto,hs0=YT.hs,cb=window.confirmBox,yanit=null,istek=[];
 var q=function(s){return document.querySelector(s)},ara=function(s){var i=q('#ytHisseQ');i.value=s;YT.ara.q=s;YT.hisseAra();return w(40)};
 api.hisseBul=function(s){istek.push(s);return Promise.resolve(yanit)};
 api.hisseler=function(o){return Promise.resolve({ok:true,v:{bas:{'DNM1.IS':{v:10,d:'2026-01-02',k:'Yahoo Finance (DNM1)'}},bugun:{'DNM1.IS':{v:15,gunluk:2,d:'2026-12-07',k:'Yahoo Finance (DNM1)'},'DNM2.IS':null}}})};
 var bitir=function(){YT._pa=null;YT.oto=oto0;if(og0===undefined)delete p.otoGizli;else p.otoGizli=og0;YT.hs=hs0;YT.ara={yuk:false,liste:null,uyari:'',q:''};window.confirmBox=cb;if(eski===undefined)delete p.hisseler;else p.hisseler=eski;ORV.git0('anasayfa')};
 YT._pa=api;p.hisseler=[];YT.hs=null;ORV.git0('yatirim');
 t('Piyasa: “Hisse ekle” alanı var; hisse yokken çip yok, hazır araçların çıkarma düğmesi yok',!!q('#ytHisseQ')&&!document.querySelector('#ct .yt-cip')&&!document.querySelector('#ct .yt-t button'));
 yanit={ok:true,v:{tam:{kod:'DNM1.IS',ad:'Deneme Bir'}}};
 return ara('dnm1').then(function(){
  t('Kod yazınca eklenir, kalıcı listeye girer, çip görünür',p.hisseler.length==1&&p.hisseler[0].kod=='DNM1.IS'&&document.querySelectorAll('#ct .yt-cip').length==1&&istek[0]=='dnm1',JSON.stringify(p.hisseler));return w(40)}).then(function(){
  var sat=[].filter.call(document.querySelectorAll('#ct .yt-t tbody tr'),function(r){return r.querySelector('b').textContent=='DNM1'})[0],gr=[].filter.call(document.querySelectorAll('#ct .yt-gr .yt-gs:not(.yt-gb)'),function(r){return r.querySelector('b').textContent=='DNM1'})[0];
  t('Hisse tabloya ve kazanç grafiğine girer: yılbaşı 10, bugün 15 → +50 %, +50.000 ₺; günlük +2,0 %',!!sat&&/10,00 ₺/.test(sat.textContent)&&/15,00 ₺/.test(sat.textContent)&&/günlük \+2,0 %/.test(sat.textContent)&&/\+50\.000,00 ₺/.test(sat.textContent)&&/\+50,0 %/.test(sat.textContent)&&!!gr&&/\+50,0 %/.test(gr.textContent),sat&&sat.textContent);
  yanit={ok:true,v:{tam:{kod:'DNM1.IS',ad:'Deneme Bir'}}};return ara('DNM1')}).then(function(){
  t('Aynı hisse ikinci kez eklenmez',p.hisseler.length==1&&/zaten listede/.test(YT.ara.uyari));
  yanit={ok:true,v:{liste:[]}};return ara('olmayan şirket')}).then(function(){
  t('Bulunamazsa “Bulunamadı” uyarısı, listeye eklenmez',p.hisseler.length==1&&/Bulunamadı/.test((q('#ct .yt-huy')||{}).textContent||''));
  yanit={ok:false,err:'bağlantı yok'};return ara('DNM3')}).then(function(){
  t('Ağ hatasında eklenmez, uyarı çıkar',p.hisseler.length==1&&/Aranamadı/.test(YT.ara.uyari));
  yanit={ok:true,v:{liste:[{kod:'DNM2.IS',ad:'Deneme İki'},{kod:'DNM9.IS',ad:'Deneme Dokuz'}]}};return ara('deneme')}).then(function(){
  var s=document.querySelectorAll('#ct .yt-hsb');t('Adla aramada sonuçlar listelenir, seçilen eklenir',s.length==2&&p.hisseler.length==1);if(s[0])s[0].click();return w(40)}).then(function(){
  t('Seçilen hisse eklendi',p.hisseler.map(function(h){return h.kod}).join(',')=='DNM1.IS,DNM2.IS'&&!document.querySelector('#ct .yt-hsb'));
  var sat=[].filter.call(document.querySelectorAll('#ct .yt-t tbody tr'),function(r){return r.querySelector('b').textContent=='DNM2'})[0];
  t('Verisi alınamayan hisse “—”; tahmini değer yok',!!sat&&[].slice.call(sat.querySelectorAll('td')).slice(1).every(function(c){return /^—/.test(c.textContent.trim())}),sat&&sat.textContent);
  var sor=0;window.confirmBox=function(m,fn){sor++;if(/DNM2/.test(m))fn()};var bt=[].filter.call(document.querySelectorAll('#ct .yt-cip button'),function(b){return /DNM2/.test(b.getAttribute('aria-label'))})[0];if(bt)bt.click();
  t('Çıkarmadan önce onay sorulur; yalnız o hisse çıkar',sor==1&&p.hisseler.map(function(h){return h.kod}).join(',')=='DNM1.IS'&&document.querySelectorAll('#ct .yt-cip').length==1);
  window.confirmBox=function(m,fn){sor++};var b1=q('#ct .yt-cip button');if(b1)b1.click();
  t('Onay verilmezse hisse kalır',sor==2&&p.hisseler.length==1);
  t('Hazır araçlar yerinde (altın, gümüş, BIST 100, dolar, euro, TÜFE)',['Gram altın','Gram gümüş','BIST 100','Dolar','Euro','Enflasyon (TÜFE)'].every(function(ad){return [].some.call(document.querySelectorAll('#ct .yt-t tbody td:first-child b'),function(b){return b.textContent==ad})}));
  var gun=new Date().toISOString().slice(0,10),ol=function(k,y){return {kod:k,ad:'Deneme '+k,yuzde:y,bas:{v:10,d:'2026-01-02'},bugun:{v:10*(1+y/100),gunluk:1,d:gun}}};
  api.otomatik=function(){return Promise.resolve({ok:true,v:{gun:gun,liste:[ol('DNM1.IS',90),ol('DNM5.IS',80),ol('DNM6.IS',70)],sayi:100,toplam:100,tamam:true}})};
  YT.oto={veri:null,yuk:false,hata:''};delete p.otoGizli;YT.otoYukle();return w(40)}).then(function(){
  var ot=[].filter.call(document.querySelectorAll('#ct .yt-t tbody tr'),function(r){return !!r.querySelector('.yt-oto')}).map(function(r){return r.querySelector('b').textContent});
  t('Otomatik: en çok kazandıranlar “Otomatik” etiketiyle tabloda ve grafikte; listende olan tekrar gelmez',ot.join(',')=='DNM5,DNM6'&&document.querySelectorAll('#ct .yt-gr .yt-oto').length==2,ot.join(','));
  t('Otomatik hisseler kalıcı listeye yazılmaz',p.hisseler.map(function(h){return h.kod}).join(',')=='DNM1.IS');
  var b=[].filter.call(document.querySelectorAll('#ct .yt-sabit'),function(x){return /DNM5/.test(x.getAttribute('aria-label'))})[0];if(b)b.click();return w(40)}).then(function(){
  var sat=[].filter.call(document.querySelectorAll('#ct .yt-t tbody tr'),function(r){return r.querySelector('b').textContent=='DNM5'})[0];
  t('“Listeme ekle” sabitler: listeye girer, Otomatik etiketi kalkar, verisi görünür',p.hisseler.map(function(h){return h.kod}).join(',')=='DNM1.IS,DNM5.IS'&&!!sat&&!sat.querySelector('.yt-oto')&&/\+80,0 %/.test(sat.textContent),sat&&sat.textContent);
  YT.otoTog();
  t('Gizle: otomatik satırlar kalkar, tercih saklanır; sabitlenen kalır',p.otoGizli===true&&!document.querySelector('#ct .yt-t .yt-oto')&&/Otomatik liste gizli/.test(q('#ytHisse').textContent)&&p.hisseler.length==2);
  ORV.git0('ayarlar');var sw=document.querySelector('#ct [aria-label="Otomatik hisseleri göster veya gizle"]');
  t('Ayarlar’da aç/kapa var ve durumu doğru',!!sw&&sw.getAttribute('aria-checked')=='false');if(sw)sw.click();
  t('Ayarlar’dan yeniden açılır (varsayılan açık)',p.otoGizli===undefined&&YT.otoAcik());
  bitir();return R},function(e){bitir();throw e})}
})();
