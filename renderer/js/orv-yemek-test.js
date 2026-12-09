// Orvane 0.9.50 · Yemek & Market smoke testleri (yalnız `electron . --smoke`). Durum geri alınır, iz bırakmaz.
window.__yemek0950Test=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
 var a=OA.st(),y={mn:JSON.stringify(a.menu||{}),mk:JSON.stringify(a.market||[]),mo:a.menuOneri?JSON.stringify(a.menuOneri):null,bs:a.beslenme?JSON.stringify(a.beslenme):null},tab=MP.ui.tab,ui=JSON.stringify(YM.ui),akt=ORV.aktif&&ORV.aktif();
 function ct(){var e=document.getElementById('ct');return e?e.innerHTML:''}
 try{
  var bg=YM.k(new Date()),ol=function(tur,v){return OT9.aileOlay({id:'ty'+Math.random(),tur:tur,ts:Date.now(),veri:v},v,a)};
  ol('menu_yaz',{k:bg+'-aksam',v:'Test yemek'});ol('menu_yaz',{k:'x-ogle',v:'Olmamalı'});ol('menu_yaz',{k:'3-ogle',v:'Şablon test'});
  t('Menü: tarihli anahtar (YYYY-AA-GG-ogle|aksam) kabul edilir, haftalık anahtar aynen çalışır, bozuk anahtar reddedilir',a.menu[bg+'-aksam']=='Test yemek'&&a.menu['3-ogle']=='Şablon test'&&a.menu['x-ogle']==null);
  ol('market_ekle',{id:'tym1',ad:'Test madde',gun:bg,kat:'sut',mk:'1 adet'});ol('market_ekle',{id:'tym2',ad:'Test madde 2',gun:'yarın',kat:'uydurma'});ol('market_ekle',{id:'tym3',ad:'Eski biçim'});
  var m1=a.market.filter(function(x){return x.id=='tym1'})[0],m2=a.market.filter(function(x){return x.id=='tym2'})[0],m3=a.market.filter(function(x){return x.id=='tym3'})[0];
  t('Market: gun/kat/mk saklanır; geçersiz gün ve kategori atılır; eski biçim bozulmaz',m1&&m1.gun==bg&&m1.kat=='sut'&&m1.mk=='1 adet'&&m2&&!m2.gun&&!m2.kat&&m3&&!m3.gun&&m3.al===false);
  t('Kategori ön seçimi Planlayıcı eşlemesinden',YM.tahmin('Tavuk Göğsü')=='et'&&YM.tahmin('Yoğurt')=='sut'&&YM.tahmin('Domates')=='sebze'&&YM.tahmin('Bulgur')=='temel'&&YM.tahmin('Peçete')=='diger');
  // öneri → onay
  YM.ui.ay=0;Object.keys(a.menu).forEach(function(k){if(/^[0-6]-/.test(k)&&k!='3-ogle')delete a.menu[k]});delete a.menuOneri;YM.doldur();
  var on=Object.keys(YM.st().menuOneri),oz=OT9.aile();
  t('Haftalık menüden öneri: yalnız boş günlere, menüye yazmadan',on.length>0&&on.every(function(k){return /-ogle$/.test(k)&&!a.menu[k]}));
  t('Onaysız öneri telefona gitmez',!JSON.stringify(oz).match(/menuOneri/)&&on.every(function(k){return oz.menu[k]==null}));
  YM.onayHepsi();t('Hepsini onayla: öneriler menüye yazılır, öneri listesi boşalır',on.every(function(k){return a.menu[k]=='Şablon test'})&&!Object.keys(a.menuOneri).some(function(k){return k.indexOf(YM.ayBilgi().on)===0}));
  // özet
  a.menu['2001-01-01-ogle']='Eski';a.beslenme={not:'',dikkat:['Test madde'],por:{tavuk:'1 test'},su:2};oz=OT9.aile();
  var om=(oz.market||[]).filter(function(x){return x.id=='tym1'})[0];
  t('Özet: market gun/kat/mk, beslenme notları gider; çok eski aylık menü gitmez, haftalık şablon gider',om&&om.gun==bg&&om.kat=='sut'&&om.mk=='1 adet'&&oz.beslenme&&oz.beslenme.su==2&&oz.beslenme.dikkat[0]=='Test madde'&&oz.menu['2001-01-01-ogle']==null&&oz.menu['3-ogle']=='Şablon test');
  // ekranlar
  MP.ui.tab='ay';ORV.git('market');var h=ct();
  t('Aylık menü sekmesi: tablo, bugün, beslenme kartları, dört sekme',h.indexOf('ym-tablo')>0&&h.indexOf('class="bugun"')>0&&h.indexOf('Tabak düzeni')>0&&h.indexOf('Su hedefi')>0&&h.indexOf('Aylık menü')>0&&h.indexOf('Haftalık market')>0&&h.indexOf('Menü Planlayıcı')>0);
  MP.ui.tab='hafta';ORV.git('market');h=ct();
  t('Haftalık market sekmesi: 7 gün, akşam yemeği, günün maddesi, 5 kategorili toplu liste',(h.match(/class="ym-gun/g)||[]).length==7&&(h.match(/class="ym-kat"/g)||[]).length==5&&h.indexOf('Test yemek')>0&&h.indexOf('Test madde')>0&&h.indexOf('Süt ürünleri')>0);
  MP.ui.tab='liste';ORV.git('market');h=ct();
  t('Menü & Liste (haftalık ızgara + düz market listesi) aynen kalır',h.indexOf('oa-mgrid')>0&&h.indexOf('oaMi')>0&&h.indexOf('Eski biçim')>0);
  MP.ui.tab='plan';ORV.git('market');h=ct();t('Menü Planlayıcı sekmesi aynen açılır',h.indexOf('mp-pg')>0);
  a.menu={};a.market=[];delete a.beslenme;delete a.menuOneri;MP.ui.tab='ay';ORV.git('market');h=ct();
  t('Boş veride aylık menü ve haftalık market açılır, uydurma yemek yok',h.indexOf('ym-tablo')>0&&h.indexOf('Madde eklenmedi')>0&&h.indexOf('Hedef girilmedi')>0&&(MP.ui.tab='hafta',ORV.git('market'),ct().indexOf('Menü girilmedi')>0));
 }catch(e){t('Yemek & Market testi',false,e.stack)}
 finally{a.menu=JSON.parse(y.mn);a.market=JSON.parse(y.mk);if(y.mo)a.menuOneri=JSON.parse(y.mo);else delete a.menuOneri;if(y.bs)a.beslenme=JSON.parse(y.bs);else delete a.beslenme;
  MP.ui.tab=tab;YM.ui=JSON.parse(ui);try{OA.dlgKapat()}catch(e){}if(akt)try{ORV.git(akt)}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__yemek0950Test()}catch(e){y=[{n:'Yemek 0.9.50: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
