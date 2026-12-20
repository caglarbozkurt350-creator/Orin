// Orvane 0.9.121 · Birleşik Bütçe, Araçlarım, Evim testleri (yalnız `electron . --smoke`, geçici veri; iz bırakmaz). "Hareketi azalt"a bağımlı değil.
window.__aracEvTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Araç/Ev: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Araç/Ev: '+n,ok:false,m:e.message})}}
 var y={oa:JSON.stringify(S.orvA||null),fn:JSON.stringify(S.finans||null),sg:JSON.stringify(S.sigortalar||null),ui:JSON.stringify(VR.ui),gg:JSON.stringify(GG.ui)};
 var sv=window.save,yen=ORV.yenile,toast0=window.toast;window.save=function(){};ORV.yenile=function(){};window.toast=function(){};
 function dlgDoldur(o){Object.keys(o).forEach(function(k){var e=document.getElementById(k);if(e)e.value=o[k]})}
 function bugun(n){return VR.ekleGun(OA.bugunKey(),n||0)}
 try{
  S.orvA={};S.sigortalar=[];S.finans={kayit:[]};
  t('Menü: Finans › Araçlarım ve Evim, Sigortalar’dan sonra; sayfalar kayıtlı',function(){var a=ORV.altKat('arac'),i=function(id){return ORV.katBul('finans').alt.map(function(x){return x.id}).indexOf(id)};return a&&a.id=='finans'&&ORV.altKat('ev').id=='finans'&&i('arac')==i('sigortalar')+1&&i('ev')==i('arac')+1&&typeof ORV.sayfalar.arac.ciz=='function'&&typeof ORV.sayfalar.ev.ciz=='function'});
  t('Boş durum: araç ve ev yokken “ekle” çağrısı; veri uydurulmaz',function(){var a=VR.sayfa('arac'),e=VR.sayfa('ev');return /Henüz araç yok/.test(a)&&/Henüz ev yok/.test(e)&&VR.st().arac.length==0&&VR.st().ev.length==0});
  VR.varlikDlg('arac');dlgDoldur({vrAd:'Deneme araç',vrAy:''});VR.varlikKaydet('arac','');VR.varlikDlg('ev');dlgDoldur({vrAd:'Deneme ev'});VR.varlikKaydet('ev','');
  var A=VR.st().arac[0],V=VR.st().ev[0];
  t('Araç ve ev eklenir; sayfa adını gösterir',A&&V&&/Deneme araç/.test(VR.sayfa('arac'))&&/Deneme ev/.test(VR.sayfa('ev')));
  var bek0=OA.odemeler().length,cep0=OA.odemeler().reduce(function(s,o){return s+(+o.tutar||0)},0);
  VR.giderDlg('arac',A.id);dlgDoldur({vrTur:'MTV',vrTut:'1250',vrTar:bugun(-3),vrTek:'yillik'});VR.giderKaydet('arac',A.id,0);
  VR.giderDlg('arac',A.id);dlgDoldur({vrTur:'Muayene',vrTut:'400',vrTar:bugun(10),vrTek:''});VR.giderKaydet('arac',A.id,0);
  VR.giderDlg('ev',V.id);dlgDoldur({vrTur:'Aidat',vrTut:'900',vrTar:bugun(5),vrTek:'aylik'});VR.giderKaydet('ev',V.id,0);
  var mtv=VR.odemeler().filter(function(o){return o.tur=='MTV'})[0];
  t('Beklenen gider mevcut kayda eklenir (S.orvA.odeme): grup, varlık, tür, tekrar; ikinci sistem yok',mtv&&mtv.grup=='arac'&&mtv.varlikId==A.id&&mtv.tekrar=='yillik'&&mtv.odendi===false&&Array.isArray(S.orvA.odeme)&&!S.orvA.aracGider&&!S.orvA.evGider);
  t('Cep harçlığındaki “beklenen” toplamına girer (OA.odemeler)',function(){return OA.odemeler().length>=bek0+2&&OA.odemeler().reduce(function(s,o){return s+(+o.tutar||0)},0)>=cep0+1650});
  t('Yaklaşan: geciken 1 (MTV), toplam 3; varlığa göre süzülür',function(){var L=VR.yaklasan(30);return L.filter(function(x){return x.fark<0}).length==1&&L.length==3&&VR.yaklasan(30,'arac',A.id).length==2&&VR.yaklasan(30,'ev',V.id).length==1&&VR.say('arac').gec==1});
  t('Araç sayfası: yaklaşan listesi, geciken rozeti, ödendi düğmesi',function(){VR.ui.arac.gr='yak';var h=VR.sayfa('arac');return /MTV · Deneme araç/.test(h)&&/gün gecikti/.test(h)&&/OA\.odendi\(/.test(h)&&/Muayene/.test(h)});
  t('Anasayfa kartı “Yaklaşan masraflar”: geciken sayısı, araç ve ev satırları; ızgaradan önce',function(){var h=OA.anasayfa();return /id="vrAnaKart"/.test(h)&&/Yaklaşan masraflar/.test(h)&&/1 geciken/.test(h)&&/Aidat · Deneme ev/.test(h)&&h.indexOf('vrAnaKart')<h.indexOf('Gram Altın')});
  t('Bütçe Özet sayfasında da Yaklaşan masraflar kartı',function(){GG.ui.gor='sekmeli';GG.ui.sek='pano';GG.ui.ay=null;return /vrAnaKart/.test(OA.butce())});
  var kayit0=fnS().kayit.length;OA.odendi(mtv.id);
  var kr=fnS().kayit.filter(function(k){return k.odemeId==mtv.id})[0],yeni=VR.odemeler().filter(function(o){return !o.odendi&&o.tekrarId==mtv.tekrarId})[0];
  t('Ödendi: Bütçe’ye gider yazılır (mevcut OA.odendi), kayıt araç/odeme bağını taşır',mtv.odendi===true&&fnS().kayit.length==kayit0+1&&kr&&kr.varlikId==A.id&&kr.grup=='arac'&&+kr.tutar==1250&&mtv.odenTarih==OA.bugunKey());
  t('Tekrarlı gider ödenince sonraki vade (1 yıl sonra) otomatik beklenen gider olur; tek tane',function(){var tek=VR.odemeler().filter(function(o){return o.tekrarId==mtv.tekrarId&&!o.odendi}).length;return yeni&&yeni.tarih==VR.ekleAy(mtv.tarih,12)&&yeni.tutar==1250&&tek==1});
  t('Geçmiş sekmesi: ödenmiş gider ve yıl toplamı',function(){VR.ui.arac.gr='gec';var h=VR.sayfa('arac');return /MTV · Deneme araç/.test(h)&&/Bu yıl toplam/.test(h)&&/Ödendi/.test(h)});
  var k1=fnS().kayit.length;VR.giderDlg('arac',A.id);dlgDoldur({vrTur:'Ceza',vrTut:'300',vrTar:bugun(0),vrTek:'yillik'});VR.giderKaydet('arac',A.id,1);
  var ceza=VR.odemeler().filter(function(o){return o.tur=='Ceza'})[0],ck=fnS().kayit.filter(function(k){return k.odemeId&&ceza&&k.odemeId==ceza.id})[0];
  t('“Ödendi olarak yaz”: doğrudan Bütçe gideri (Ulaşım), araca bağlı geçmiş kaydı; tekrar yok sayılır',ceza&&ceza.odendi===true&&ceza.tekrar===''&&ck&&ck.kalem=='Ulaşım'&&fnS().kayit.length==k1+1&&ck.varlikId==A.id);
  t('Eş telefon özeti: araç/ev giderleri eklenmez (karar bekliyor); gruplu olmayan beklenen ödeme eskisi gibi',function(){OA.st().odeme.push({id:'eski1',ad:'Deneme kira',tutar:5,tarih:bugun(2),odendi:false});var oz=OAI.ortak().odeme||[],ad=oz.map(function(o){return o.ad});return ad.indexOf('Deneme kira')>=0&&!ad.some(function(x){return /Aidat|Muayene|MTV/.test(x)})});
  var od0=VR.odemeler().length;
  S.sigortalar=[{id:'tstp1',tur:'Kasko',urun:'Deneme kasko',sirket:'Şirket',bit:bugun(12),prim:'1000',sik:'Yıllık',arsiv:false},{id:'tstp2',tur:'Konut-DASK',urun:'Deneme DASK',bit:bugun(-2),arsiv:false},{id:'tstp3',tur:'Hayat',urun:'Arşivli',bit:bugun(3),arsiv:true}];
  VR.polBagla('arac',A.id);dlgDoldur({vrPol:'tstp1'});VR.polKaydet('arac',A.id);VR.polBagla('ev',V.id);dlgDoldur({vrPol:'tstp2'});VR.polKaydet('ev',V.id);
  t('Poliçe bağı: veri Sigortalar’da kalır, burada yalnız bağ (pol); araç/ev altında görünür',function(){VR.ui.arac.gr='pol';var h=VR.sayfa('arac');return VR.st().pol.tstp1.id==A.id&&VR.st().pol.tstp2.g=='ev'&&/Deneme kasko/.test(h)&&S.sigortalar.length==3&&!('bagId' in S.sigortalar[0])});
  t('Sigorta primi beklenen gidere DÜŞMEZ; poliçe bitişi hatırlatma olarak yaklaşan listede (arşivli hariç)',function(){var L=VR.yaklasan(30),ad=L.map(function(x){return x.ad});return VR.odemeler().length==od0&&ad.some(function(x){return /Deneme kasko bitişi/.test(x)})&&L.filter(function(x){return x.tip=='sigorta'&&x.fark<0}).length==1&&!ad.some(function(x){return /Arşivli/.test(x)})});
  t('Bağsız poliçe de yaklaşanda görünür; bağı kaldırınca poliçe silinmez',function(){S.sigortalar.push({id:'tstp4',tur:'Sağlık',urun:'Deneme sağlık',bit:bugun(8),arsiv:false});var ok=VR.yaklasan(30).some(function(x){return x.tip=='sigorta'&&/Deneme sağlık/.test(x.ad)});VR.polCoz('tstp1');return ok&&!VR.st().pol.tstp1&&S.sigortalar.length==4});
  var ft=FE.st().taksit.length;FE.st().taksit.push({id:'tstf1',no:7,tur:'Tasarruf',vade:bugun(6),tutar:777,odendi:false});var od1=VR.odemeler().length;
  t('FuzulEv taksidi Evim/Yaklaşan’da salt okunur görünür; beklenen gidere kopyalanmaz (çift sayım yok)',function(){var L=VR.yaklasan(30,'ev'),h=(VR.ui.ev.gr='yak',VR.sayfa('ev'));return L.some(function(x){return x.tip=='fuzulev'})&&VR.odemeler().length==od1&&/FuzulEv taksitleri/.test(h)});
  FE.st().taksit.length=ft;
  t('Mevcut kayıtlar değişmedi: gruplu olmayan beklenen ödeme ve alanları aynen',function(){var e=VR.odemeler().filter(function(o){return o.id=='eski1'})[0];return e&&e.ad=='Deneme kira'&&e.tutar==5&&!e.grup&&!e.varlikId});
  GG.ui.gor='sekmeli';GG.ui.ay=null;
  t('Bütçe Özet: bakiye şeridi (Çağlar, Kübra, Hızlı işlemler); eski +Gider/+Gelir kutusu (OA.fnEkle) yok; tek telefon özeti',function(){GG.ui.sek='pano';var h=OA.butce();return /id="oaBakSerit"/.test(h)&&/Çağlar güncel bakiye/.test(h)&&/Kübra güncel bakiye/.test(h)&&/Hızlı işlemler/.test(h)&&!/OA\.fnEkle/.test(h)&&!/id="thAile"/.test(h)&&(h.match(/Aile Bütçesi · güncel bakiye/g)||[]).length==1});
  t('Bütçe Özet: Kurallar kartı katlanır “Nasıl hesaplanır?” bölümünde, metin duruyor',function(){GG.ui.sek='pano';var h=OA.butce();return /<details class="oa-kural"[^>]*><summary>Nasıl hesaplanır\?/.test(h)&&/Aranızdaki para gönderimi transferdir/.test(h)});
  t('Bütçe Kayıtlar: Son hareketler kaldırılmadı',function(){GG.ui.sek='detay';return /Son hareketler/.test(OA.butce())});
  t('Bütçe Analiz: Aylık gelir·gider tablosu (elle düzeltme) kaldırılmadı',function(){GG.ui.sek='analiz';var h=OA.butce();return /Aylık gelir · gider/.test(h)&&/oa-aytab/.test(h)});
  t('Eski aylikbutce id’si Bütçe’ye yönlenir ve sayfa açılır; gelir sınırı (BKR) yerinde',function(){GG.ui.sek='pano';ORV.git0('aylikbutce');return ORV.aktif()=='butce'&&!!document.getElementById('ggKok')&&typeof BKR!='undefined'&&typeof BKR.sinir=='function'});
  t('Aile bakiyesi yokken Çağlar+Kübra toplamı kartta görünür (eski Aile kartı davranışı korundu)',function(){OA.st().bak={cagla:{t:1000,ts:1,bts:1},kubra:{t:500,ts:1,bts:1}};GG.ui.sek='pano';var h=OA.butce();return /Çağlar \+ Kübra toplamı/.test(h)&&/data-v="1500"/.test(h)});
 }catch(e){t('test',false,e.stack)}
 finally{window.save=sv;ORV.yenile=yen;window.toast=toast0;VR.ui=JSON.parse(y.ui);GG.ui=JSON.parse(y.gg);S.orvA=JSON.parse(y.oa)||{};if(y.fn!='null')S.finans=JSON.parse(y.fn);else delete S.finans;if(y.sg!='null')S.sigortalar=JSON.parse(y.sg);else delete S.sigortalar;try{ORV.git0('anasayfa')}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__aracEvTest()}catch(e){y=[{n:'Araç/Ev: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
