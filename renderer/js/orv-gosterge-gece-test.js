// Orvane 0.9.72 · Gece küçük gösterge toparlama testleri (yalnız `electron . --smoke`; yalnız okur).
window.__gosGeceTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Gösterge (Gece): '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Gösterge (Gece): '+n,ok:false,m:e.message})}}
 var yd0=S.arayuz,kap=document.createElement('div');document.body.appendChild(kap);
 try{
  t('ORV.gsGit: kapalı yüz sayfaya gider, ayrıntı ayrı katman',function(){kap.innerHTML=ORV.gsGit('<b>x</b>','<i>d</i>','',"window.__gitTest=1",'Git');var c=kap.querySelector('.gs-c');return c&&c.getAttribute('onclick')=="window.__gitTest=1"&&kap.querySelector('.gs-d')&&kap.firstChild.hasAttribute('data-git')});
  t('Kapalı yüze tıklayınca git çalışır, ayrıntı açılmaz',function(){window.__gitTest=0;kap.querySelector('.gs-c').click();var ok=window.__gitTest==1&&!kap.firstChild.classList.contains('acik');delete window.__gitTest;return ok});
  var C={c:{harcanan:100,har:1000},e:{harcanan:50,har:500,aile:false}};
  t('Cep göstergesi: %10 harcandı, ayrıntıda iki kişi, OC.ac\'a gider',function(){var h=ORV.gsCepH(C);return /%10 harcandı/.test(h)&&/Çağlar/.test(h)&&/Kübra/.test(h)&&/OC\.ac\(&#39;c&#39;\)|OC\.ac\('c'\)/.test(h)});
  t('Cep göstergesi: harçlık yoksa boş (eski kart kalır)',ORV.gsCepH({c:{harcanan:0,har:0},e:{harcanan:0,har:0}})==='');
  S.arayuz='mevcut';ORV.ydUygula();
  t('Mevcut tema: Yatırım Birikim özeti eski şekilde (gösterge yok)',function(){var h=YT.birikimH();return !/gs-gt/.test(h)});
  S.arayuz='gece';ORV.ydUygula();
  t('Gece: Yatırım Birikim özeti küçük gösterge, Finans › Birikim\'e gider (kart varsa)',function(){var h=YT.birikimH();return h===''||(/gs-gt/.test(h)&&/ORV\.git\('birikim'\)/.test(h)&&/Toplam biriken/.test(h))});
 }finally{kap.remove();S.arayuz=yd0;ORV.ydUygula()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__gosGeceTest()}catch(e){y=[{n:'Gösterge (Gece): test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
