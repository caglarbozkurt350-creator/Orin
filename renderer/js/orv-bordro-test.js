// Orvane 0.8.3 · Bordro ve İlaç Planı smoke testleri (yalnız `electron . --smoke`). Uydurma örnek veriyle çalışır; durum geri alınır.
window.__bordroTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
 var b0=S.bordro,u0=JSON.stringify(BR.ui),a=OA.st(),il0=a.ilac.slice(),al0=Object.assign({},a.ilacAl),ip0=JSON.stringify(IP.ui);
 try{
  t('Bordro: sayı biçimi 1.234,56 / 0,14 / gün tam sayı',BR.fmt(1234.5)=='1.234,50'&&BR.fmt(0.14)=='0,14'&&BR.fmt(30,0)=='30'&&BR.fmt(-5)=='−5,00',BR.fmt(1234.5));
  t('Bordro: girdi okuma (1.234,56 · 1234.56 · 1.234 · boş)',BR.oku('1.234,56')==1234.56&&BR.oku('1234.56')==1234.56&&BR.oku('1.234')==1234&&BR.oku('')===null&&isNaN(BR.oku('abc')));
  S.bordro={aylar:[]};BR.ui={ay:'',duz:'',bas:false,er:'',ok:''};
  t('Bordro: boşken içe aktarma/yeni ay yönlendirmesi',/Bordro kaydı yok/.test(BR.sayfa())&&/İçe aktar/.test(BR.sayfa()));
  var ornek={aylar:[{ay:'2030-02',h:{tip:'NORMAL',ad:'Örnek Kişi',birim:100},v:{gun:[30,30],normal:[100,1000],top:2000,ssk:140,net:1500,gvOI:[10.5,2.25],kesTop:500}},
   {ay:'2030-01',h:{tip:'NORMAL',ad:'Örnek Kişi',birim:100},v:{gun:[28,28],normal:[90,900],top:2100,ssk:150,net:1500,gvOI:[9.5,2.25],kesTop:600}}]};
  t('Bordro: içe aktarma 2 ay, sıralı',BR.yukle(ornek)==2&&S.bordro.aylar[0].ay=='2030-01'&&BR.ui.ay=='2030-02');
  t('Bordro: SGK rapor ödeneği elle girilir, Net + SGK toplamı gösterilir',function(){BR.ui.ay='2030-02';var h0=BR.sayfa();if(!/SGK RAPOR ÖDENEĞİ/.test(h0)||/Net \+ SGK/.test(h0))return false;
   BR.duzenle('sgkOdenek');var e=document.createElement('input');e.id='brIn0';e.value='2.500,50';document.body.insertBefore(e,document.body.firstChild);var ok=BR.kaydet();e.remove();
   var m=S.bordro.aylar[BR.bul('2030-02')],h=BR.sayfa();return ok&&m.v.sgkOdenek==2500.5&&BR.elToplam(m)==4000.5&&/Net \+ SGK/.test(h)&&/4\.000,50/.test(h)});
  t('Bordro: Net Ödenen Aile Bütçesine eklenir (gelir + Çağlar bakiyesi), düzeltilince fark işlenir, eski ay otomatik eklenmez',function(){var a=OA.st(),f=fnS(),k0=f.kayit.slice(),b0=a.bak.cagla,ok;
   var ai0=a.bak.aile;try{delete a.bak.aile;a.bak.cagla={t:1000,ts:1};var m=S.bordro.aylar[BR.bul('2030-02')];delete m.butce;var oto=BR.butceEkle(m);var el=BR.butceEkle(m,true);
    var r=f.kayit.filter(function(x){return x.id=='br2030-02'})[0];var a1=a.bak.cagla.t,t1=r&&r.tutar;m.v.net=1600;BR.butceEkle(m);
    ok=!oto&&el&&r&&r.tur=='gelir'&&t1==1500&&a1==2500&&r.tutar==1600&&a.bak.cagla.t==2600&&!BR.butceEkle(m,true)&&/Aile Bütçesine eklendi/.test(BR.sayfa());m.v.net=1500;delete m.butce}
   finally{f.kayit=k0;if(b0)a.bak.cagla=b0;else delete a.bak.cagla;if(ai0)a.bak.aile=ai0}return ok});
  t('Bütçe: ortak kasa (Aile Bütçesi) varsa maaş ona eklenir; Kübra %0 iken kartı Aile Bütçesinden, Çağlar kartı bakiyesinden',function(){var a=OA.st(),f=fnS(),k0=f.kayit.slice(),B0=JSON.stringify(a.bak),c0=JSON.stringify(a.cep),ok;
   try{a.bak.aile={t:5000,ts:1};a.bak.cagla={t:77.5,ts:1};a.cep.e=0;a.cep.mod='bakiye';var m=S.bordro.aylar[BR.bul('2030-02')];delete m.butce;BR.butceEkle(m,true);
    ORV.git('anasayfa');var h=document.getElementById('ct').innerHTML;ok=a.bak.aile.t==6500&&a.bak.cagla.t==77.5&&m.butce.k=='aile'&&/Harcamaları Aile Bütçesinden düşer|harcamaları Aile Bütçesinden düşer/.test(h)&&/data-v="77.5"/.test(h)&&!/oa-stepr/.test(h)&&OA.aileden('e')&&!OA.aileden('c');delete m.butce}
   finally{f.kayit=k0;a.bak=JSON.parse(B0);a.cep=JSON.parse(c0)}return ok});
  t('İçe Aktar: bakiye + cep ayarı + kayıtlar uygulanır, aynı kayıt iki kez eklenmez',function(){var a=OA.st(),f=fnS(),k0=f.kayit.slice(),B0=JSON.stringify(a.bak),c0=JSON.stringify(a.cep),bb=a.butceBas,h0=a.hareket.length,ok;
   try{a.bak={};/* 0.9.13: bakiye ilk kez içe aktarılır (var olan bakiye içe aktarmayla artamaz; orv-butce-koruma-test) */var o={bak:{aile:5000,cagla:77.5,kubra:0},cep:{e:0,mod:'bakiye'},butceBas:'2026-10',kayit:[{id:'tst-1',tur:'gider',kalem:'Market',tutar:120,tarih:'2026-11-25'},{id:'tst-2',tur:'gelir',kalem:'SGK',tutar:1234.56,tarih:'2026-11-16'}]};
    var n=OA.iceUygula(o),n2=OA.iceUygula({kayit:o.kayit});ok=n.b==3&&n.k==2&&n2.k==0&&n2.a==2&&a.bak.aile.t==5000&&a.bak.cagla.t==77.5&&a.cep.e===0&&a.cep.mod=='bakiye'&&a.butceBas=='2026-10'&&f.kayit.filter(function(x){return x.id=='tst-2'})[0].tutar==1234.56}
   finally{f.kayit=k0;a.bak=JSON.parse(B0);a.cep=JSON.parse(c0);if(bb)a.butceBas=bb;else delete a.butceBas;a.hareket.splice(h0)}return ok});
  t('Bakiye bildirimi: beklenenden düşükse fark Kayıt dışı harcama, yüksekse kayıt dışı gelir YOK (reddedilir, hesap hatası); ay raporunda ayrı satır; Aile Bütçesi cepleri de kapsar',function(){var a=OA.st(),f=fnS(),k0=f.kayit,B0=JSON.stringify(a.bak),c0=JSON.stringify(a.cep),h0=a.hareket.length,ok;
   try{f.kayit=[];a.bak={aile:{t:1000,ts:1,bts:1},cagla:{t:300,ts:1,bts:1}};a.cep.e=50;
    fnKaydet({tur:'gelir',kim:'cagla',tutar:'500',kalem:'Ek gelir'});fnKaydet({tur:'gider',kim:'cagla',tutar:'200',kalem:'Market'});fnKaydet({tur:'gider',kim:'sirket',tutar:'999',kalem:'Şirket'});
    var dus=fnKaydet({tur:'gider',kim:'cagla',tutar:'40',kalem:'Cep harçlığı · Çağlar'});dus.hk='c';dus.bakDus=1;var cep=fnKaydet({tur:'gider',kim:'cagla',tutar:'25',kalem:'Cep harçlığı · Çağlar'});cep.hk='c';
    var bek=OA.bakBeklenen('aile'),bekC=OA.bakBeklenen('cagla'),s1=OA.bakBildir('aile',1100,'test'),r1=s1.kayit;
    var s2=OA.bakBildir('aile',1150,'test'),s3=OA.bakBildir('aile',1100,'test');delete a.bak.kubra;var s4=OA.bakBildir('kubra',80,'test');
    var ay=OT9.butceAy(OA.bugunKey().slice(0,7));
    ok=bek==1275&&bekC==275&&r1&&r1.tur=='gider'&&r1.kalem=='Kayıt dışı harcama'&&r1.tutar==175&&s1.fark==-175&&a.bak.aile.t==1100&&
     s2.red&&!s2.kayit&&s2.fark==50&&!s3.kayit&&s3.fark==0&&s4.bek===null&&!s4.kayit&&a.bak.kubra.t==80&&
     ay.kd==175&&!ay.kdg&&OA.bakBeklenen('aile')==1100;
    var ai=a.bak.aile.t,ca=a.bak.cagla.t,L1=OA.bakIsle('cagla',-30),ok1=a.bak.cagla.t==Math.round((ca-30)*100)/100&&a.bak.aile.t==Math.round((ai-30)*100)/100,bC=OA.bakBeklenen('cagla'),ai2=a.bak.aile.t,s5=OA.bakBildir('cagla',bC-20,'test');
    ok=ok&&L1.join()=='cagla,aile'&&ok1&&s5.fark==-20&&a.bak.cagla.t==Math.round((bC-20)*100)/100&&a.bak.aile.t==Math.round((ai2-20)*100)/100}
   finally{f.kayit=k0;a.bak=JSON.parse(B0);a.cep=JSON.parse(c0);a.hareket.splice(h0)}return ok});
  t('Cep harçlığı iste Aile Bütçesini ve geliri değiştirmez, aynı telefon isteği iki kez işlenmez; Aile Bütçesi üst sınırı; aylık rakam düzeltmesi Elle düzeltme kaydı yazar',function(){var a=OA.st(),f=fnS(),k0=f.kayit,B0=JSON.stringify(a.bak),h0=a.hareket.length,ok;
   try{var bu=OA.bugunKey().slice(0,7),once=OA.ayOnce(bu);f.kayit=[{id:'t1',tur:'gelir',kim:'cagla',tutar:700,kalem:'Maaş',tarih:once+'-05',ts:1},{id:'t2',tur:'gider',kim:'cagla',tutar:500,kalem:'Market',tarih:once+'-10',ts:1},{id:'t3',tur:'gelir',kim:'cagla',tutar:900,kalem:'Maaş',tarih:bu+'-05',ts:1},{id:'t4',tur:'gelir',kim:'sirket',tutar:5555,kalem:'Şirket',tarih:bu+'-05',ts:1}];
    a.bak={aile:{t:1000,ts:1,bts:1},cagla:{t:100,ts:1,bts:1}};var g0=OA.ayToplam(bu).gelir,b=OA.cepIste('e',250,'test'),c=OA.cepIste('c',50,'test');
    ok=g0==900&&b.t==250&&a.bak.kubra.t==250&&c.t==150&&a.bak.aile.t==1000&&OA.ayToplam(bu).gelir==900&&f.kayit.length==4&&OA.cepIste('c',0)===null&&OA.aileUst()==1100&&OA.okuTL('1.234,50')==1234.5&&OA.okuTL('24.332')==24332;
    var f1=OA.ayDuzelt(once,'gider',450),f2=OA.ayDuzelt(bu,'gelir',1000),T=OA.ayToplam(once),r=f.kayit[4];
    ok=ok&&f1==-50&&f2==100&&T.gider==450&&OA.ayToplam(bu).gelir==1000&&r.kalem=='Elle düzeltme'&&r.tutar==-50&&r.tarih.slice(0,7)==once&&OA.kayitKasa(r)===null&&OA.ayDuzelt(bu,'gelir',1000)===0&&OA.aileUst()==1250&&OA.cepIste('e',10,'telefon','ev1').t==260&&OA.cepIste('e',10,'telefon','ev1')===null&&a.bak.kubra.t==260&&a.bak.aile.t==1000}
   finally{f.kayit=k0;a.bak=JSON.parse(B0);a.hareket.splice(h0)}return ok});
  t('Bordro: içe aktarma penceresi son klasörde açılır, seçilen dosyanın klasörü kaydedilir',function(){var A0=API,ist=null,o;S.bordro.yol='C:\\Eski';
   API=Object.assign({},A0,{bordro:{sec:function(y){ist=y;return{then:function(f){f({klasor:'C:\\Bordro\\2030',ad:'b.json',metin:JSON.stringify(ornek)})}}}}});
   try{BR.iceAl();o=ist=='C:\\Eski'&&S.bordro.yol=='C:\\Bordro\\2030'&&/b\.json/.test(BR.ui.ok)}finally{API=A0}return o});
  var h=BR.sayfa();
  t('Bordro: üç sütun birebir (KAZANÇLAR · YASAL KESİNTİLER · ÖZEL KESİNTİLER)',/KAZANÇLAR/.test(h)&&/YASAL KESİNTİLER/.test(h)&&/ÖZEL KESİNTİLER/.test(h)&&/İŞVEREN/.test(h)&&/ÇALIŞAN/.test(h));
  t('Bordro: kâğıttaki tüm satırlar',['T. Çalışma Günü','Fazla Çalışma %150','Yemek+Tahsil Yardımı','TİS Avans','Isv.Pay-Damga Vergisi B','Topl. Gelir Vergisi Matrahı','Asgari Ücret Kmltf. Matrah','Gelir Vrg. Orj./İstisna','Sigorta Matrahı Bakiye','İcra Bakiyesi','Düşülen Sigorta','BES Otomatik Katılım','A.G.İ','Net Ödenen','Aylık Bordro Bilgileri','Birim Ücreti'].every(function(x){return h.indexOf(esc(x))>=0}));
  t('Bordro: değerler Türkçe biçimde',/1\.000,00/.test(h)&&/2\.000,00/.test(h));
  t('Bordro: artış ▲ / azalış ▼ önceki aya göre (kazanç artışı yeşil, kesinti azalışı yeşil)',/br-fk iyi[^>]*>▲ 100,00/.test(h)&&/br-fk kotu[^>]*>▼ 100,00/.test(h)&&/br-fk iyi[^>]*>▼ 10,00/.test(h)&&/br-fk iyi[^>]*>▼ 100,00/.test(h));
  t('Bordro: değişmeyen satırda fark yazmaz (Net 1.500)',function(){var i=h.indexOf('data-id="net"'),k=h.slice(i,h.indexOf('</div>',i));return i>0&&k.indexOf('br-fk')<0});
  t('Bordro: Orj./İstisna tek ondalık',/10,5</.test(h));
  BR.ui.ay='2030-01';var h1=BR.sayfa();
  t('Bordro: ilk ayda karşılaştırma yok',h1.indexOf('br-fk')<0&&/İlk kayıtlı ay/.test(h1));
  BR.ui.ay='2030-02';
  t('Bordro: her satırda düzeltme düğmesi',(h.match(/aria-label="[^"]* satırını düzelt"/g)||[]).length>=60);
  BR.ui.duz='normal';var hd=BR.sayfa();
  t('Bordro: düzeltmede iki kutu (birim + tutar)',/id="brIn0"/.test(hd)&&/id="brIn1"/.test(hd)&&/BR.kaydet\(\)/.test(hd));
  var c=document.createElement('div');c.style.display='none';c.innerHTML=hd;document.body.appendChild(c);
  var bk=ORV.yenile;try{ORV.yenile=function(){};c.querySelector('#brIn0').value='110';c.querySelector('#brIn1').value='1.250,75';var ok=BR.kaydet()}finally{ORV.yenile=bk;c.remove()}
  var m=S.bordro.aylar[1];
  t('Bordro: düzeltme kaydedilir ve işaretlenir',ok&&m.v.normal[0]==110&&m.v.normal[1]==1250.75&&!!m.duz.normal&&BR.ui.duz=='');
  t('Bordro: düzeltilen satır • işaretli, fark yeniden hesaplanır',function(){var x=BR.sayfa();return /br-dz/.test(x)&&/▲ 350,75/.test(x)});
  BR.yukle({aylar:[{ay:'2030-02',h:{tip:'NORMAL',ad:'Örnek Kişi',birim:120},v:{gun:[30,30],normal:[1,1],top:1}}]});
  t('Bordro: yeniden içe aktarma elle düzeltilen satırı korur',S.bordro.aylar[1].v.normal[1]==1250.75&&S.bordro.aylar[1].v.top==1);
  BR.yeniAy();
  t('Bordro: Yeni ay bir sonraki ayı açar, bilgileri kopyalar',S.bordro.aylar.length==3&&S.bordro.aylar[2].ay=='2030-03'&&S.bordro.aylar[2].h.ad=='Örnek Kişi'&&S.bordro.aylar[2].h.birim==120&&!Object.keys(S.bordro.aylar[2].v).length);
  t('Bordro: hatalı dosya reddedilir',function(){try{BR.yukle({x:1});return false}catch(e){return /tanınmadı/.test(e.message)}});
  // 0.9.35 · Bordro görseli/PDF: OCR'dan bağımsız eşleme ve toplam denetimi (yalnız metin; kişi adı yok, değerler küçük/sıfır)
  var BM='Aylık Bordro Bilgileri\nBordro Tipi: NORMAL Ay: 3 Yıl: 2030\nKAZANÇLAR Birim Tutar YASAL KESİNTİLER ÖZEL KESİNTİLER\n'+
   'T. Çalışma Günü 30 30,00 Sigorta Matrahı 0,00 Sendika Aidatı 1,00\nNormal Saat Ücreti 1,00 10,00 Gelir Vergisi 2,00 Yaşam Sigortası 0,50\n'+
   'Yaşam Sigortası 0,50 Damga Vergisi 0,00 Özel Kesinti Top. 1,50\nKazanç Toplamı 10,50 Gelir Vrg. Orj./İstisna 3,0 1,00 Kesinti Top. 3,50\n'+
   'Yasal Kesinti Toplamı 2,00 Net Ödenen 7,00';
  t('Bordro görseli: metinden alanlar (ay, birim+tutar, orj/istisna, aynı adlı satırlar sütun sırasıyla)',function(){var o=BR.metinCoz(BM);
   return o.ay=='2030-03'&&o.h.tip=='NORMAL'&&o.v.gun[0]==30&&o.v.normal[0]==1&&o.v.normal[1]==10&&o.v.yasam==0.5&&o.v.oYasam==0.5&&o.v.gvOI[0]==3&&o.v.gvOI[1]==1&&o.v.gv==2&&o.v.dvm===undefined&&o.v.dv===0&&o.v.oTop==1.5&&o.v.kesTop==3.5&&o.v.net==7&&o.v.top==10.5});
  t('Bordro görseli: konumlu satırlarda aynı adlı alan soldaki sütuna (KAZANÇLAR) gider',function(){var w=function(s,x){return {s:s,x:x}};
   var o=BR.metinCoz([[w('Yaşam',900),w('Sigortası',960),w('0,25',1100)],[w('Yaşam',10),w('Sigortası',70),w('0,75',300)]]);return o.v.yasam==0.75&&o.v.oYasam==0.25});
  t('Bordro görseli: dört toplam denetimi tutuyor',function(){var d=BR.denetle(BR.tamamla(BR.metinCoz(BM)));return d.ok&&d.denk.length==4&&d.denk.every(function(x){return x.ok})});
  t('Bordro görseli: tutmayan toplam kırmızı, onay engellenir',function(){var o=BR.tamamla(BR.metinCoz(BM.replace('Net Ödenen 7,00','Net Ödenen 8,00')));var d=BR.denetle(o);return !d.ok&&!!d.hata.net&&!d.hata.top});
  t('Bordro görseli: kesik sayı (10,5) farktan tamamlanır ve işaretlenir; uymayan kesik tamamlanmaz',function(){var o=BR.tamamla(BR.metinCoz(BM.replace('Kazanç Toplamı 10,50','Kazanç Toplamı 10,5').replace('Normal Saat Ücreti 1,00 10,00','Normal Saat Ücreti 1,00 10,0')));
   var o2=BR.tamamla(BR.metinCoz(BM.replace('Normal Saat Ücreti 1,00 10,00','Normal Saat Ücreti 1,00 9,1')));
   return o.v.top==10.5&&o.tamam&&o.tamam.normal=='10,0'&&BR.denetle(o).ok&&!!o2.kesik.normal&&!BR.denetle(o2).ok&&o2.v.normal[1]==9.1});
  t('Bordro görseli: okunamayan toplam (Net) farktan doldurulmaz, kırmızı kalır',function(){var o=BR.tamamla(BR.metinCoz(BM.replace('Net Ödenen 7,00','Net Ödenen')));var d=BR.denetle(o);return o.v.net===undefined&&!d.ok&&/okunamadı/.test(d.hata.net)});
  t('Bordro görseli: hiç toplam okunmazsa onaylanamaz (boş = 0 denetimi geçmez)',function(){var d=BR.denetle(BR.tamamla(BR.metinCoz('Ay: 3 Yıl: 2030\nİkramiye 1,00')));return !d.ok&&!!d.hata.top&&!!d.hata.kesTop&&!!d.hata.net});
  t('Bordro görseli: Orj./İstisna orijinali kesik basılmışsa (3,1) Gelir Vergisi + İstisna’dan tamamlanır',function(){var o=BR.tamamla(BR.metinCoz(BM.replace('Gelir Vergisi 2,00','Gelir Vergisi 2,12').replace('Orj./İstisna 3,0 1,00','Orj./İstisna 3,1 1,00').replace('Yasal Kesinti Toplamı 2,00','Yasal Kesinti Toplamı 2,12').replace('Kesinti Top. 3,50','Kesinti Top. 3,62').replace('Net Ödenen 7,00','Net Ödenen 6,88')));
   return o.v.gvOI[0]==3.12&&o.tamam.gvOI=='3,1'&&BR.denetle(o).ok});
  t('Bordro görseli: dosya adından ay (Kasım 2030 · 2030-11 · 11.2030)',BR.adAy('Bordro Kasım 2030.jpg')=='2030-11'&&BR.adAy('bordro-2030-11.pdf')=='2030-11'&&BR.adAy('11.2030.jpg')=='2030-11'&&BR.adAy('x.jpg')=='');
  t('Bordro görseli: düğme → önizleme (kırmızı alan onaylanamaz) → düzelt → onay; klasör hatırlanır, var olan ayda elle düzeltme korunur',function(){var A0=API,ist=null,ok=false,yk=ORV.yenile,
    sat=BM.split('\n').map(function(l){return l.split(' ').map(function(s){return {s:s}})});
   ORV.yenile=function(){};var y0=S.bordro.yol;S.bordro.yol='C:\Eski';
   try{var i0=BR.bul('2030-02');S.bordro.aylar[i0].duz.normal=1;
    API=Object.assign({},A0,{bordro:Object.assign({},A0&&A0.bordro,{gorsel:function(y){ist=y;return{then:function(f){f({klasor:'C:\Bordro-jpg',ad:'b.jpg',tur:'ocr',satirlar:sat.map(function(r){return r.map(function(w){return {s:w.s.replace('7,00','7,10')}})})})}}}})});
    var h0=BR.sayfa();BR.gorselAl();var o=BR.ui.on,h1=BR.sayfa();
    ok=/Bordro görseli\/PDF içe aktar/.test(h0)&&ist=='C:\Eski'&&S.bordro.yol=='C:\Bordro-jpg'&&!!o&&/Bordro önizleme/.test(h1)&&/br-hata/.test(h1)&&/disabled title="Kırmızı/.test(h1)&&BR.onOnay()===false&&!!BR.ui.on;
    o.ay='2030-02';var e=document.createElement('input');e.setAttribute('data-id','net');e.setAttribute('data-p','0');e.value='7,00';BR.onGir(e);var h2=BR.sayfa();
    ok=ok&&BR.denetle(o).ok&&!/disabled title="Kırmızı/.test(h2)&&/ayı güncelle/.test(h2)&&BR.onOnay()===true&&!BR.ui.on;
    var m=S.bordro.aylar[BR.bul('2030-02')];ok=ok&&m.v.net==7&&m.v.normal[1]==1250.75&&m.v.kesTop==3.5&&/güncellendi/.test(BR.ui.ok);
    API=Object.assign({},A0,{bordro:{gorsel:function(){return{then:function(f){f({klasor:'C:\Bordro-jpg',ad:'c.pdf',hata:'metin yok'})}}}}});BR.gorselAl();ok=ok&&!BR.ui.on&&/metin yok/.test(BR.ui.er)}
   finally{API=A0;ORV.yenile=yk;BR.ui.on=null;BR.ui.er='';S.bordro.yol=y0}return ok});
  t('Bordro görseli: sürükle-bırak katmanı yalnız Bordro sayfasında; bırakılan dosyalar sırayla önizlenir, desteklenmeyen uyarılır, klasör hatırlanmaz',function(){var A0=API,yk=ORV.yenile,pg0=pg,b0=BR.birak,ok=false,gelen=[],y0=S.bordro.yol;
   var sat=BM.split('\n').map(function(l){return l.split(' ').map(function(s){return {s:s}})}),hemen=function(v){return{then:function(f){f(v)}}},dosya=function(n){return {name:n,arrayBuffer:function(){return hemen(new ArrayBuffer(4))}}};
   ORV.yenile=function(){};S.bordro.yol='C:\Eski';
   try{API=Object.assign({},A0,{bordro:{gorselVeri:function(o){gelen.push(o.ad);return hemen({ad:o.ad,tur:'ocr',satirlar:sat})}}});
    var n=BR.birak([dosya('a.jpg'),dosya('notlar.txt'),dosya('b.PNG')]);
    ok=n==2&&/Desteklenmeyen dosya: notlar\.txt/.test(BR.ui.er)&&BR.ui.on&&BR.ui.on.ad=='a.jpg'&&gelen.join()=='a.jpg'&&/sırada 1 dosya daha/.test(BR.sayfa())&&S.bordro.yol=='C:\Eski';
    BR.onVazgec();ok=ok&&BR.ui.on&&BR.ui.on.ad=='b.PNG'&&gelen.join()=='a.jpg,b.PNG';BR.onVazgec();ok=ok&&!BR.ui.on&&!(BR.ui.kuyruk||[]).length;
    ok=ok&&BR.birak([dosya('x.docx')])===0&&/x\.docx/.test(BR.ui.er);
    // Katman: Bordro dışındaki sayfada açılmaz; Bordro'da açılır, bırakınca kapanır ve dosyalar BR.birak'a gider
    var dt=new DataTransfer();dt.items.add(new File(['x'],'c.pdf',{type:'application/pdf'}));var ev=function(t){var e=new DragEvent(t,{bubbles:true,cancelable:true,dataTransfer:dt});document.dispatchEvent(e);return e};
    pg='gun';ev('dragenter');var k0=!!document.getElementById('brBirak');pg='bordro';var e1=ev('dragenter'),k1=document.getElementById('brBirak');var al=null;BR.birak=function(L){al=L};ev('drop');
    ok=ok&&!k0&&e1.defaultPrevented&&!!k1&&/Bordroyu buraya bırak/.test(k1.textContent)&&!document.getElementById('brBirak')&&al&&al.length==1&&al[0].name=='c.pdf'}
   finally{API=A0;ORV.yenile=yk;pg=pg0;BR.birak=b0;BR.ui.on=null;BR.ui.kuyruk=[];BR.ui.er='';S.bordro.yol=y0;var k=document.getElementById('brBirak');if(k)k.remove()}return ok});
  t('Bordro: menüde sayfa kayıtlı',!!ORV.sayfalar.bordro&&!!ORV.altBul('bordro')&&!!ORV.IKON.bordro);
  // İlaç Planı
  a.ilac=[{id:'tA',eklendi:Date.now()-3*864e5,ad:'Örnek A',miktar:'1 tablet',saat:'08:00',tekrar:'gun'},{id:'tB',ad:'Örnek B',miktar:'5 ml',saat:'20:00',tekrar:'gun',actok:'tok'},{id:'tC',ad:'Örnek C',miktar:'1',saat:'13:00',tekrar:'haftasonu'}];
  a.ilacAl={};a.ilacAl[OA.bugunKey()+'|tA']=Date.now();IP.ui={duz:'',er:'',ok:''};
  var ip=IP.sayfa(),gs=new Date().getDay(),hs=gs==0||gs==6;
  t('İlaç: sayfa ve menü (Ailem › İlaç Planı)',!!ORV.sayfalar.ilac&&ORV.altKat('ilac').id=='aile'&&/İlaç Planı/.test(ip));
  t('İlaç: bugün sayacı (hafta sonu ilacı yalnız hafta sonu)',IP.sayac().top==(hs?3:2)&&IP.sayac().al==1,JSON.stringify(IP.sayac()));
  t('İlaç: saat dilimleri ve Alındı işareti',/Sabah/.test(ip)&&/Akşam/.test(ip)&&/Alındı \d\d:\d\d/.test(ip)&&/Tok karnına/.test(ip));
  t('İlaç: son 7 gün uyum tablosu',/Son 7 gün/.test(ip)&&/ip-7c al/.test(ip)&&/% ?\d+ uyum|%\d+ uyum/.test(ip));
  t('İlaç: planda düzelt / kaldır düğmeleri',/IP.duzenle\('tA'\)/.test(ip)&&/OA.ilacSil\('tA'\)/.test(ip));
  IP.ui.duz='tB';var ipd=IP.sayfa();
  t('İlaç: düzeltme formu dolu gelir',/İlacı düzelt/.test(ipd)&&/value="Örnek B"/.test(ipd)&&/value="tok" selected/.test(ipd));
  t('İlaç: ekip üyesi adı geçmez',!/Iris/.test(ip));
  // 0.9.23: ekip kaldırıldı — Ailem ve Anasayfa'da çalışan izi kalmaz
  var ar0=arg,P={};
  try{['anasayfa','butce','saglik','market','satinalma','evisleri'].forEach(function(id){try{P[id]=ORV.sayfalar[id].ciz('')}catch(e){P[id]='HATA '+e.message}})}finally{arg=ar0}
  t('Ekipsiz: Ailem sayfaları hatasız ve persona adı yok',['butce','saglik','market','satinalma','evisleri'].every(function(id){return P[id].indexOf('HATA')!==0&&!/b(Otto|Iris|Marco|Nerya|Mia|Remy|Sage)b/.test(P[id].replace(/<[^>]+>/g,' '))}),JSON.stringify(['butce','saglik','market','satinalma','evisleri'].map(function(id){var m=P[id].replace(/<[^>]+>/g,' ').match(/.{0,30}b(Otto|Iris|Marco|Nerya|Mia|Remy|Sage)b.{0,30}/);return id+':'+(m?m[0]:'')})));
  t('Ekipsiz: Anasayfa persona adı yok, "Ay özeti" var',P.anasayfa.indexOf('HATA')!==0&&/Ay özeti/.test(P.anasayfa)&&!/b(Otto|Sage)b/.test(P.anasayfa.replace(/<[^>]+>/g,' ')),(P.anasayfa.replace(/<[^>]+>/g,' ').match(/.{0,30}b(Otto|Sage)b.{0,30}/)||[''])[0]);
  t('Ekipsiz: avatar, çalışana yaz ve çalışan sayfası düğmesi yok; Sağlık›İlaç Planı var',function(){var h=P.butce+P.saglik+P.market+P.satinalma+P.evisleri+P.anasayfa;return !/<img class="oa-av/.test(h)&&h.indexOf('OA.hyAc(')<0&&!/’(y)?[ae] yaz|’ye ilet|’ya ilet| sayfası<\/button>/.test(h)&&h.indexOf("nav('team'")<0&&P.saglik.indexOf("ORV.git0('ilac')")>=0});
 }finally{S.bordro=b0;BR.ui=JSON.parse(u0);a.ilac=il0;a.ilacAl=al0;IP.ui=JSON.parse(ip0);if(!b0)delete S.bordro}
 return Promise.resolve(R)};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__bordroTest()}catch(e){y=Promise.resolve([{n:'Bordro: test çöktü',ok:false,m:String(e&&e.message||e)}])}return y.then(function(y){return x.concat(y)})})}})();
// Ekran görüntüleri: orvbr_bordro.png, orvbr_ilac.png (ORV_SMOKE_BOYUT ile) — uydurma örnek veri
(function(){var sr=window.__smokeRoutes,sg=window.__smokeGo;window.__smokeRoutes=function(){return sr().concat([['orvbr','bordro',''],['orvbr','ilac','']])};
 window.__smokeGo=function(r){if(r[0]!='orvbr')return sg(r);try{
  if(r[1]=='bordro'){var v1={gun:[30,30],normal:[180,40000],hgt:[30,8000],fc50:[20,6000],ikramiye:15000,aile:200,yasam:30,top:69230,sm:68000,sgk:0.14,gvm:55000,dvm:69230,tgvm:300000,tgv:40000,isvSsk:14000,isvIssiz:1300,ssk:9500,issiz:680,gv:8200,dv:400,asgari:120000,gvOI:[12000.5,3800.5],dvOI:[650.2,250.2],yTop:18780,ilkNet:50450,sendika:1500,bes:2000,oYasam:25,oTop:3525,kesTop:22305,net:46925},
   v2=JSON.parse(JSON.stringify(v1));v2.normal=[170,38000];v2.fc50=[28,8400];v2.top=69630;v2.gv=9100;v2.yTop=19680;v2.ilkNet=49950;v2.bes=0;v2.oTop=1525;v2.kesTop=21205;v2.net=48425;
   S.bordro={aylar:[{ay:'2030-01',h:{tip:'NORMAL',lokasyon:'Örnek Fabrika',sicil:'X000',ad:'Örnek Kişi',pozisyon:'100',medeni:'Evli',cocuk:0,gorev:'Operatör',birim:250},v:v1,duz:{}},{ay:'2030-02',h:{tip:'NORMAL',lokasyon:'Örnek Fabrika',sicil:'X000',ad:'Örnek Kişi',pozisyon:'100',medeni:'Evli',cocuk:0,gorev:'Operatör',birim:250},v:v2,duz:{bes:1}}]};BR.ui={ay:'2030-02',duz:'',bas:false,er:'',ok:''}}
  else{var a=OA.st();a.ilac=[{id:'s1',eklendi:Date.now()-5*864e5,ad:'Örnek vitamin',miktar:'1 tablet',saat:'08:00',tekrar:'gun',actok:'tok'},{id:'s2',ad:'Örnek şurup',miktar:'5 ml',saat:'13:00',tekrar:'gun'},{id:'s3',ad:'Örnek damla',miktar:'2 damla',saat:'21:30',tekrar:'gun'}];a.ilacAl[OA.bugunKey()+'|s1']=Date.now()}
  try{ORV.zpTog(false)}catch(e){}ORV.git0(r[1]);return {}}catch(e){return {error:e.message}}}})();
