// Orvane 0.9.74 · Gece tek alt şerit testleri (yalnız `electron . --smoke`; yalnız okur).
window.__sekmeGeceTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Alt şerit (Gece): '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Alt şerit (Gece): '+n,ok:false,m:e.message})}}
 var yd0=S.arayuz;
 try{
  var T=OA.AILE_TABS,ISEK=[['ozet','Özet'],['gunluk','Günlük']];
  S.arayuz='gece';ORV.ydUygula();
  t('Gece: Ailem sayfa başlığı kendi şeridini çizmez (her sayfa)',function(){var kot=T.filter(function(x){return /oa-tabs|OA\.aiGit/.test(OA.aiBas(x[0],true))}).map(function(x){return x[0]});return !kot.length||'şerit var: '+kot});
  t('Gece: İş Günleri şeridi (OB.isGit) çizilmez',OA.sekmeler(ISEK,'ozet','OB.isGit')==='');
  t('Gece: gerçek alt bölümler (başka işlev) çizilir',/oa-tabs/.test(OA.sekmeler([['a','A'],['b','B']],'a','OB.izTab')));
  t('Gece: her Ailem sayfasına kabuktan ulaşılır (bütçe=Finans, sağlık/ilaç=bölüm şeridi, diğerleri alt satır)',function(){var yok=T.filter(function(x){return !ORV.altBul(x[0])&&x[0]!='saglik'}).map(function(x){return x[0]});var g=ORV.grup('ilac')||[];var ok=g.some(function(a){return a.id=='saglik'})&&g.some(function(a){return a.id=='ilac'});return !yok.length&&ok||'yok='+yok+' grup='+ok});
  S.arayuz='mevcut';ORV.ydUygula();
  t('Mevcut tema: Ailem ve İş Günleri şeritleri aynen',function(){return /oa-tabs/.test(OA.sekmeler(T,'butce','OA.aiGit'))&&/oa-tabs/.test(OA.sekmeler(ISEK,'ozet','OB.isGit'))&&/oa-tabs/.test(OA.aiBas('butce',true))});
 }catch(e){t('Test çöktü',false,e.message)}finally{S.arayuz=yd0;ORV.ydUygula()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__sekmeGeceTest()}catch(e){y=[{n:'Alt şerit (Gece): test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
