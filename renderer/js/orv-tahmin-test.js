// Orvane 0.9.37 · Ay sonu tahmini smoke testleri (yalnız `electron . --smoke`, geçici veri klasörü). Test tutarları yalnız bellekte; durum geri alınır.
window.__tahminTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:n,ok:false,m:e.message})}}
 var y={fn:S.finans?JSON.stringify(S.finans):null,a:S.orvA?JSON.stringify(S.orvA):null,ui:JSON.stringify(GG.ui)},sn0=BKR.sinir,sinir=20000;
 try{
  delete S.finans;delete S.orvA;BKR.sinir=function(ay){return sinir?{ay:ay,net:sinir,sgk:0,sinir:sinir}:null};
  var K=fnS().kayit,snap=function(){var a=OA.st();return JSON.stringify(S.finans)+JSON.stringify([a.odeme,a.fuzulev,a.bak])};
  [['g1','gider',1000,'Market','2026-11-05'],['g2','gider',3000,'Kira','2026-11-02'],['g3','gider',500,'Market','2026-11-09'],['g4','gider',9000,'Market','2026-11-12'],['g5','gider',700,'Market','2026-10-20'],['s1','gider',8000,'Market','2026-11-04','sirket']].forEach(function(x){K.push({id:'th'+x[0],tur:x[1],kim:x[5]||'cagla',tutar:x[2],kalem:x[3],tarih:x[4],not:''})});
  OA.st().odeme.push({id:'thO1',ad:'Elektrik',tarih:'2026-11-20',tutar:400,odendi:false},{id:'thO2',ad:'Su',tarih:'2026-11-03',tutar:99,odendi:true});
  if(typeof FE!='undefined')FE.st().taksit.push({id:'thF1',no:7,tur:'Tasarruf',vade:'2026-11-15',tutar:2000,odendi:false},{id:'thF2',no:8,tur:'Tasarruf',vade:'2026-12-15',tutar:2000,odendi:false},{id:'thF3',no:6,tur:'Tasarruf',vade:'2026-11-01',tutar:null,odendi:false});
  var once=snap();
  var T=OA.ayTahmin(new Date(2026,10,10));
  t('Hesap: gider bugüne kadar (gelecek tarih, önceki ay, Şirket hariç)',T.gider==4500&&T.sabit==3000,JSON.stringify(T));
  t('Hesap: günlük hız Kira hariç / geçen gün; kalan gün',T.hiz==150&&T.kalanGun==20,T.hiz+' '+T.kalanGun);
  t('Hesap: bilinen ödemeler = ödenmemiş beklenen + bu ay vadeli tutarlı FuzulEv taksiti',T.bilinen==2400&&T.bilL.length==2,JSON.stringify(T.bilL));
  t('Hesap: tahmin = gelir − (gider + kalan gün × hız + bilinen)',T.gelir==20000&&T.tahmin==10100&&T.durum=='iyi',T.tahmin);
  t('Hesap: “bu hızla” ay sonuna yeter',T.yeter==87&&/ay sonuna yeter/.test(TH.ic(T)));
  var h=TH.ic(T);t('Kart: tahmin, bugüne kadar, günlük ortalama ve “Neden bu tahmin” görünür; uyarı yok',/10\.100/.test(h)&&/4\.500/.test(h)&&/150 ₺/.test(h)&&/Neden bu tahmin/.test(h)&&/Bordro Net Ödenen/.test(h)&&!/tah-uy/.test(h));
  sinir=5000;var T2=OA.ayTahmin(new Date(2026,10,10)),h2=TH.ic(T2);
  t('Eksiye düşen tahmin: kırmızı uyarı',T2.tahmin==-4900&&T2.durum=='kirmizi'&&T2.yeter==0&&/tah-kirmizi/.test(h2)&&/eksiye düşer/.test(h2),JSON.stringify(T2));
  sinir=10300;var T3=OA.ayTahmin(new Date(2026,10,10));t('Sınırda tahmin: sarı uyarı',T3.durum=='sari'&&/sınırda/.test(TH.ic(T3)),T3.tahmin+' '+T3.durum);
  sinir=20000;var T4=OA.ayTahmin(new Date(2026,10,3)),h4=TH.ic(T4);
  t('Ayın ilk 3 günü: “—” ve “Tahmin için veri az”, değer yok',T4.az&&T4.tahmin==null&&/—/.test(h4)&&/Tahmin için veri az/.test(h4)&&!/tah-iyi|tah-kirmizi|tah-sari/.test(h4));
  var T5=OA.ayTahmin(new Date(2026,8,20));t('Gider yoksa: veri az',T5.az&&T5.tahmin==null&&/gider girilince/.test(TH.ic(T5)));
  sinir=0;var T6=OA.ayTahmin(new Date(2026,10,10));t('Bordro ve gelir yoksa: uydurma gelir yok, veri az',T6.az&&T6.tahmin==null&&T6.gelir==0);
  K.push({id:'thG1',tur:'gelir',kim:'cagla',tutar:12000,kalem:'Maaş',tarih:'2026-11-05',not:''},{id:'thG2',tur:'gelir',kim:'cagla',tutar:3000,kalem:'Maaş avansı',tarih:'2026-11-06',not:''});
  var T7=OA.ayTahmin(new Date(2026,10,10));t('Bordro yoksa girilen gelir (sınır dışı avans hariç)',T7.gelir==12000&&T7.tahmin==2100,T7.gelir+' '+T7.tahmin);
  K.splice(K.length-2,2);sinir=20000;
  K.push({id:'thK1',tur:'gider',kim:'cagla',tutar:2000,kalem:'Ev',tarih:'2026-11-06',not:'KİRA ödemesi (test)'},{id:'thK2',tur:'gider',kim:'cagla',tutar:100,kalem:'Ev',tarih:'2026-11-06',not:'kiraz (test)'},{id:'thK3',tur:'gider',kim:'cagla',tutar:200,kalem:'Market',tarih:'2026-11-06',not:'kira (test)'});
  var Tk=OA.ayTahmin(new Date(2026,10,10)),vk=GG.veri('2026-11');
  t('Kira "Ev" kaleminde: toplam gidere girer, günlük hıza girmez (kelime sınırı)',Tk.gider==6800&&Tk.sabit==5000&&Tk.hiz==180&&vk.gunluk[6]==300&&GG.kiraMi({kalem:'Ev',not:'Ev kirası'})&&!GG.kiraMi({kalem:'Ev',not:'Kiralık depo'}),JSON.stringify([Tk.gider,Tk.sabit,Tk.hiz,vk.gunluk[6]]));
  K.splice(K.length-3,3);
  t('Yalnız gösterim: hesap ve kart veri değiştirmez',snap()==once);
  t('Anasayfa: tahmin kartı üst satırdan önce',function(){var a=OA.anasayfa();return /id="thAna"/.test(a)&&a.indexOf('thAna')<a.indexOf('oa-grid5')});
  GG.ui.ay=null;GG.ui.gor='sekmeli';GG.ui.sek='pano';t('Bütçe (tek sayfa): tek telefon özeti #thGG, ikinci kart #thAile yok (0.9.121)',function(){var h=OA.butce();return /id="thGG"/.test(h)&&!/id="thAile"/.test(h)});
  GG.ui.ay=null;GG.ui.gor='sekmeli';GG.ui.sek='pano';t('Aylık Bütçe Dashboard: tahmin kartı var',/id="thGG"/.test(GG.govde()));
  GG.ui.sek='detay';t('Aylık Bütçe Detaylar: tahmin kartı yok',!/id="thGG"/.test(GG.govde()));
  GG.ui.sek='pano';GG.ui.ay=GG.ayKay(GG.buAy(),-1);t('Aylık Bütçe geçmiş ay: tahmin kartı yok',!/id="thGG"/.test(GG.govde()));
  t('Yalnız gösterim: sayfa çizimi veri değiştirmez',snap()==once);
 }catch(e){t('Ay sonu tahmini testi',false,e.stack)}
 finally{BKR.sinir=sn0;if(y.fn)S.finans=JSON.parse(y.fn);else delete S.finans;if(y.a)S.orvA=JSON.parse(y.a);else delete S.orvA;GG.ui=JSON.parse(y.ui)}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__tahminTest()}catch(e){y=[{n:'Ay sonu tahmini: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
