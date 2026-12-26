// Orvane 0.9.50 · Yemek & Market smoke testleri (yalnız `electron . --smoke`). Durum geri alınır, iz bırakmaz.
window.__yemek0950Test=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
 var a=OA.st(),y={tr:a.tarifler?JSON.stringify(a.tarifler):null,ui2:JSON.stringify(MM.ui),tu:JSON.stringify(TR.ui),mpl:a.mplan?JSON.stringify(a.mplan):null,mn:JSON.stringify(a.menu||{}),mk:JSON.stringify(a.market||[]),mo:a.menuOneri?JSON.stringify(a.menuOneri):null,bs:a.beslenme?JSON.stringify(a.beslenme):null},tab=MP.ui.tab,ui=JSON.stringify(YM.ui),akt=ORV.aktif&&ORV.aktif();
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
  // ---------- 0.9.149 ekranlar ve yeni işlevler ----------
  var kur=function(){a.market=[];a.menu={};delete a.tarifler;MM.ui.gor='';MM.ui.toplu=null;MM.ui.sec=null;MM.ui.filt='tum';MM.ui.geri=null;TR.ui={id:'',ara:'',kisi:0,sec:null,aktar:null}},bul=function(id){return a.market.filter(function(x){return x.id==id})[0]};
  kur();MP.ui.tab='mm';ORV.git('market');var h=ct();
  t('Boş veride Menü ve Market açılır: üç sekme, Bugün/Yarın/Bu hafta, kapalı Beslenme notları, uydurma yemek yok',/Menü ve Market/.test(h)&&/Tariflerim/.test(h)&&/Bugün/.test(h)&&/Yarın/.test(h)&&/Bu hafta/.test(h)&&/Beslenme notları/.test(h)&&h.indexOf('Liste boş')>0&&!document.querySelector('#ct details[open]'));
  t('Miktar ayrıştırma: birimli ayrılır, belirsiz ayrılmaz',[['Süt 2 lt','Süt','2 lt'],['2 lt süt','süt','2 lt'],['İncir 1,5 kg','İncir','1,5 kg'],['Tavuk Göğsü · 500 g','Tavuk Göğsü','500 g'],['Yumurta 6','Yumurta 6',''],['Elma 2-3 adet','Elma 2-3 adet',''],['Süt %3 1 lt','Süt %3 1 lt',''],['2 kg','2 kg',''],['Yoğurt (2 adet)','Yoğurt (2 adet)','']].every(function(x){var p=MM.bol(x[0]);return p.ad==x[1]&&p.mk==x[2]}));
  t('Reyon tahmini Türkçe küçük harfle; "un" sözcük olarak',YM.tahmin('süt')=='sut'&&YM.tahmin('SÜT')=='sut'&&YM.tahmin('yoğurt')=='sut'&&YM.tahmin('domates')=='sebze'&&YM.tahmin('un')=='temel'&&YM.tahmin('sabun')=='diger');
  a.market=[{id:'e1',ad:'süt 2 lt',al:false},{id:'e2',ad:'Süt',al:false,gun:bg},{id:'e3',ad:'Ekmek',al:true}];var once=JSON.stringify(a.market);MM.ui.al=false;ORV.git('market');h=ct();
  t('Eski kayıt gösterilirken değişmez; aynı ad birleşir (×2), Alınanlar kapalı, günsüz madde de listede',JSON.stringify(a.market)==once&&/×2/.test(h)&&/Alınanlar \(1\)/.test(h)&&/2 kaldı/.test(document.getElementById('ct').textContent));
  MM.filtSec('bugun');t('Gün süzgeci ve o günün akşam yemeği satırı',/1 kaldı/.test(document.getElementById('ct').textContent)&&/Bugün akşam/.test(ct()));MM.filtSec('tum');
  document.getElementById('oaMi').value='3 adet limon';OA.marketEkle();var y1=a.market[a.market.length-1];
  t('Tek satır ekleme: ad, miktar, reyon ayrılır',y1.ad=='limon'&&y1.mk=='3 adet'&&y1.kat=='sebze');
  var gs=MM.ekGun(bg,3);MM.ui.egun=gs;document.getElementById('mmGun').value=gs;document.getElementById('oaMi').value='Gün denemesi';OA.marketEkle();var g1=a.market[a.market.length-1];document.getElementById('oaMi').value='Sonraki';OA.marketEkle();var g2=a.market[a.market.length-1];
  t('Elle seçilen gün yalnız o maddeye yazılır',g1.gun==gs&&g2.gun!=gs&&!MM.ui.egun);
  var n0=a.market.length;MM.kaldir(['e1','e3']);var az=a.market.length;MM.geriYap();
  t('Kaldır ve Geri al: aynı kayıtlar aynı sırada döner',az==n0-2&&a.market.length==n0&&a.market[0].id=='e1'&&a.market[2].id=='e3');
  MM.duzelt('e2');document.getElementById('mmDa').value='Laktozsuz süt';document.getElementById('mmDm').value='1 lt';document.getElementById('mmDg').value='';MM.duzeltKaydet('e2');
  t('Tek madde düzenle',bul('e2').ad=='Laktozsuz süt'&&bul('e2').mk=='1 lt'&&!bul('e2').gun);
  // toplu ekle
  var RR=MM.marketOku('- Domates 1 kg, 1,5 lt süt\n2. Ekmek\nsüt\n12\nPeçete');
  t('Toplu ekle: virgül/satır böler, sayı içi virgül bölmez, madde imi atılır, zaten var ve anlaşılmadı ayrılır',RR.length==6&&RR[0].ad=='Domates'&&RR[1].mk=='1,5 lt'&&RR[2].tur=='yeni'&&RR[3].tur=='var'&&RR[4].tur=='anlasilmadi'&&RR[5].ad=='Peçete',JSON.stringify(RR.map(function(x){return[x.ad,x.tur]})));
  MM.topluAc('market');MM.topluOku('Kahve\nÇay');n0=a.market.length;MM.topluEkle();t('Toplu ekle yazar; Geri al geri alır',a.market.length==n0+2&&(MM.geriYap(),a.market.length==n0));
  a.menu={};a.menu[bg+'-ogle']='Dolu';var M=MM.menuOku('bugünkü yemek\nPazartesi öğle: A\n25.12 akşam: B\nSalı: C\nöğle: D');
  t('Toplu menü: öneksiz satır sıradaki boş öğüne, gün+öğün tarihli, yalnız biri anlaşılmadı',M[0].k==bg+'-aksam'&&M[1].k&&/-ogle$/.test(M[1].k)&&YM.gi(YM.tarih(M[1].k.slice(0,10)))==0&&/-12-25-aksam$/.test(M[2].k)&&M[3].tur=='anlasilmadi'&&M[4].tur=='anlasilmadi');
  MM.topluAc('menu');MM.topluOku('bugün öğle: x');MM.ui.toplu.sat=[{ham:'',ad:'Yeni',k:bg+'-ogle',tur:'dolu',ust:false}];var yok=MM.topluEkle();MM.ui.toplu.sat[0].ust=true;MM.topluEkle();
  t('Toplu menü: dolu öğün yalnız "Üstüne yaz" ile',yok==0&&a.menu[bg+'-ogle']=='Yeni');
  // seçim, boşalt, hafta kopyala
  MM.ui.toplu=null;a.market=[{id:'s1',ad:'A',al:false},{id:'s2',ad:'B',al:false}];MM.secBasla();MM.sec('s1');MM.secIsle('kat','et');MM.secIsle('gun',bg);MM.secIsle('al',true);
  t('Seç: reyon, gün, alındı yalnız seçilene',bul('s1').kat=='et'&&bul('s1').gun==bg&&bul('s1').al&&!bul('s2').kat&&!bul('s2').al);
  MM.secKaldir();t('Seç: kaldır ve geri al',a.market.length==1&&(MM.geriYap(),a.market.length==2));
  a.menu={};a.menu[bg+'-ogle']='K';MM.haftaKopyala();t('Haftayı kopyala: sonraki haftanın boş öğününe',a.menu[MM.ekGun(bg,7)+'-ogle']=='K'&&a.menu[bg+'-ogle']=='K');
  a.menu={};a.menu[bg+'-ogle']='K';a.menu[bg+'-aksam']='L';a.menu[MM.ekGun(bg,7)+'-aksam']='Eski';var cb0=window.confirmBox,onay;window.confirmBox=function(m,fn){onay=fn};try{MM.haftaKopyala();MM.ui.geri=null;onay();MM.geriYap()}finally{window.confirmBox=cb0}
  t('Haftayı kopyala: onay geç gelse de Geri al hepsini geri alır',!a.menu[MM.ekGun(bg,7)+'-ogle']&&a.menu[MM.ekGun(bg,7)+'-aksam']=='Eski');a.menu={};a.menu[bg+'-ogle']='K';
  MM.ui.sec.g[bg]=1;MM.bosalt();var bos=!a.menu[bg+'-ogle'];MM.geriYap();t('Seçili günleri boşalt ve geri al',bos&&a.menu[bg+'-ogle']=='K');MM.secKapat();
  // tarifler
  kur();MP.ui.tab='tarif';ORV.git('market');t('Boş Tariflerim açılır',/Henüz tarif yok/.test(ct()));
  var L=TR.oku('Test tarif\nUn 200 g\n2 adet yumurta\nTuz\nKaç kişilik: 2\nÖğün: akşam\nYapılışı: karıştır\npişir\n\nTek satır');
  t('Metinden tarif: malzeme, kişi, öğün, yapılış; malzemesiz blok anlaşılmadı',L.length==2&&L[0].r.mz.length==3&&L[0].r.mz[0].m==200&&L[0].r.mz[1].ad=='yumurta'&&L[0].r.kisi==2&&L[0].r.ogun=='a'&&L[0].r.yap=='karıştır\npişir'&&!L[1].r,JSON.stringify(L));
  var tl=a.tarifler,mz=[{ad:'%3 yağlı süt',m:1,b:'lt'},{ad:'Salça',m:2,b:'çorba kaşığı'},{ad:'Un',m:0.125,b:'kg'},{ad:'Yumurta',m:2}];a.tarifler=[{id:'tk',ad:'Deneme',mz:JSON.parse(JSON.stringify(mz)),plan:true}];TR.duzDlg('tk');document.getElementById('trAd').value='Yeni ad';TR.kaydet('tk');
  t('Tarif düzenle: değişmeyen malzeme satırı aynen kalır',a.tarifler[0].ad=='Yeni ad'&&JSON.stringify(a.tarifler[0].mz)==JSON.stringify(mz));a.tarifler=tl;
  var C=TR.oku('tarif;malzeme;miktar;birim;kişi;öğün;yapılış\nCsv tarif;"Süt; tam";1;lt;4;öğle;x\nCsv tarif;Un;;;;;');
  t('CSV: ayraç, tırnak, aynı adın satırları tek tarif',C.length==1&&C[0].r.mz.length==2&&C[0].r.mz[0].ad=='Süt; tam'&&C[0].r.kisi==4&&C[0].r.ogun=='o');
  TR.aktarAc();TR.aktarOku('Test tarif\nUn 200 g\nKaç kişilik: 2\nÖğün: akşam');TR.aktar();var rc=a.tarifler[0];
  TR.aktarAc();TR.aktarOku('test tarif\nUn 500 g');var atla=TR.aktar(),ayni=a.tarifler.length==1&&a.tarifler[0].mz[0].m==200;TR.aktarAc();TR.aktarOku('test tarif\nUn 500 g');TR.aktarSec(0,1);TR.aktar();
  t('İçe aktarma: aynı adlıda Atla (ön seçili) ya da Güncelle',atla===0&&ayni&&a.tarifler.length==1&&a.tarifler[0].mz[0].m==500&&a.tarifler[0].id==rc.id);
  rc=a.tarifler[0];rc.kisi=2;rc.ogun='a';delete rc.kcal;TR.marketeEkle('t:'+rc.id,4);
  t('Tarif malzemesi kişi oranıyla markete eklenir',a.market.length==1&&a.market[0].ad=='Un'&&a.market[0].mk=='1000 g');
  var p=MP.bul('t:'+rc.id);t('Planlayıcı kullanıcı tarifini "t:<id>" ile bulur; kalori yoksa "—"; hazır tarif sırası aynı',p&&p.og=='a'&&p.kcal===null&&p.mz[0].m==250&&MP.bul(0).ad=='Menemen'&&MP.tumTarif().length==MP.TARIF.length+1);
  a.mplan={kisi:2,kcal:2000,og:{a:1},butce:1,tarz:'klasik',dolap:{},plan:{'0-a':'t:'+rc.id},tohum:1,alindi:{}};var ls=MP.liste();
  t('Planda kullanıcı tarifi: alışveriş ve tablo',ls.length==1&&ls[0].m==500&&/Test tarif|test tarif/.test(MP.sonuc())&&/— kcal/.test(MP.sonuc()));
  MP.ui.tab='tarif';TR.ui.id=rc.id;ORV.git('market');t('Tarif ayrıntısı açılır',/Malzemeleri markete ekle/.test(ct())&&/Menüye koy/.test(ct()));
  TR.sil([rc.id]);t('Tarif silme geri alınır',a.tarifler.length==0&&(MM.geriYap(),a.tarifler.length==1));
  // telefon olayları
  a.market=[{id:'m1',ad:'A',al:false,mk:'1 kg'},{id:'m2',ad:'B',al:false},{id:'m3',ad:'C',al:false}];delete a.tarifler;
  var ev=function(tur,v){var e={id:'ev'+tur,tur:tur,ts:Date.now(),veri:v};bulutUygula(e);bulutUygula(e)};
  ev('market_duzelt',{id:'m1',ad:'A2',mk:'',kat:'sut',gun:bg});ev('market_duzelt',{id:'m2',kat:'uydurma',gun:'yarın'});
  t('market_duzelt: alan denetimi, boş değer siler, geçersiz yok sayılır',bul('m1').ad=='A2'&&!bul('m1').mk&&bul('m1').kat=='sut'&&bul('m1').gun==bg&&!bul('m2').kat&&!bul('m2').gun);
  ev('market_toplu_ata',{ids:['m2','m3','<x>'],kat:'et'});ev('market_sil',{id:'m1'});var s2=bul('m2').kat=='et'&&bul('m3').kat=='et'&&!bul('m1');ev('market_toplu_sil',{ids:['m2','m3']});ev('market_sil',{id:{}});
  t('market_sil / toplu ata / toplu sil; iki kez gelmesi zararsız',s2&&a.market.length==0);
  ev('tarif_ekle',{id:'tt1',ad:'Tel tarif',mz:[{ad:'Un',m:100,b:'g'}],kisi:2,ogun:'a',kotu:'x'});var t1=a.tarifler.length==1&&a.tarifler[0].kotu===undefined;ev('tarif_duzelt',{id:'tt1',ad:'Tel tarif 2',mz:[]});var t2=a.tarifler[0].ad=='Tel tarif 2';ev('tarif_ekle',{id:'bad id!',ad:'x'});ev('tarif_ekle',{id:'tt2',ad:''});var t3=a.tarifler.length==1;ev('tarif_sil',{id:'tt1'});
  t('tarif_ekle / duzelt / sil: kimlik ve alan denetimi',t1&&t2&&t3&&a.tarifler.length==0);
  a.market=[{id:'m9',ad:'Z',al:false}];var eS=['market_sil','market_duzelt','market_toplu_sil','market_toplu_ata','tarif_ekle','tarif_duzelt','tarif_sil'].map(function(tur){return OAI.uygula({id:'es'+tur,tur:tur,ts:Date.now(),veri:{id:'m9',ids:['m9'],ad:'Q'}},'es')});
  t('Yeni olaylar eşin telefonundan reddedilir',eS.every(function(x){return x===false})&&a.market.length==1&&a.market[0].ad=='Z'&&!(a.tarifler||[]).length);
  a.tarifler=[{id:'tz',ad:'OZELTARIF',mz:[],plan:true}];a.beslenme={not:'SEKERNOTUISARET',dikkat:[],por:{},su:0};var oz=bulutOzet(),es=JSON.stringify(OAI.esOzet());
  t('Özet: tarifler ve yetenek Çağlar\'a gider; eşe tarif gider (salt okunur), beslenme gitmez',oz.aile.tarifler.length==1&&oz.yetenek.indexOf('market_sil')>=0&&es.indexOf('OZELTARIF')>=0&&es.indexOf('SEKERNOTUISARET')<0);
  a.market=[{id:'x1',ad:'<img src=x onerror=alert(1)>',al:false}];a.tarifler=[{id:'tx',ad:'"><img src=y>',mz:[{ad:'<img>'}],plan:true}];MP.ui.tab='mm';ORV.git('market');var i1=!document.querySelector('#ct .mm-reyon img');MP.ui.tab='tarif';TR.ui.id='tx';ORV.git('market');
  t('Kullanıcı metni HTML olarak çalışmaz',i1&&!document.querySelector('#ct .mm-yan img'));
  MP.ui.tab='mm';MM.ui.gor='ay';ORV.git('market');h=ct();t('Ay görünümü ve haftalık şablon',h.indexOf('ym-tablo')>0&&h.indexOf('class="bugun"')>0&&/Haftalık şablon/.test(h));
  MP.ui.tab='plan';ORV.git('market');t('Menü Planlayıcı sekmesi aynen açılır',ct().indexOf('mp-pg')>0);
  // kasa eşitleme işareti: yalnız evet/hayır; kayıt bilgisi taşımaz
  var kp=a.kasaPcBekliyor,kt=a.kasaTelBekliyor;a.kasaPcBekliyor=1;var oi=bulutOzet();delete a.kasaPcBekliyor;var oy=bulutOzet();
  t('Kasa işareti: özete yalnız kasaBekliyor:1 (yoksa alan yok)',oi.kasaBekliyor===1&&!('kasaBekliyor' in oy)&&oi.yetenek.indexOf('kasa_bekliyor')>=0&&!/kasaPc|kasaTel/.test(JSON.stringify(oi)));
  bulutUygula({id:'kb1',tur:'kasa_bekliyor',ts:12345,veri:{site:'ISARETSIZINTI'}});
  t('Telefondan kasa_bekliyor: yalnız işaret saklanır, gövde okunmaz; eşten reddedilir',a.kasaTelBekliyor===12345&&JSON.stringify(a).indexOf('ISARETSIZINTI')<0&&OAI.uygula({id:'kb2',tur:'kasa_bekliyor',veri:{}},'es')===false);
  if(kp)a.kasaPcBekliyor=kp;if(kt)a.kasaTelBekliyor=kt;else delete a.kasaTelBekliyor;
 }catch(e){t('Yemek & Market testi',false,e.stack)}
 finally{if(y.tr)a.tarifler=JSON.parse(y.tr);else delete a.tarifler;if(y.mpl)a.mplan=JSON.parse(y.mpl);else delete a.mplan;MM.ui=JSON.parse(y.ui2);TR.ui=JSON.parse(y.tu);a.menu=JSON.parse(y.mn);a.market=JSON.parse(y.mk);if(y.mo)a.menuOneri=JSON.parse(y.mo);else delete a.menuOneri;if(y.bs)a.beslenme=JSON.parse(y.bs);else delete a.beslenme;
  MP.ui.tab=tab;YM.ui=JSON.parse(ui);try{OA.dlgKapat()}catch(e){}if(akt)try{ORV.git(akt)}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__yemek0950Test()}catch(e){y=[{n:'Yemek 0.9.50: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
// Ekran görüntüsü (yalnız smoke): orvmm_* — boş veriyle Menü ve Market, Tariflerim, Toplu ekle
(function(){var sr=window.__smokeRoutes,sg=window.__smokeGo;window.__smokeRoutes=function(){var L=sr(),i=L.findIndex(function(r){return r[0]=='orvpas'}),ek=[['orvmm','mm',''],['orvmm','tarif',''],['orvmm','toplu','']];return i<0?L.concat(ek):L.slice(0,i).concat(ek,L.slice(i))};
 window.__smokeGo=function(r){if(r[0]!='orvmm')return sg(r);try{try{ORV.zpTog(false)}catch(e){}var a=OA.st();a.menu={};a.market=[];delete a.tarifler;delete a.beslenme;MM.ui.gor='';MM.ui.sec=null;MM.ui.geri=null;MM.ui.toplu=r[1]=='toplu'?{tur:'market',metin:'',sat:[]}:null;TR.ui={id:'',ara:'',kisi:0,sec:null,aktar:null};MP.ui.tab=r[1]=='tarif'?'tarif':'mm';ORV.git0('market')}catch(e){return Promise.reject(e)}return new Promise(function(res){setTimeout(res,600)})}})();
