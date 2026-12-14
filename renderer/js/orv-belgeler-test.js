// Orvane 0.9.70 · Belgeler sayfa testleri (yalnız `electron . --smoke`, geçici veri klasörü). Dosya işlemleri main.js testlerinde.
window.__belgeTest=function(){return new Promise(function(done){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Belgeler sayfa: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Belgeler sayfa: '+n,ok:false,m:e.message})}}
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
   t('Gece: gizlilik notu ve kopya notu görünür',/telefona yalnız klasör ve dosya adları gider/.test(h)&&/özgün dosyaya dokunulmaz/.test(h));
   t('Gece: durum.json\'a belge girmez',!JSON.stringify(S).match(/Belgeler\\|"belgeler"/));
   S.arayuz='mevcut';ORV.ydUygula();t('Mevcut\'e dönünce menüden kalkar',!ORV.altBul('belgeler'));bit()
  }).catch(function(e){t('Test hatası',false,e.message);bit()})
 }catch(e){t('Test çöktü',false,e.message);bit()}})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__belgeTest().then(function(y){return x.concat(y)})})}})()
