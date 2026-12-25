// Orvane 0.9.45 · Banka dökümü içe aktarma testleri (yalnız `electron . --smoke`, geçici veri klasöründe).
// Gerçek döküm kullanılmaz: ayrıştırma metin satırlarıyla denenir; kişi adı yok, numaralar örnek desen. Durum sonunda geri alınır.
window.__dokumTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Döküm: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Döküm: '+n,ok:false,m:e.message})}}
 var y={fn:S.finans?JSON.stringify(S.finans):null,ui:JSON.stringify(BD.ui),dv:BKD.DEVIR},toast0=window.toast;
 var bu=GG.buAy(),a1=GG.ayKay(bu,-1),a2=GG.ayKay(bu,-2),g=function(ay,d){var p=ay.split('-');return d+'.'+p[1]+'.'+p[0]},iso=function(ay,d){return ay+'-'+d};
 var LISTE=['11112222','1234…5678'].concat(BDO.VARSAYILAN);
 try{
  window.toast=function(){};BKD.DEVIR='2999-01';
  // ---- Ayrıştırma ----
  var A=BDO.ayristir(['HESAP HAREKETLERİ','Tarih Açıklama İşlem Tutarı Bakiye',
   g(a2,'01')+' 10:12 MARKET ALIŞVERİŞİ -250,40 TL 1.749,60 TL',
   g(a2,'02')+' FAST GİDEN 11112222 -500,00 TL 1.249,60 TL','AÇIKLAMA DEVAMI',
   g(a2,'02')+' FAST ÜCRETİ - 6,00 1.243,60',g(a2,'02')+' BSMV -0,30 1.243,30',
   g(a2,'05')+' MAAŞ ÖDEMESİ 10.000,00 11.243,30','Sayfa 1/2','Tarih Açıklama Tutar Bakiye',
   g(a2,'06')+' ATM PARA ÇEKME -1.000,00 10.243,30',g(a2,'07')+' GSM FATURA OTOMATİK ÖDEME 0532 111 22 33 -300,00 9.943,30',
   g(a2,'08')+' KART 1234 **** **** 5678 YÜKLEME -100,00 9.843,30',g(a2,'09')+' QR KOD İLE PARA YATIRMA 200,00 10.043,30']);
  var H=A.hareketler;
  t('PDF satırları hareketlere ayrılır (tarih, açıklama, tutar, bakiye)',H.length==9&&H[0].tarih==iso(a2,'01')&&H[0].tutar==250.4&&H[0].yon=='cikis'&&H[0].bakiye==1749.6,function(){return JSON.stringify(H.slice(0,2))});
  t('Alt satırdaki açıklama devamı eklenir, sayfa başlığı eklenmez',/AÇIKLAMA DEVAMI$/.test(H[1].aciklama)&&!H.some(function(h){return /Sayfa|Tarih Açıklama/.test(h.aciklama)}),function(){return H.map(function(h){return h.aciklama}).join(' | ')});
  t('Ayrık eksi işareti ve "TL" okunur; gelen para giriş',H[2].tutar==6&&H[2].yon=='cikis'&&H[4].yon=='giris'&&H[4].tutar==10000);
  var D=BDO.ayristir([g(a1,'03')+' GELEN TRANSFER 100,00 600,00',g(a1,'02')+' HARCAMA 50,00 500,00',g(a1,'01')+' HARCAMA 10,00 550,00']).hareketler;
  t('İşaretsiz tutarda yön bakiye zincirinden çıkar (yeniden eskiye sıralı döküm)',D[0].yon=='giris'&&D[1].yon=='cikis'&&!D[0].belirsiz&&D[2].belirsiz,function(){return JSON.stringify(D)});
  var S2=BDO.ayristir([g(a1,'01')+' A 900,00 10,00',g(a1,'02')+' B 890,00 10,00']).hareketler;
  t('Bakiye önce yazılmışsa sütunlar zincirle düzelir',S2.length==2&&S2[1].tutar==10&&S2[1].bakiye==890&&S2[1].yon=='cikis',function(){return JSON.stringify(S2)});
  // ---- Sınıflama ----
  var P=BDO.plan(H,{bugunAy:bu,liste:LISTE,kayitlar:[]}),s=function(i){return P[i].sinif+'/'+P[i].kalem};
  t('Kendi hesap numarası iç transfer (kaydedilmez)',s(1)=='ic/'&&!P[1].ekle);
  t('Kart deseni "1234…5678" iç transfer',s(7)=='ic/'&&!P[7].ekle,s(7));
  t('QR para yatırma iç transfer (varsayılan desen)',s(8)=='ic/',s(8));
  t('Gelen para gelir eklenmez',s(4)=='gelir/'&&!P[4].ekle);
  t('FAST ücreti ve BSMV → Banka ücreti',s(2)=='gider/Banka ücreti'&&s(3)=='gider/Banka ücreti');
  t('ATM → Nakit çekim',s(5)=='gider/Nakit çekim');
  t('Fatura → Fatura, notta hat no',s(6)=='gider/Fatura'&&/hat 05321112233/.test(P[6].not),function(){return s(6)+' '+P[6].not});
  t('Başka kişiye FAST → Havale',BDO.sinifla({aciklama:'FAST GİDEN ALICI',yon:'cikis'},LISTE).kalem=='Havale');
  t('Market sözcüğü → Market; bilinmeyen → Diğer',s(0)=='gider/Market'&&BDO.sinifla({aciklama:'XYZ',yon:'cikis'},LISTE).kalem=='Diğer');
  t('Önceki seçim hatırlanır (hafıza)',BDO.sinifla({aciklama:'FAST GİDEN ALICI 99',yon:'cikis'},LISTE,{'fast giden alici':'Ev'}).kalem=='Ev');
  t('Eski "Kira" hafızası ve kira sözcüğü yeni satırı "Kira" yapmaz',BDO.sinifla({aciklama:'FAST GİDEN ALICI 99',yon:'cikis'},LISTE,{'fast giden alici':'Kira'}).kalem=='Ev'&&BDO.sinifla({aciklama:'KIRA ODEMESI',yon:'cikis'},LISTE,{}).kalem=='Ev'&&BD.KALEM.indexOf('Kira')<0);
  t('Desen Türkçe harf ve büyük/küçük harf duyarsız',BDO.eslesir('ÖRNEK ŞUBE','ornek sube havalesi')&&!BDO.eslesir('örnek','başka'));
  // ---- Plan: tekrar ve bu ay ----
  var B=BDO.plan([{tarih:iso(bu,'01'),aciklama:'MARKET',tutar:5,yon:'cikis'},{tarih:iso(a1,'01'),aciklama:'MARKET',tutar:5,yon:'cikis'},{tarih:iso(a1,'01'),aciklama:'MARKET',tutar:5,yon:'cikis'}],{bugunAy:bu,liste:LISTE,kayitlar:[]});
  t('İçinde bulunulan ay varsayılan eklenmez; geçmiş ay eklenir',B[0].buAy&&!B[0].ekle&&B[1].ekle);
  t('Aynı dosyada aynı hareket iki kez varsa ikisi ayrı kimlik alır',B[1].id!=B[2].id&&B[2].id.indexOf(B[1].id)==0);
  var B2=BDO.plan([{tarih:iso(a1,'01'),aciklama:'MARKET',tutar:5,yon:'cikis'},{tarih:iso(a1,'03'),aciklama:'X',tutar:7,yon:'cikis'}],{bugunAy:bu,liste:LISTE,kayitlar:[{id:B[1].id,tur:'gider',tutar:5,tarih:iso(a1,'01')},{id:'u1',tur:'gider',tutar:7,tarih:iso(a1,'04'),kaynak:'masaustu'}]});
  t('Eklenmiş hareket "zaten eklendi"; aynı tutarlı yakın kayıt "olası tekrar", varsayılan eklenmez',B2[0].durum=='var'&&!B2[0].ekle&&B2[1].durum=='benzer'&&!B2[1].ekle);
  // ---- Yazma: geçmiş ay net 0, kullanıcı kaydı değişmez, tekrar yok ----
  delete S.finans;fnS();BD.ayarKaydet(LISTE.join('\n'));
  var gel=fnKaydet({tur:'gelir',kim:'cagla',tutar:'10000',kalem:'Maaş',tarih:iso(a2,'05'),not:'',kaynak:'bordro'},'tg1');
  var kul=fnKaydet({tur:'gider',kim:'cagla',tutar:'1500',kalem:'Kira',tarih:iso(a2,'03'),not:'el',kaynak:'masaustu'},'tu1');
  var kd=fnKaydet({tur:'gider',kim:'cagla',tutar:'8500',kalem:GG.KD,tarih:iso(a2,'28'),not:'bakiye bildirimi',kaynak:'bakiye'},'tk1');kd.kd='aile';kd.bakEk='gecmis';
  var kulS=JSON.stringify(kul);
  var Q=BDO.plan(H,BD.ctx()),bilinen=Q.filter(function(r){return r.ekle}).reduce(function(n,r){return n+r.tutar},0);
  var cur=BDO.plan([{tarih:iso(bu,'02'),aciklama:'MARKET',tutar:9,yon:'cikis'}],BD.ctx());Q=Q.concat(cur.map(function(r,i){r.i=Q.length+i;return r}));
  var s1=BD.yaz(Q),T=OA.ayToplam(a2),kdS=fnS().kayit.filter(function(k){return k.id=='tk1'})[0];
  t('Geçmiş ayın giderleri eklenir; iç transfer, gelir ve bu ay eklenmez',s1.eklendi==5&&!fnS().kayit.some(function(k){return k.kaynak=='banka'&&(k.tarih.slice(0,7)==bu||k.tur=='gelir')}),function(){return JSON.stringify(s1)});
  t('Geçmiş ay net 0: kayıt dışı harcama = gelir − bilinen gider',Math.abs(T.gelir-T.gider)<0.01&&kdS&&Math.abs(kdS.tutar-(10000-1500-bilinen))<0.01,function(){return JSON.stringify(T)+' kd '+(kdS&&kdS.tutar)});
  t('Kayıt dışı harcamanın eski değeri nota ve geçmişe yazılır',kdS&&/önceki 8\.500,00 ₺/.test(kdS.not)&&kdS.eski&&kdS.eski[0].t==8500,function(){return kdS&&kdS.not});
  t('Kullanıcının girdiği kayıt değişmez',JSON.stringify(fnS().kayit.filter(function(k){return k.id=='tu1'})[0])==kulS);
  t('Fatura notu şirket ve hat no ile yazılır',fnS().kayit.some(function(k){return k.kaynak=='banka'&&k.kalem=='Fatura'&&/hat 05321112233/.test(k.not)}));
  var n0=fnS().kayit.length,s2=BD.yaz(BDO.plan(H,BD.ctx()));
  t('Aynı döküm ikinci kez aktarılınca kayıt eklenmez',s2.eklendi==0&&fnS().kayit.length==n0,function(){return JSON.stringify(s2)});
  var c2=BDO.plan([{tarih:iso(bu,'02'),aciklama:'MARKET',tutar:9,yon:'cikis'}],BD.ctx());c2[0].ekle=true;var s3=BD.yaz(c2);
  t('Bu ayın hareketi yalnız işaretlenirse eklenir',s3.eklendi==1&&fnS().kayit.some(function(k){return k.kaynak=='banka'&&k.tarih==iso(bu,'02')}));
  var gid=fnS().kayit.filter(function(k){return k.kaynak=='banka'})[0];GG.silKayit(gid.id);var s4=BD.yaz(BDO.plan(H,BD.ctx()));
  t('Silinen banka kaydı yeniden aktarımda geri gelmez',s4.eklendi==0&&!fnS().kayit.some(function(k){return k.id==gid.id}));
  // ---- Telefon (0.9.82): özet alanı ve dokum olayı ----
  var oz=bulutOzet(),dk=oz.aile&&oz.aile.dokum;
  t('Özette dokum alanı: iç transfer, devir ayı, kimlikler',dk&&Array.isArray(dk.ic)&&dk.devir==BKD.DEVIR&&Array.isArray(dk.kim)&&dk.kim.some(function(x){return x==gid.id||/^bd/.test(x)}),function(){return JSON.stringify(dk)});
  var nT=fnS().kayit.length,ev={id:'ev-tel-1',tur:'finans_kayit',veri:{tur:'gider',kim:'cagla',tutar:7.5,kalem:'Market',tarih:iso(a2,'10'),not:'telefon dökümü',kaynak:'dokum',bid:'bdtest1'}};
  bulutUygula(ev);bulutUygula(ev);
  var tk=fnS().kayit.filter(function(k){return k.id=='bdtest1'});
  t('Telefon döküm olayı banka kaydı olarak eklenir, ikinci kez eklenmez',tk.length==1&&tk[0].kaynak=='banka'&&fnS().kayit.length==nT+1);
  t('Telefon döküm olayı gelir kaydı eklemez',function(){var n=fnS().kayit.length;bulutUygula({id:'ev-tel-2',tur:'finans_kayit',veri:{tur:'gelir',kim:'cagla',tutar:5,kalem:'X',tarih:iso(a2,'11'),kaynak:'dokum',bid:'bdtest2'}});return fnS().kayit.length==n});
  t('Telefon olaylarından sonra geçmiş ay net 0 hesaplanır',function(){BD.telNet();var T2=BD.ayDurum(a2);return T2.gelir<=0||Math.abs(T2.hedef-T2.kd)<0.011},function(){return JSON.stringify(BD.ayDurum(a2))});
  // ---- Ayarlar ve ekran ----
  t('Ayarlar listesi satır satır, tekrarsız kaydedilir',JSON.stringify(BD.ayarKaydet(' a \nb\na\n'))=='["a","b"]'&&BD.liste().length==2);
  t('Ayarlar › Veri ve yedek iç transfer listesini gösterir',function(){ORV.git('ayarlar','dokum');var e=document.getElementById('obAyar'),h=e?e.innerHTML:'';return /Kendi hesaplarım \/ iç transfer/.test(h)&&/id="bdIc"/.test(h)});
  BD.ayarKaydet(LISTE.join('\n'));BD.ui.on=null;BD.ui.er='';BD.ui.ok='';
  t('Aile Bütçesi sayfasında "Döküm içe aktar" düğmesi var',/BD\.sec\(\)[^>]*>Döküm içe aktar/.test(ORV.sayfalar.butce.ciz()));
  BD.okunan({ad:'ornek.pdf',satirlar:[g(a1,'01')+' MARKET -12,50 100,00',g(a1,'02')+' GELEN 20,00 120,00']});
  t('Önizleme satırları, sınıf seçimi ve onay düğmesi gösterilir',function(){var h=ORV.sayfalar.butce.ciz();return /Döküm önizleme/.test(h)&&/bd-sel/.test(h)&&/Onayla · 1 kayıt ekle/.test(h)&&/Gelir · eklenmez/.test(h)});
  BD.sinifSec(0,'k:Sağlık');t('Önizlemede sınıf değişir ve hatırlanır',BD.ui.on.rows[0].kalem=='Sağlık'&&BD.hafiza()['market']=='Sağlık');
  BD.sinifSec(0,'ic');t('İç transfere çevrilen satır eklenmez',BDO.kayitlar(BD.ui.on.rows).length==0);
  BD.vazgec();t('Vazgeç önizlemeyi kapatır',!BD.ui.on);
 }catch(e){R.push({n:'Döküm: test çöktü',ok:false,m:e.message+' '+(e.stack||'').split('\n')[1]})}
 finally{window.toast=toast0;BKD.DEVIR=y.dv;if(y.fn)S.finans=JSON.parse(y.fn);else delete S.finans;BD.ui=JSON.parse(y.ui);try{save()}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__dokumTest()}catch(e){y=[{n:'Döküm: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
