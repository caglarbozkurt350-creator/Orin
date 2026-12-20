// Orvane 0.9.125 · Bütçe: "Nasıl hesaplanır?" kapalı ve küçük; tablolar sığar (sabit yerleşim, yatay kaydırma yok). Geçici veri yok, yalnız yerleşim.
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var R=[];
 function t(n,c,m){var ok;try{ok=typeof c=='function'?c():c}catch(e){ok=false;m=e.message}R.push({n:'Bütçe sığma: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}
 try{var u=GG.ui,g0=u.gor,s0=u.sek;u.gor='sekmeli';u.sek='detay';ORV.git0('butce');
  var k=document.getElementById('oaKural');
  t('Kurallar varsayılan kapalı',function(){u.sek='pano';ORV.git0('butce');k=document.getElementById('oaKural');return k&&!k.open});
  t('Kurallar yazısı küçük',function(){return k&&parseFloat(getComputedStyle(k.querySelector('summary')).fontSize)<=12.5});
  u.sek='detay';ORV.git0('butce');
  var tb=document.querySelector('#ggKok .gg-tab'),ts=document.querySelector('#ggKok .gg-ts');
  t('Kayıt tablosu sabit yerleşim',function(){return tb&&getComputedStyle(tb).tableLayout=='fixed'});
  t('Kayıt tablosunda yatay taşma yok',function(){return !ts||ts.scrollWidth<=ts.clientWidth+1});
  u.gor=g0;u.sek=s0;ORV.git0('butce')}catch(e){t('test',false,e.stack)}
 return x.concat(R)})}})();
