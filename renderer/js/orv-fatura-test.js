// Orvane 0.9.134 · Faturalar (yalnız `electron . --smoke`). Uydurma kayıt yalnız bu testte, geçici veri klasöründe;
// bitişte S eski hâline döner, hiçbir şey kaydedilmez.
window.__faturaTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Fatura: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Fatura: '+n,ok:false,m:e.message})}}
 var sB=JSON.stringify(S.tasarruf===undefined?null:S.tasarruf),hadT=S.tasarruf!==undefined,fB=JSON.stringify(S.finans),oB=JSON.stringify(OA.st().odeme||[]),sv=window.save,tst=window.toast,cb=window.confirmBox,ak=OA.kaydet;
 window.save=function(){};window.toast=function(){};OA.kaydet=function(){};
 try{
  delete S.tasarruf; // eski veri: fatura dizisi hiç yok
  t('Eski veride (fatura dizisi yok) liste boş açılır ve Tasarruf sayfası çizilir',function(){return FT.liste().length==0&&/Faturalar/.test(TSR.sayfa())&&/Henüz fatura kaydı yok/.test(TSR.sayfa())});
  t('Türkçe sayı okuma',function(){return FT.sayi('1.234,56')==1234.56&&FT.sayi('1234,5')==1234.5&&FT.sayi('1234.5')==1234.5&&FT.sayi('1.234')==1234&&FT.sayi('')===null&&isNaN(FT.sayi('abc'))});
  var kay0=(S.finans.kayit||[]).length;
  var r=FT.ekle({tur:'elektrik',kurum:'T-Elk',donem:'2019-03',tutar:'1.234,50',ilkTarih:'2019-02-01',sonTarih:'2019-03-02',ilkSayac:'1000',sonSayac:'1210,5',sonOdeme:'2019-03-20',onceki:'0',destek:'100',kanal:'sms'});
  var f=r.fatura;
  t('Ekleme: kimlik, alanlar, durum bekliyor, kayda hesap değeri yazılmadı',function(){return r.ok&&/^ft/.test(f.id)&&f.tutar==1234.5&&f.durum=='bekliyor'&&f.destek==100&&f.kanal=='sms'&&!('tuketim' in f)&&!('gunluk' in f)});
  t('Hesap: tüketim, gün, günlük, birim başı',function(){var h=FT.hesap(f);return h.tuketim==210.5&&h.gun==29&&Math.abs(h.gunluk-210.5/29)<1e-9&&Math.abs(h.birimTutar-1234.5/210.5)<1e-9&&h.birim=='kWh'});
  t('Gider yazılmadı (bekliyor)',(S.finans.kayit||[]).length==kay0);
  t('Düzenleme: tutar değişir, kimlik sabit',function(){var id=f.id,x=FT.guncelle(id,{tutar:'1.300,00'});return x.ok&&FT.bul(id).tutar==1300&&FT.liste().length==1});
  t('Zorunlu alan: tutar boşsa kayıt açılmaz',function(){var x=FT.ekle({tur:'su',donem:'2019-03',tutar:''});return !!x.hata&&FT.liste().length==1});
  t('Ters sayaç uyarı verir ama kaydeder; tüketim hesaplanmaz',function(){var x=FT.ekle({tur:'su',donem:'2019-02',tutar:'200',ilkSayac:'50',sonSayac:'40',ilkTarih:'2019-02-10',sonTarih:'2019-02-01'});return x.ok&&x.uyari.length>=2&&FT.hesap(x.fatura).tuketim===null});
  t('Sayaçsız tür (internet) sayaç alanı tutmaz',function(){var x=FT.ekle({tur:'internet',donem:'2019-03',tutar:'300',ilkSayac:'5'});return x.ok&&x.fatura.ilkSayac===null});
  t('Önceki aya ve geçen yıla göre fark',function(){FT.ekle({tur:'elektrik',kurum:'T-Elk',donem:'2019-02',tutar:'1000',ilkSayac:'800',sonSayac:'1000',ilkTarih:'2019-01-01',sonTarih:'2019-02-01'});FT.ekle({tur:'elektrik',kurum:'T-Elk',donem:'2018-03',tutar:'900'});var fk=FT.fark(FT.bul(f.id));return fk.onceki&&fk.onceki.fark==300&&fk.gecenYil&&fk.gecenYil.fark==400});
  // Yaklaşan masraflar: tek satır
  var bg=OA.bugunKey();
  t('Bekleyen fatura Yaklaşan masraflarda TEK satır (bağsız)',function(){var L=VR.yaklasan(36500).filter(function(x){return x.id=='ft:'+f.id});return L.length==1&&L[0].tip=='odeme'});
  t('Gider kayıtlarından fatura kendiliğinden üretilmez',FT.liste().length==5);
  // Ödendi → gider bir kez
  var b0=fnAyToplam('2019-03').benimGider,k0=S.finans.kayit.length;
  t('Ödendi: gider BİR kez yazılır (kalem Fatura), ikinci basış yazmaz',function(){var a=FT.ode(f.id,'2019-03-18');var b=FT.ode(f.id,'2019-03-18');var n=S.finans.kayit.length-k0;var g=FT.giderBul(FT.bul(f.id).giderId);return a.ok&&b.zatenOdendi&&n==1&&g&&g.kalem=='Fatura'&&g.tutar==1300&&g.tarih=='2019-03-18'});
  t('Bütçe: o ayın gideri tam fatura tutarı kadar artar',function(){return Math.abs(fnAyToplam('2019-03').benimGider-b0-1300)<0.01});
  t('Ödenen fatura Yaklaşan masraflardan çıkar',VR.yaklasan(36500).filter(function(x){return x.id=='ft:'+f.id}).length==0);
  t('OA.odendi("ft:...") yolu da gideri tekrar yazmaz',function(){var n=S.finans.kayit.length;OA.odendi('ft:'+f.id);return S.finans.kayit.length==n});
  // Beklenen ödemeye bağ
  var od={id:'tst-od',ad:'TST Su',tutar:200,tarih:'2019-03-25',odendi:false};OA.st().odeme.push(od);
  var su=FT.liste().filter(function(x){return x.tur=='su'})[0];
  t('Aynı tutarlı beklenen ödeme "benzer" olarak önerilir (kendiliğinden bağlanmaz)',function(){var B=FT.benzerler(su);return B.some(function(x){return x.id=='tst-od'})&&!su.bag});
  t('Bağlanınca Yaklaşan masraflarda yine TEK satır (beklenen ödemeninki)',function(){FT.bagla(su.id,'odeme','tst-od');var L=VR.yaklasan(36500).filter(function(x){return x.id=='ft:'+su.id||x.id=='tst-od'});return L.length==1&&L[0].id=='tst-od'});
  t('Bağlı fatura ödendi → gider bir kez (OA.odendi)',function(){var n=S.finans.kayit.length;FT.ode(su.id,'2019-03-26');return S.finans.kayit.length==n+1&&OA.st().odeme.filter(function(x){return x.id=='tst-od'})[0].odendi&&FT.bul(su.id).giderId});
  t('Gider kaydına bağlanan fatura ikinci gider yazmaz',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:300,kalem:'İnternet',tarih:'2019-03-10',not:'TST'});var it=FT.liste().filter(function(x){return x.tur=='internet'})[0];var n=S.finans.kayit.length;FT.bagla(it.id,'gider',g.id);return FT.bul(it.id).durum=='odendi'&&S.finans.kayit.length==n&&FT.ode(it.id).zatenOdendi});
  t('Osmangazi karşılaştırması: fatura+gider aynı ayda iki kez sayılmaz',function(){var K=TSR.gider(),o=TSR.turOrt(K,'2019-03');return o.elektrik&&Math.abs(o.elektrik.ay['2019-03']-1300)<0.01});
  t('Silme: fatura gider kaydını silmez',function(){var gid=FT.bul(f.id).giderId,r=FT.sil(f.id);return r.ok&&r.giderKaldi&&!FT.bul(f.id)&&!!FT.giderBul(gid)});
  t('Faturalar bölümü çizilir (filtre, liste, ekle düğmesi)',function(){FT.ui.tur='hepsi';FT.ui.yil='hepsi';var h=TSR.sayfa();return /id="ftEkle"/.test(h)&&/Elektrik/.test(h)&&/Aylık tutar ve tüketim/.test(h)});
  // 0.9.134 düzeltme 1: doğrudan "Ödendi" iken bütçede aynı gider varsa ikinci gider yazılmaz
  t('Doğrudan Ödendi kaydı + aynı tutarda gider zaten var → gider yazılmadan soru döner, fatura bekliyor kalır',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:777.77,kalem:'Doğalgaz',tarih:'2019-04-05',not:'TST'});var n=S.finans.kayit.length;var x=FT.ekle({tur:'dogalgaz',donem:'2019-04',tutar:'777,77',durum:'odendi',odemeTarih:'2019-04-06'});return x.ok&&x.soru&&x.soru.length==1&&x.soru[0].id==g.id&&S.finans.kayit.length==n&&x.fatura.durum=='bekliyor'&&!x.fatura.giderId});
  t('Soruda "Bağla" → fatura ödendi, ikinci gider yok',function(){var n=S.finans.kayit.length,fa=FT.liste().filter(function(z){return z.tur=='dogalgaz'})[0],B=FT.benzerler(fa);FT.bagOk(fa.id,'gider',B[0].id,1);return FT.bul(fa.id).durum=='odendi'&&S.finans.kayit.length==n});
  t('Soruda "Ayrı yaz" → gider bir kez yazılır, ikinci basış yazmaz',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:555.55,kalem:'Su',tarih:'2019-05-05',not:'TST'});var x=FT.ekle({tur:'su',donem:'2019-05',tutar:'555,55',durum:'odendi'});var n=S.finans.kayit.length;FT.ayriYaz(x.fatura.id);FT.ayriYaz(x.fatura.id);return x.soru&&S.finans.kayit.length==n+1&&FT.bul(x.fatura.id).durum=='odendi'});
  t('Bekliyor → Ödendi (düzenleme) ve ✓ düğmesi de gider yazmadan önce sorar',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:333.33,kalem:'Elektrik',tarih:'2019-06-05',not:'TST'});var x=FT.ekle({tur:'elektrik',donem:'2019-06',tutar:'333,33'});var n=S.finans.kayit.length;var a=FT.guncelle(x.fatura.id,{durum:'odendi'});var b=FT.ode(x.fatura.id);var c=OA.odendi('ft:'+x.fatura.id);return a.soru&&b.soru&&S.finans.kayit.length==n&&FT.bul(x.fatura.id).durum=='bekliyor'});
  // düzeltme 2: bağlı beklenen ödeme silinirse bağ geçersiz
  t('Bağlı beklenen ödeme silinince fatura Yaklaşan masraflarda görünür ve Ödendi gideri bir kez yazar',function(){var od2={id:'tst-od2',ad:'TST Diğer',tutar:123.45,tarih:'2019-07-20',odendi:false};OA.st().odeme.push(od2);var x=FT.ekle({tur:'diger',donem:'2019-07',tutar:'123,45',bag:{tip:'odeme',id:'tst-od2'},sonOdeme:'2019-07-20'});var fid=x.fatura.id;var once=VR.yaklasan(36500).filter(function(y){return y.id=='ft:'+fid}).length;OA.st().odeme=OA.st().odeme.filter(function(y){return y.id!='tst-od2'});var sonra=VR.yaklasan(36500).filter(function(y){return y.id=='ft:'+fid}).length;var n=S.finans.kayit.length;var a=FT.ode(fid,'2019-07-21');var b=FT.ode(fid,'2019-07-21');var g=FT.giderBul(FT.bul(fid).giderId);return once==0&&sonra==1&&a.ok&&b.zatenOdendi&&S.finans.kayit.length==n+1&&g&&g.tutar==123.45&&!FT.bul(fid).bag});
  // 0.9.134 denetim bulguları
  t('Bağlı beklenen ödeme ✓ (OA.odendi) ile ödenince fatura giderId alır; Osmangazi\'de çift sayılmaz',function(){var od={id:'tst-od3',ad:'TST Elk',tutar:444.44,tarih:'2019-08-28',odendi:false};OA.st().odeme.push(od);var x=FT.ekle({tur:'elektrik',donem:'2019-08',tutar:'444,44',bag:{tip:'odeme',id:'tst-od3'}});var n=S.finans.kayit.length;OA.odendi('tst-od3');var fa=FT.bul(x.fatura.id),g=fa.giderId&&FT.giderBul(fa.giderId);return fa.durum=='odendi'&&!!g&&S.finans.kayit.length==n+1&&FT.disla(g,'elektrik','2019-09')&&FT.giderAdaylari().every(function(k){return k.id!=g.id})});
  t('Fatura Ödendi (bağlı ödeme yolu): gider faturadaki ödeme tarihine yazılır, bugüne değil',function(){var od={id:'tst-od4',ad:'TST Su2',tutar:222.22,tarih:'2019-09-28',odendi:false};OA.st().odeme.push(od);var x=FT.ekle({tur:'su',donem:'2019-09',tutar:'222,22',bag:{tip:'odeme',id:'tst-od4'},durum:'odendi',odemeTarih:'2019-09-15'});var fa=FT.bul(x.fatura.id);var g=fa.giderId&&FT.giderBul(fa.giderId);return x.ok&&!x.soru&&g&&g.tarih=='2019-09-15'&&fa.odemeTarih=='2019-09-15'&&OA.bugunKey()!='2019-09-15'});
  t('Beklenen ödemeye bağlı faturada da benzer gider sorulur; gider yazılmaz',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:611.11,kalem:'Cep',tarih:'2019-10-03',not:'TST'});var od={id:'tst-od5',ad:'TST Cep',tutar:611.11,tarih:'2019-10-28',odendi:false};OA.st().odeme.push(od);var x=FT.ekle({tur:'cep',donem:'2019-10',tutar:'611,11',bag:{tip:'odeme',id:'tst-od5'}});var n=S.finans.kayit.length;var r=FT.ode(x.fatura.id);return r.soru&&r.soru.length==1&&r.soru[0].tip=='gider'&&S.finans.kayit.length==n&&FT.bul(x.fatura.id).durum=='bekliyor'&&!od.odendi});
  t('Silme onayı sorar',function(){var sor=0;window.confirmBox=function(){sor++};var id=FT.liste()[0].id;FT.silSor(id);window.confirmBox=cb;return sor==1&&!!FT.bul(id)});
 }finally{
  if(hadT)S.tasarruf=JSON.parse(sB);else delete S.tasarruf;S.finans=JSON.parse(fB);OA.st().odeme=JSON.parse(oB);
  window.save=sv;window.toast=tst;window.confirmBox=cb;OA.kaydet=ak}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__faturaTest()}catch(e){y=[{n:'Fatura: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
// Ekran görüntüsü yolları (yalnız smoke; içeriksiz: boş durum ve boş form)
(function(){var sr=window.__smokeRoutes,sg=window.__smokeGo;window.__smokeRoutes=function(){return sr().concat([['faturalar','bos',''],['faturalar','form','']])};
 window.__smokeGo=function(r){if(r[0]!='faturalar')return sg(r);try{try{ORV.zpTog(false)}catch(e){}try{OA.dlgKapat()}catch(e){}ORV.git0('tasarruf');
  return new Promise(function(res){setTimeout(function(){try{if(r[1]=='form')FT.dlg();else{var q=document.getElementById('tsr-h-fatura');if(q)q.scrollIntoView({block:'start'})}}catch(e){}setTimeout(function(){res({})},900)},1600)})}catch(e){return {error:e.message}}}})();
