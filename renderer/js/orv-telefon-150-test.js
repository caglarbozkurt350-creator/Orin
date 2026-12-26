// Orvane 0.9.150 · Özetin yeni alanları: Çağlar'ınkine girer, eş özetine girmez, veri değişmez. Yalnız `--smoke`, geçici veri.
window.__telefon150Test=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Özet 0.9.150: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Özet 0.9.150: '+n,ok:false,m:e.message})}}
 var y={oa:JSON.stringify(S.orvA||null),fn:JSON.stringify(S.finans||null),ytv:window.YT&&YT.veri},pk0='999.98.97.96',gk=OA.bugunKey();
 var sv=window.save;window.save=function(){};
 try{
  S.orvA={giderHedef:123457,kur:{}};S.orvA.kur[gk]={usd:41.11,eur:47.22,au:5533.44};
  S.finans={kayit:[{id:'g1',tur:'gider',kim:'cagla',tutar:'4321',kalem:'Market',tarih:gk}],piyasa:{}};
  E[gk]=(E[gk]||[]).concat([{k:pk0,i:'deneme',d:317,u:'t150'}]);
  if(window.YT)YT.veri={yil:2026,bas:{usd:{v:35,d:'2026-01-02'}},bugun:{usd:{v:41,d:gk}}};
  var once=JSON.stringify([S.orvA.kur,S.orvA.giderHedef,S.finans.kayit]),oz=bulutOzet();
  t('tahmin masaüstündeki hesapla aynı',oz.tahmin&&oz.tahmin.gider==OA.ayTahmin().gider&&oz.tahmin.tahmin===OA.ayTahmin().tahmin&&oz.tahmin.durum==OA.ayTahmin().durum,JSON.stringify(oz.tahmin));
  t('günlük gider ve hedef',oz.butceGun&&oz.butceGun.bu.g.length&&oz.butceGun.gec&&oz.giderHedef==123457,JSON.stringify(oz.butceGun));
  t('kur geçmişi',oz.kurGec&&oz.kurGec.length==1&&oz.kurGec[0].join()==[gk,41.11,47.22,5533.44].join(),JSON.stringify(oz.kurGec));
  t('yılbaşı getirisi: hisse satırı yok',oz.yilbasi&&oz.yilbasi.satir.some(function(x){return x.id=='usd'&&x.yuzde!=null})&&!oz.yilbasi.satir.some(function(x){return /^[ho]:/.test(x.id)}),JSON.stringify(oz.yilbasi));
  t('proje dakikaları',function(){var p=T150.projGun([pk0]);return p[pk0]&&p[pk0].some(function(x){return x[0]==gk&&x[1]==317})});
  t('özet kurarken kayıtlı veri değişmez',JSON.stringify([S.orvA.kur,S.orvA.giderHedef,S.finans.kayit])==once);
  var es=OAI.esOzet(),js=JSON.stringify(es)+JSON.stringify(OAI.ortak()),anahtar=['tahmin','butceGun','giderHedef','kurGec','yilbasi','projGun'];
  anahtar.forEach(function(k){t('eş özetine girmez: '+k,js.indexOf('"'+k+'"')<0)});
  ['123457','5533.44','41.11',pk0].forEach(function(m){t('eş özetinde değer yok: '+m,js.indexOf(m)<0)});
 }catch(e){t('test',false,e.stack)}
 finally{window.save=sv;S.orvA=JSON.parse(y.oa)||{};if(y.fn!='null')S.finans=JSON.parse(y.fn);else delete S.finans;
  E[gk]=(E[gk]||[]).filter(function(x){return x.u!='t150'});if(!E[gk].length)delete E[gk];if(window.YT)YT.veri=y.ytv}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__telefon150Test()}catch(e){y=[{n:'Özet 0.9.150: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
