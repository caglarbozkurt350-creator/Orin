// Orvane 0.9.69 · Gece başlık testi (yalnız `electron . --smoke`).
window.__baslikTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Başlık: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Başlık: '+n,ok:false,m:e.message})}}
 var yd0=S.arayuz;
 try{
  S.arayuz='gece';ORV.ydUygula();var g=OA.aiBas('butce',true),s=OA.aiBas('saglik',true);
  t('Gece: Aile Bütçesi kendi adını söyler, Ailem şeridi yok',/<h1>Aile Bütçesi<\/h1>/.test(g)&&!/oa-tabs/.test(g)&&!/<h1>Ailem<\/h1>/.test(g));
  t('Gece: Ailem sayfaları (Sağlık) "Ailem" başlığını korur; kendi şeridi yok (0.9.74: kabuğun alt satırı tek şerit)',/<h1>Ailem<\/h1>/.test(s)&&!/oa-tabs/.test(s));
  S.arayuz='mevcut';ORV.ydUygula();var m=OA.aiBas('butce',true);
  t('Mevcut tema: Ailem başlığı; sayfa içi şerit yok (0.9.142: sol liste)',/<h1>Ailem<\/h1>/.test(m)&&!/oa-tabs/.test(m));
 }finally{S.arayuz=yd0;ORV.ydUygula()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__baslikTest()}catch(e){y=[{n:'Başlık: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
