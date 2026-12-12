// Orvane 0.9.64 · Küçük gösterge testleri (yalnız `electron . --smoke`, geçici veri klasöründe). Sayfaya geçici öğe ekler, sonunda siler; veriye dokunmaz.
window.__gosTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Gösterge: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Gösterge: '+n,ok:false,m:e.message})}}
 var kural='';[].forEach.call(document.styleSheets,function(sh){try{[].forEach.call(sh.cssRules,function(x){if(x.selectorText)kural+=x.selectorText+'{'+x.style.cssText+'}\n'})}catch(e){}});
 var kap=document.createElement('div');kap.id='gosTestKap';document.body.appendChild(kap);
 try{
  t('ORV.gs işaretlemesi: odaklanır, ayrıntı ayrı katmanda',function(){kap.innerHTML=ORV.gs('<span>a</span>','<span>b</span>');var g=kap.firstChild;return g.classList.contains('gs')&&g.tabIndex==0&&g.querySelector('.gs-c')&&g.querySelector('.gs-d')});
  t('Dokununca açılır',function(){var g=kap.firstChild;g.click();return g.classList.contains('acik')&&g.getAttribute('aria-expanded')=='true'});
  t('İkinci dokunuş kapatır',function(){var g=kap.firstChild;g.click();return !g.classList.contains('acik')});
  t('Dışarı dokunuş kapatır',function(){var g=kap.firstChild;g.click();document.body.click();return !g.classList.contains('acik')});
  t('Esc kapatır',function(){var g=kap.firstChild;g.click();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return !g.classList.contains('acik')});
  t('Ayrıntının içine dokunmak kapatmaz',function(){var g=kap.firstChild;g.click();g.querySelector('.gs-d').click();var o=g.classList.contains('acik');ORV.gsKapat(null);return o});
  t('Ayrıntı üst katmanda (absolute) ve yerleşimi kaydırmaz',function(){return /\.gs-d\{[^}]*position:\s*absolute/.test(kural)&&/\.gs-d\{[^}]*z-index/.test(kural)});
  t('Hover, odak ve açık hâlde büyür; ayrıntı görünür',function(){return /\.gs:hover > \.gs-c/.test(kural)&&/\.gs:focus-within > \.gs-c/.test(kural)&&/\.gs\.acik > \.gs-d/.test(kural)});
  t('Hareketi azalt: büyüme yok, ayrıntı yalnız görünür',function(){return /html\.oh-az \.gs\.acik > \.gs-c\{[^}]*transform:\s*none/.test(kural)&&/html\.oh-az \.gs-d\{[^}]*transform:\s*none/.test(kural)});
  t('Süre Hareket dili ölçeğine bağlı (--t-uzun)',function(){return /--yd-t-gos:\s*var\(--t-uzun\)/.test(kural)||/--yd-t-gos/.test(kural)&&/--t-uzun/.test(kural)});
  t('Mini grafik: 2 noktadan azsa boş, yeterliyse svg',function(){return ORV.gsSpark([1])===''&&/<svg/.test(ORV.gsSpark([1,2,3]))});
  t('Tema: varsayılan Mevcut, html.yd yok',function(){return !('arayuz' in S)||S.arayuz!='gece'?!document.documentElement.classList.contains('yd'):true});
  t('Tema: Gece seçilince anında html.yd, Mevcut\'e dönünce kalkar',function(){var had='arayuz' in S,bk=S.arayuz;try{ORV.ydSec('gece');var a=document.documentElement.classList.contains('yd')&&S.arayuz=='gece';ORV.ydSec('mevcut');return a&&!document.documentElement.classList.contains('yd')&&S.arayuz=='mevcut'}finally{if(had)S.arayuz=bk;else delete S.arayuz;ORV.ydUygula();try{save()}catch(e){}}});
  t('Tema: geçersiz değer yok sayılır',function(){var o=S.arayuz;ORV.ydSec('xyz');return S.arayuz===o});
  t('Tema: Ayarlar › Görünüm\'de seçici var',function(){return /Arayüz teması/.test(P.tema())&&/ORV\.ydSec\('gece'\)/.test(P.tema())});
  t('Mevcut temada Anasayfa çubuğu gösterge kabuğu almaz',function(){var h=P.gun();return !/class="gs /.test(h)});
 }finally{kap.remove()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__gosTest()}catch(e){y=[{n:'Gösterge: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
