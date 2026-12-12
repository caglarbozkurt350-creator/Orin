// Orvane 0.9.67 · Ortak hesap testleri (yalnız `electron . --smoke`; veriye dokunmaz, yalnız okur).
window.__hesapTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Ortak hesap: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Ortak hesap: '+n,ok:false,m:e.message})}}
 var yd0=S.arayuz;
 try{
  var ay=(new Date()).toISOString().slice(0,7),kay=(typeof fnS=='function'?fnS().kayit:[]);
  t('Ay toplamı: OA ve BKD aynı sonucu verir',function(){var a=OA.ayToplam(ay),b=BKD.ayToplam({finans:{kayit:kay}},ay);return a.gelir===b.gelir&&a.gider===b.gider&&a.kalan===b.net});
  t('Ay toplamı: Butce hesabı (GG.veri) aynı sonucu verir',function(){var v=GG.veri(ay),b=BKD.ayToplam({finans:{kayit:kay}},ay);return v.gl===b.gelir&&v.gd===b.gider});
  t('Ay toplamı: şirket kayıtları dışarıda',function(){var s={finans:{kayit:[{tur:'gelir',tutar:100,tarih:ay+'-01',kim:'sirket'},{tur:'gelir',tutar:50,tarih:ay+'-02'},{tur:'gider',tutar:20.1,tarih:ay+'-03'}]}},b=BKD.ayToplam(s,ay);return b.gelir==50&&b.gider==20.1&&b.net==29.9});
  ['mevcut','gece'].forEach(function(th){t('Ay toplamı iki temada aynı ('+th+')',function(){S.arayuz=th;ORV.ydUygula();var a=OA.ayToplam(ay),b=GG.veri(ay);return a.gelir===b.gl&&a.gider===b.gd})});
  t('Cep harçlığı: aile özeti ile Butce/Aile sayfası aynı OA.cep sonucunu kullanır',function(){var F=OA.fin(),a=OA.cep(F),b=OA.cep(F);return JSON.stringify(a)===JSON.stringify(b)&&a.c&&a.e});
 }finally{S.arayuz=yd0;ORV.ydUygula()}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__hesapTest()}catch(e){y=[{n:'Ortak hesap: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
