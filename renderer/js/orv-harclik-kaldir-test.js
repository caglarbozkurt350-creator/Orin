// Orvane 0.9.126 · Harçlık görünümü ve Beklenen Gider grafiği kalktı; Yaklaşan masraflar tüm ödemeleri toplar; bütçe toplamları ve kayıtlı veri değişmez.
// Yalnız `--smoke`, geçici veri, iz bırakmaz. "Hareketi azalt"a bağımlı değil.
(function(){var a0=window.__asyncTest;window.__asyncTest=function(){return (a0?a0():Promise.resolve([])).then(function(x){var R=[];
 function t(n,c,m){var ok;try{ok=typeof c=='function'?c():c}catch(e){ok=false;m=e.message}R.push({n:'Harçlık kaldır/Yaklaşan: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}
 var y={oa:JSON.stringify(S.orvA||null),fn:JSON.stringify(S.finans||null),sg:JSON.stringify(S.sigortalar||null),gg:JSON.stringify(GG.ui)};
 var sv=window.save,yen=ORV.yenile,ts=window.toast;window.save=function(){};ORV.yenile=function(){};window.toast=function(){};
 function g(n){return VR.ekleGun(OA.bugunKey(),n||0)}
 try{
  var bu=OA.bugunKey(),ay=bu.slice(0,7);
  S.orvA={};S.sigortalar=[];S.finans={kayit:[]};var a=OA.st();
  a.bak={aile:{t:5000,ts:1},cagla:{t:200,ts:1},kubra:{t:100,ts:1}};a.cep.mod='bakiye';
  var K=S.finans.kayit;K.push({id:'h1',tur:'gelir',kim:'cagla',tutar:'10000',kalem:'Maaş',tarih:bu,ts:1},{id:'h2',tur:'gider',kim:'cagla',tutar:'1500',kalem:'Market',tarih:bu,ts:2},{id:'h3',tur:'gider',kim:'cagla',tutar:'300',kalem:'Cep harçlığı · Çağlar',tarih:bu,ts:3,hk:'c'});
  var b0=JSON.stringify(a.bak),c0=JSON.stringify(a.cep),k0=JSON.stringify(K);
  // ---- bütçe toplamları ve veri
  var F=OA.fin(),v=GG.veri(ay);
  t('Bütçe toplamları (fixture): gelir 10.000, gider 1.800, kalıcı veri değişmeden',F.bu.gelir==10000&&F.bu.gider==1800&&v.gl==10000&&v.gd==1800);
  var h1=OA.anasayfa(),h2=(GG.ui.gor='sekmeli',GG.ui.sek='pano',GG.ui.ay=null,OA.butce()),h3=OA.butce&&(GG.ui.sek='detay',OA.butce());GG.ui.sek='analiz';var h4=OA.butce();
  var F2=OA.fin(),v2=GG.veri(ay);
  t('Sayfalar çizildikten sonra toplamlar aynı; cep bakiyesi, ayarı ve kayıtlar aynen duruyor',F2.bu.gelir==10000&&F2.bu.gider==1800&&v2.gl==10000&&v2.gd==1800&&JSON.stringify(a.bak)==b0&&JSON.stringify(a.cep)==c0&&JSON.stringify(K)==k0);
  t('Eski “Cep harçlığı ·” gideri Detaylar hareket listesinde görünmeye devam eder',/Cep harçlığı · Çağlar/.test(h3));
  t('Anasayfa: Beklenen Gider göstergesi ve Cep Harçlığı kartları yok',!/Beklenen Gider|Cep Harçlığı|oa-gauge|oa-ring|oa-tank|oa-stepr/.test(h1));
  t('Bütçe Özet: Cep harçlığı kullanımı kartı ve silindir yok; Aile/Çağlar/Kübra bakiye şeridi var; hızlı işlemlerde “Cep harçlığı” düğmesi yok',!/Cep harçlığı kullanımı|gg-sil/.test(h2)&&/oaBakSerit/.test(h2)&&/Çağlar güncel bakiye/.test(h2)&&!/>Cep harçlığı</.test(h2));
  t('OA.cep hesabı ve Kübra/Çağlar kasa mantığı duruyor',function(){var C=OA.cep(OA.fin());return C&&C.c&&C.e&&typeof C.bek=='number'&&typeof OA.aileden=='function'&&typeof OA.bakDlg=='function'});
  // ---- Yaklaşan masraflar: tüm ödemeler
  var od=a.odeme;
  od.push({id:'q1',ad:'Kira',tutar:15000,tarih:g(-4),odendi:false},{id:'q2',ad:'Elektrik faturası',tutar:640,tarih:g(6),odendi:false},{id:'q3',ad:'Abonelik tarihsiz',tutar:120,odendi:false,tarih:''},{id:'q4',ad:'Tutarsız fatura',tutar:0,tarih:g(9),odendi:false},{id:'q5',ad:'Uzak vade',tutar:50,tarih:g(90),odendi:false},{id:'q6',ad:'Ödenmiş',tutar:77,tarih:g(1),odendi:true});
  a.fuzulev={soz:{},taksit:[{id:'f1',no:3,tur:'Tasarruf',vade:g(7),tutar:2500,odendi:false},{id:'f2',no:4,tur:'Tasarruf',vade:g(12),tutar:null,odendi:false}]};
  S.sigortalar=[{id:'p1',tur:'Kasko',urun:'Deneme kasko',bit:g(3),arsiv:false}];
  var L=VR.yaklasan(30),ad=function(n){return L.filter(function(x){return x.ad==n})[0]};
  t('Grupsuz Beklenen Gider ödemeleri (kira, fatura) yaklaşanda; ödenmiş ve 30 günden uzak olan yok',ad('Kira')&&ad('Elektrik faturası')&&!ad('Ödenmiş')&&!ad('Uzak vade')&&ad('Kira').grup==='');
  t('Tarihi olmayan ödeme uydurma tarih almaz: sonda, tarih boş',function(){var q=ad('Abonelik tarihsiz');return q&&q.tarih===''&&q.fark==null&&L[L.length-1].tarih===''});
  t('Tutarı olmayan ödeme tutarsız gelir (0 uydurulmaz) ve kartta “tutar girilmemiş” yazar',function(){var q=ad('Tutarsız fatura'),h=VR.yaklasanKart();return q&&q.tutar===null&&/tutar girilmemiş/.test(h)});
  t('FuzulEv taksitleri salt okunur görünür, beklenen gidere kopyalanmaz; tutarsız taksit “tutar girilmemiş”',function(){return L.filter(function(x){return x.tip=='fuzulev'}).length==2&&!a.odeme.some(function(o){return /FuzulEv/.test(o.ad)})&&L.filter(function(x){return x.tip=='fuzulev'&&x.tutar===null}).length==1});
  t('Aynı ödeme iki kaynaktan: elle girilmiş “FuzulEv taksit 3” (aynı gün ve tutar) varsa taksit ikinci kez gösterilmez',function(){a.odeme.push({id:'q7',ad:'FuzulEv taksit 3',tutar:2500,tarih:g(7),odendi:false});var n=VR.yaklasan(30).filter(function(x){return x.tarih==g(7)}).length;a.odeme.pop();return n==1});
  t('Sigorta yalnız hatırlatma: listede var, toplama girmez',function(){var p=L.filter(function(x){return x.tip=='sigorta'})[0],h=VR.yaklasanKart();return p&&p.tutar===null&&/id="vrToplam"/.test(h)&&h.indexOf(OA.tl(15000+640+120+2500))>=0});
  t('Sıra: geciken üstte (kira), sonra tarih sırası; geciken sayısı rozeti',function(){var h=VR.yaklasanKart();return h.indexOf('Kira')<h.indexOf('Elektrik faturası')&&/1 geciken/.test(h)});
  t('Kart sayfayı taşırmaz: liste kaydırılabilir kapta (max-height)',/class="vr-liste/.test(VR.yaklasanKart())&&(function(){var k=document.createElement('div');k.className='vr-liste uzun';document.getElementById('ct').appendChild(k);var c=getComputedStyle(k),ok=c.maxHeight!='none'&&c.overflowY=='auto';k.remove();return ok})());
  t('Ekle ve Ödendi işlemleri kartta: OA.odemeEkle düğmesi ve satırlarda tik',function(){var h=VR.yaklasanKart();return /OA\.odemeEkle\(\)/.test(h)&&/OA\.odendi\('q1'\)/.test(h)});
  t('Aynı kart anasayfada ve Bütçe Özet’te aynı kaynaktan (aynı içerik)',function(){var k=VR.yaklasanKart();return OA.anasayfa().indexOf(k)>=0&&(GG.ui.sek='pano',OA.butce()).indexOf(k)>=0});
  t('Kira ödendi: gider bir kez yazılır, ödeme kapanır; verisi kaybolmaz',function(){var n0=K.length;OA.odendi('q1');var o=a.odeme.filter(function(q){return q.id=='q1'})[0];return o.odendi===true&&K.length==n0+1&&K[K.length-1].kalem=='Kira'&&!VR.yaklasan(30).some(function(x){return x.id=='q1'})});
  t('Eş özeti: grupsuz ödeme özetteki gibi (değişmedi); yeni kural dışı alan eklenmedi',function(){var o=(OAI.ortak().odeme||[]).filter(function(q){return q.ad=='Elektrik faturası'})[0];return o&&o.tutar==640&&!o.grup})
 }catch(e){t('test',false,e.stack)}
 finally{window.save=sv;ORV.yenile=yen;window.toast=ts;S.orvA=JSON.parse(y.oa)||{};if(y.fn!='null')S.finans=JSON.parse(y.fn);else delete S.finans;if(y.sg!='null')S.sigortalar=JSON.parse(y.sg);else delete S.sigortalar;GG.ui=JSON.parse(y.gg)}
 return x.concat(R)})}})();
