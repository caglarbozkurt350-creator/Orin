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
  t('Bağlı beklenen ödeme satırındaki ✓ da benzer gideri sorar; gider yazmaz, sonra Ayrı yaz bir kez yazar',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:812.12,kalem:'İnternet',tarih:'2019-11-03',not:'TST'});var od={id:'tst-od6',ad:'TST Net',tutar:812.12,tarih:'2019-11-28',odendi:false};OA.st().odeme.push(od);var x=FT.ekle({tur:'internet',donem:'2019-11',tutar:'812,12',bag:{tip:'odeme',id:'tst-od6'}});var n=S.finans.kayit.length;OA.odendi('tst-od6');var a1=S.finans.kayit.length==n&&!od.odendi&&FT.bul(x.fatura.id).durum=='bekliyor';FT.ayriYaz(x.fatura.id);return a1&&S.finans.kayit.length==n+1&&od.odendi&&FT.bul(x.fatura.id).durum=='odendi'&&!!FT.bul(x.fatura.id).giderId});
  t('Bağlı ödemeli faturada gidere "Bağla": beklenen ödeme de ödendi sayılır, ✓ ikinci gider yazmaz',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:913.13,kalem:'Cep',tarih:'2019-12-03',not:'TST'});var od={id:'tst-od7',ad:'TST Cep2',tutar:913.13,tarih:'2019-12-28',odendi:false};OA.st().odeme.push(od);var x=FT.ekle({tur:'cep',donem:'2019-12',tutar:'913,13',bag:{tip:'odeme',id:'tst-od7'}});var n=S.finans.kayit.length;FT.bagOk(x.fatura.id,'gider',g.id,1);var fa=FT.bul(x.fatura.id);OA.odendi('tst-od7');return fa.durum=='odendi'&&fa.bag.tip=='gider'&&od.odendi&&S.finans.kayit.length==n&&VR.yaklasan(36500).filter(function(y){return y.id=='tst-od7'}).length==0});
  t('Tekrarlı gruplu beklenen ödemeye bağlı faturada gidere "Bağla": ödeme kapanır, odenTarih yazılır, sonraki vade açılır, ✓ ikinci gider yazmaz',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:714.14,kalem:'Ev',tarih:'2020-01-03',not:'TST'});var od={id:'tst-od8',ad:'TST Aidat',tutar:714.14,tarih:'2020-01-28',odendi:false,grup:'ev',varlikId:'tst-ev',tur:'Aidat',tekrar:'aylik'};OA.st().odeme.push(od);var x=FT.ekle({tur:'diger',donem:'2020-01',tutar:'714,14',bag:{tip:'odeme',id:'tst-od8'}});var n=S.finans.kayit.length;FT.bagOk(x.fatura.id,'gider',g.id,1);var sonraki=OA.st().odeme.filter(function(y){return !y.odendi&&y.tekrarId=='tst-od8'});OA.odendi('tst-od8');return od.odendi&&od.odenTarih=='2020-01-03'&&sonraki.length==1&&sonraki[0].tarih=='2020-02-28'&&S.finans.kayit.length==n&&FT.bul(x.fatura.id).durum=='odendi'});
  t('Bağlı X varken başka ödeme Y\'ye "Bağla" reddedilir: gider yazılmaz, X, Y ve fatura değişmez',function(){var X={id:'tst-odx',ad:'TST X',tutar:515.15,tarih:'2020-02-27',odendi:false},Y={id:'tst-ody',ad:'TST Y',tutar:515.15,tarih:'2020-02-28',odendi:false};OA.st().odeme.push(X,Y);var x=FT.ekle({tur:'diger',donem:'2020-02',tutar:'515,15',bag:{tip:'odeme',id:'tst-odx'}});var n=S.finans.kayit.length;var r=FT.bagla(x.fatura.id,'odeme','tst-ody',1);var fa=FT.bul(x.fatura.id);return !!r.hata&&fa.durum=='bekliyor'&&fa.bag.id=='tst-odx'&&!X.odendi&&!Y.odendi&&S.finans.kayit.length==n});
  t('Soruda Vazgeç: ödeme, fatura ve bütçe değişmez',function(){var g=fnKaydet({tur:'gider',kim:'cagla',tutar:616.16,kalem:'Diğer',tarih:'2020-03-03',not:'TST'});var od={id:'tst-od9',ad:'TST Z',tutar:616.16,tarih:'2020-03-28',odendi:false};OA.st().odeme.push(od);var x=FT.ekle({tur:'diger',donem:'2020-03',tutar:'616,16',bag:{tip:'odeme',id:'tst-od9'}});var n=S.finans.kayit.length;var r=FT.ode(x.fatura.id);/* soru çıkar; Vazgeç hiçbir şey çağırmaz */return r.soru&&FT.bul(x.fatura.id).durum=='bekliyor'&&!od.odendi&&S.finans.kayit.length==n});
  // ---- DURUM TABLOSU (0.9.137): her düğme × tek seferlik/tekrarlı × gider var/yok × ödemeye bağlı/bağsız → beklenen gider sayısı, ödeme, sonraki vade, fatura
  (function(){var SI=0,SATIR=0;
   function ex(a,tk,gv,bg){var son=tk?1:0;
    if(a=='ode'||a=='ftok'||a=='odok'){if(gv)return [0,bg?'açık':'-',0,'bekliyor'];return [1,bg?'ödendi':'-',bg?son:0,'odendi']}
    if(a=='bgg')return [0,bg?'ödendi':'-',bg?son:0,'odendi'];
    if(a=='bgo')return bg?[0,'açık',0,'bekliyor']:[1,'ödendi',son,'odendi'];
    if(a=='ayri')return [1,bg?'ödendi':'-',bg?son:0,'odendi'];
    if(a=='vaz')return [0,bg?'açık':'-',0,'bekliyor'];
    if(a=='tekrar')return [1,bg?'ödendi':'-',bg?son:0,'odendi']}
   var AD={ode:'Ödendi (fatura/form)',ftok:'Yaklaşan ✓ (ft:)',odok:'Ödeme satırı ✓',bgg:'Bağla › gidere',bgo:'Bağla › başka ödemeye',ayri:'Ayrı yaz',vaz:'Vazgeç',tekrar:'İkinci basış (geri al yok)'};
   var L=[];
   ['ode','ftok'].forEach(function(a){[[0,0,0],[0,1,0],[1,1,0],[0,1,1],[1,1,1]].concat([[0,0,1]]).forEach(function(c){/* c=[tk,bg,gv] */L.push([a,c[0],c[2],c[1]])})});
   [[0,0],[1,0],[0,1],[1,1]].forEach(function(c){L.push(['odok',c[0],c[1],1])});
   L.push(['bgg',0,1,0],['bgg',0,1,1],['bgg',1,1,1]);
   [0,1].forEach(function(tk){[0,1].forEach(function(gv){[0,1].forEach(function(bg){L.push(['bgo',tk,gv,bg])})})});
   L.push(['ayri',0,1,0],['ayri',0,1,1],['ayri',1,1,1],['vaz',0,1,0],['vaz',0,1,1],['tekrar',0,0,0],['tekrar',0,0,1],['tekrar',1,0,1]);
   L.forEach(function(r){var a=r[0],tk=r[1],gv=r[2],bg=r[3];SATIR++;
    t('Tablo '+SATIR+' · '+AD[a]+' · '+(tk?'tekrarlı':'tek seferlik')+' · gider '+(gv?'var':'yok')+' · '+(bg?'ödemeye bağlı':'bağsız'),function(){
     SI++;var tut=1000+SI+0.01,ts=String(tut).replace('.',','),g=gv?fnKaydet({tur:'gider',kim:'cagla',tutar:tut,kalem:'Diğer',tarih:'2021-05-03',not:'TST'}):null;
     var mk=function(id,grp){var o={id:id,ad:'TB'+SI,tutar:tut,tarih:'2021-05-28',odendi:false};if(grp){o.grup='ev';o.varlikId='tb-ev';o.tur='Aidat';o.tekrar='aylik'}OA.st().odeme.push(o);return o};
     var X=bg?mk('tb-x'+SI,a=='bgo'?0:tk):null,Y=a=='bgo'?mk('tb-y'+SI,tk):null;
     var fa=FT.ekle({tur:'diger',donem:'2021-05',tutar:ts,bag:bg?{tip:'odeme',id:X.id}:undefined}).fatura,fid=fa.id;
     var n0=S.finans.kayit.length;
     if(a=='ode')FT.ode(fid);else if(a=='ftok')OA.odendi('ft:'+fid);else if(a=='odok')OA.odendi(X.id);
     else if(a=='bgg')FT.bagOk(fid,'gider',g.id,1);else if(a=='bgo')FT.bagOk(fid,'odeme',Y.id,1);
     else if(a=='ayri'){FT.ode(fid);FT.ayriYaz(fid)}else if(a=='vaz'){FT.ode(fid)}else if(a=='tekrar'){FT.ode(fid);FT.ode(fid)}
     var e=ex(a,tk,gv,bg),P=a=='bgo'?Y:X,dG=S.finans.kayit.length-n0,f2=FT.bul(fid);
     var odm=P?(P.odendi?'ödendi':'açık'):'-',son=P?OA.st().odeme.filter(function(y){return !y.odendi&&y.tekrarId==P.id}).length:0;
     var ok=dG==e[0]&&odm==e[1]&&son==e[2]&&f2.durum==e[3]&&(a!='bgo'||!bg||!X.odendi);
     return ok},'beklenen '+JSON.stringify(ex(a,tk,gv,bg))+' (gider,ödeme,sonraki,fatura)')})})();
  t('Ödendi faturada Durum "Bekliyor" seçilirse durum ve ödeme tarihi değişmez, uyarı döner; form alanları kilitli',function(){var x=FT.ekle({tur:'diger',donem:'2021-09',tutar:'91,09',durum:'odendi',odemeTarih:'2021-09-05'});var fa=x.fatura;var r=FT.guncelle(fa.id,{durum:'bekliyor',odemeTarih:'2021-09-20',not:'yeni not'});FT.dlg(fa.id);var kilit=document.getElementById('ftDur')&&document.getElementById('ftDur').disabled&&document.getElementById('ftOdT').disabled;OA.dlgKapat();return x.ok&&r.ok&&r.uyari.some(function(u){return /geri alınmaz/.test(u)})&&FT.bul(fa.id).durum=='odendi'&&FT.bul(fa.id).odemeTarih=='2021-09-05'&&FT.bul(fa.id).not=='yeni not'&&kilit});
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
