// Orvane 0.9.83 · Telefon: Projeler, Yatırım, Zamanlanmış işler testleri (yalnız `electron . --smoke`; durum geri alınır).
window.__telefonYzpTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
 var zid='zt-deneme-yzp',pk0='999.99.99.99',pa0=YT._pa,hk='ZZDENEME.IS',z0=JSON.stringify(OB.zSt()),h0=JSON.stringify(fnS().piyasa.hisseler||null),pr0=JSON.stringify(PR),up0=UP[pk0],ps0=PS[pk0],gec0=S.orvProjAdGecmis===undefined?undefined:JSON.stringify(S.orvProjAdGecmis);
 function geri(){S.orvZ=JSON.parse(z0);var p=fnS().piyasa;if(h0=='null')delete p.hisseler;else p.hisseler=JSON.parse(h0);
  Object.keys(PR).forEach(function(k){delete PR[k]});var pr=JSON.parse(pr0);Object.keys(pr).forEach(function(k){PR[k]=pr[k]});
  if(up0===undefined)delete UP[pk0];else UP[pk0]=up0;if(ps0===undefined)delete PS[pk0];else PS[pk0]=ps0;
  if(gec0===undefined)delete S.orvProjAdGecmis;else S.orvProjAdGecmis=JSON.parse(gec0);YT._pa=pa0}
 var son=Promise.resolve();
 try{
  // Zamanlanmış işler
  bulutUygula({id:'ty-z1',tur:'zp_yeni',ts:Date.now(),veri:{id:zid,tur:'hatirlat',baslik:'Deneme hatırlatma',metin:'Deneme metni',sik:'hi',saat:'18:30'}});
  var oz=bulutOzet(),z=(oz.zp||[]).filter(function(x){return x.id==zid})[0];
  t('Zamanlanmış: telefondan yeni hatırlatma eklenir ve özete gider',!!z&&z.tur=='hatirlat'&&z.sik=='hi'&&z.saat=='18:30'&&z.metin=='Deneme metni'&&z.durum=='aktif',JSON.stringify(z));
  t('Zamanlanmış: sıradaki çalışma hesaplanır (YYYY-AA-GG ss:dd)',!!z&&/^\d{4}-\d{2}-\d{2} 18:30$/.test(z.siradaki),z&&z.siradaki);
  bulutUygula({id:'ty-z1',tur:'zp_yeni',ts:Date.now(),veri:{id:zid,tur:'hatirlat',baslik:'Kopya',sik:'gun',saat:'09:00'}});
  t('Zamanlanmış: aynı id ikinci kez eklenmez',OB.zIsler().filter(function(x){return x.id==zid}).length==1);
  bulutUygula({id:'ty-z2',tur:'zp_yeni',ts:Date.now(),veri:{id:'zt-kotu',tur:'komut',baslik:'x',sik:'gun',saat:'09:00'}});
  bulutUygula({id:'ty-z3',tur:'zp_yeni',ts:Date.now(),veri:{id:'zt-kotu2',tur:'yedek',sik:'gun',saat:'25:00'}});
  t('Zamanlanmış: izinli olmayan tür ve geçersiz saat reddedilir',!OB.zBul('zt-kotu')&&!OB.zBul('zt-kotu2'));
  bulutUygula({id:'ty-z4',tur:'zp_komut',ts:Date.now(),veri:{id:zid,komut:'beklet'}});
  t('Zamanlanmış: beklet',OB.zBul(zid).durum=='beklet'&&bulutOzet().zp.filter(function(x){return x.id==zid})[0].durum=='beklet');
  bulutUygula({id:'ty-z5',tur:'zp_komut',ts:Date.now(),veri:{id:zid,komut:'surdur'}});t('Zamanlanmış: sürdür',OB.zBul(zid).durum=='aktif');
  var n0=bulutOzet().zpArsiv||0;bulutUygula({id:'ty-z6',tur:'zp_komut',ts:Date.now(),veri:{id:zid,komut:'arsivle'}});
  var o2=bulutOzet();t('Zamanlanmış: arşivle silmez; işi özet listesinden çıkarır, arşiv sayısını artırır',!!OB.zBul(zid)&&!o2.zp.some(function(x){return x.id==zid})&&o2.zpArsiv==n0+1);
  bulutUygula({id:'ty-z7',tur:'zp_komut',ts:Date.now(),veri:{id:zid,komut:'sil'}});t('Zamanlanmış: silme komutu yok (iş durur)',!!OB.zBul(zid));
  bulutUygula({id:'ty-z8',tur:'zp_komut',ts:Date.now(),veri:{id:zid,komut:'surdur'}});t('Zamanlanmış: arşivden sürdür geri açar',OB.zBul(zid).durum=='aktif'&&!OB.zBul(zid).arsiv);
  t('Zamanlanmış: hatırlatma çalışınca bildirim sonucu döner',OB.zEylem(OB.zBul(zid))=='Hatırlatıldı');
  // Projeler
  bulutUygula({id:'ty-p1',tur:'proje_ekle',ts:Date.now(),veri:{kod:pk0,ad:'Deneme proje'}});
  t('Projeler: telefondan yeni proje eklenir',pexists(pk0)&&pname(pk0)=='Deneme proje');
  bulutUygula({id:'ty-p2',tur:'proje_ekle',ts:Date.now(),veri:{kod:pk0,ad:'Başka ad'}});t('Projeler: var olan kod ezilmez',pname(pk0)=='Deneme proje');
  bulutUygula({id:'ty-p3',tur:'proje_ekle',ts:Date.now(),veri:{kod:'abc',ad:'Kötü kod'}});t('Projeler: geçersiz kod eklenmez',!pexists('abc'));
  bulutUygula({id:'ty-p4',tur:'proje_duzenle',ts:Date.now(),veri:{kod:pk0,ad:'Yeni ad'}});
  t('Projeler: ad düzenlenir, eski ad geçmişe yazılır',pname(pk0)=='Yeni ad'&&S.orvProjAdGecmis[pk0][0].ad=='Deneme proje');
  var oz3=bulutOzet();t('Projeler: özette projAd görünür',oz3.projAd&&typeof oz3.projAd=='object'&&(!oz3.proj.length||Object.keys(oz3.projAd).length>0));
  // Yatırım
  YT._pa={hisseBul:function(q){return Promise.resolve(q==hk?{ok:true,v:{tam:{kod:hk,ad:'Deneme Şirketi'}}}:{ok:true,v:{liste:[]}})}};
  son=OTY.hisseEkle({kod:'zzdeneme'}).then(function(ok){
   t('Yatırım: hisse_ekle masaüstünde doğrulanıp listeye eklenir (.IS kendiliğinden)',ok&&YT.hisseler().some(function(h){return h.kod==hk&&h.ad=='Deneme Şirketi'}));
   var h=bulutOzet().hisse||[];t('Yatırım: özette hisse listesi (fiyat yoksa null)',h.some(function(x){return x.kod==hk&&x.bugun===null}));
   return OTY.hisseEkle({kod:'YOKTUR'})}).then(function(ok){t('Yatırım: bulunamayan hisse eklenmez',!ok&&!YT.hisseler().some(function(h){return h.kod=='YOKTUR.IS'}));
   return OTY.hisseEkle({kod:'zz zz!!'})}).then(function(ok){t('Yatırım: bozuk kod eklenmez',!ok);
   var oz=bulutOzet();t('Yatırım: özette hisseOto alanı vardır (liste yoksa null)',oz.hisseOto===null||Array.isArray(oz.hisseOto.liste))
  }).catch(function(e){t('Yatırım testi',false,e.message)});
 }catch(e){t('Telefon yzp testi',false,e.stack)}
 return son.then(function(){geri();return R},function(e){geri();R.push({n:'Telefon yzp: test çöktü',ok:false,m:e.message});return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__telefonYzpTest().then(function(y){return x.concat(y)},function(e){return x.concat([{n:'Telefon yzp: test çöktü',ok:false,m:e.message}])})})}})();
