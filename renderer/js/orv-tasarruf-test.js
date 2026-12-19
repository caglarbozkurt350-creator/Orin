// Orvane 0.9.117 · Tasarruf testleri (yalnız `electron . --smoke`). Kayıtlar yalnız bellekte; S.finans/S.tasarruf/S.sigortalar sonunda eski haline döner; save çağrılmaz.
window.__tasarrufTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Tasarruf: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Tasarruf: '+n,ok:false,m:e.message})}}
 var y={fn:S.finans?JSON.stringify(S.finans):null,ts:S.tasarruf?JSON.stringify(S.tasarruf):null,sg:S.sigortalar?JSON.stringify(S.sigortalar):null,ui:JSON.stringify(TSR.ui),oa:S.orvA?JSON.stringify(S.orvA):null},toast0=window.toast,yen=ORV.yenile,sv=window.save,cb=window.confirmBox;
 try{
  window.toast=function(){};ORV.yenile=function(){};window.save=function(){};window.confirmBox=function(m,fn){fn()};
  delete S.finans;delete S.tasarruf;S.sigortalar=[];fnS();
  var ay=fnBuAy(),M=function(d){var x=new Date(+ay.slice(0,4),+ay.slice(5,7)-1+d,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
  var add=function(m,kalem,tutar,not,gun,tur){fnS().kayit.push({id:'tt'+fnS().kayit.length,tur:tur||'gider',kim:'cagla',tutar:tutar,kalem:kalem,tarih:m+'-'+String(gun||10).padStart(2,'0'),not:not||'',ts:1})};
  var el=function(id){return document.getElementById(id)};

  t('Menü: Finans altında Tasarruf, sayfa kayıtlı',function(){var L=ORV.katBul('finans').alt.map(function(a){return a.id});return L.indexOf('tasarruf')>0&&!!ORV.sayfalar.tasarruf&&!ORV.altBul('tasarruf').ust});
  var h0=TSR.sayfa();
  t('Veri yokken boş durum: hedef, öneri, bölümler yönlendirir; sayı/örnek yok',function(){return /Henüz hedef yok/.test(h0)&&/Tekrarlayan ödeme bulunamadı/.test(h0)&&/Bu aralıkta gider kaydı yok/.test(h0)&&/Karşılaştırılacak fatura/.test(h0)&&!/‹/.test(h0)&&/Eşik belirle/.test(h0)});
  t('Eşik yokken hiçbir kural çalışmaz (varsayılan yok)',function(){var Z=TSR.oneriler(TSR.gider(),ay);return Z.kartlar.length==0&&Z.kapali.length==5});

  // Tekrarlayan ödeme
  for(var i=0;i<5;i++)add(M(-i-1),'Abonelik',99.9,'Müzik X',5);
  for(i=0;i<4;i++)add(M(-i-1),'Fatura',[700,1000,1400,950][i],'Elektrik Enerjisa',12);
  for(i=0;i<4;i++)add(M(-i-1),'Diğer',250,'',[3,4,2,3][i]);
  add(M(-1),'Market',500,'',3);add(M(-2),'Market',500,'',3);add(M(-3),'Market',500,'',3);
  var K0=JSON.stringify(fnS().kayit),K=TSR.gider(),T=TSR.tekrar(K,ay);
  t('Aynı kalem+not, ≥3 ay, ±%15: tekrarlayan bulunur; tutar oynak fatura bulunmaz',function(){return T.some(function(x){return /Müzik/.test(x.ad)&&x.aylar==5&&Math.abs(x.ort-99.9)<.01})&&!T.some(function(x){return /Enerjisa/.test(x.ad)})},function(){return JSON.stringify(T.map(function(x){return x.ad}))});
  t('Not yoksa kalem+tutar ±%5+gün ±3 bulur; Market hariç',function(){return T.some(function(x){return x.kalem=='Diğer'&&x.aylar==4})&&!T.some(function(x){return x.kalem=='Market'})});
  t('3 aydan az ya da büyük boşluklu kayıt tekrar sayılmaz',function(){var L=[{tarih:M(-1)+'-05',tutar:50},{tarih:M(-2)+'-05',tutar:50}],G=[{tarih:M(-1)+'-05',tutar:50},{tarih:M(-5)+'-05',tutar:50},{tarih:M(-9)+'-05',tutar:50}];return TSR._tek(L,.15,null)===null&&TSR._tek(G,.15,null)===null});

  // Tür ayrımı + referans karşılaştırma
  t('Tür anahtar kelimeyle: Enerjisa→elektrik, Market kalemi→market, türsüz Fatura ayrı',function(){return TSR.tur({kalem:'Fatura',not:'Enerjisa Mart'})=='elektrik'&&TSR.tur({kalem:'Market',not:''})=='market'&&TSR.tur({kalem:'Fatura',not:'ev'})=='fatura'&&TSR.tur({kalem:'Fatura',not:'Turkcell hat'})=='cep'&&TSR.tur({kalem:'Fatura',not:'Türknet internet'})=='internet'&&TSR.tur({kalem:'Kira',not:''})===null});
  var TO=TSR.turOrt(K,ay);
  t('Elektrik ortalaması kayıtlı ayların aylık toplam ortalaması (4 ay)',function(){return TO.elektrik&&TO.elektrik.aySay==4&&Math.abs(TO.elektrik.ort-1012.5)<.01},function(){return JSON.stringify(TO.elektrik)});
  var Re=TSR.refBul('elektrik'),Rc=TSR.refBul('cep');
  t('Karşılaştırma: aşıyor / sınırda / altında; doğalgaz karşılaştırılmaz; cep hat başına',function(){var a=TSR.karsi(Re,{ort:1500}),b=TSR.karsi(Re,{ort:1200}),c=TSR.karsi(Re,{ort:800}),d=TSR.karsi(TSR.refBul('dogalgaz'),{ort:500}),e=TSR.karsi(Rc,{ort:860},2);return a.durum=='asiyor'&&b.durum=='sinirda'&&c.durum=='altinda'&&d===null&&e.hat==2&&Math.abs(e.v-430)<.01&&e.durum=='asiyor'});
  t('Referans tablosu kaynaklı ve tarihli',function(){return TSR.REF.every(function(r){return r.kaynak&&r.tarih&&r.dayanak})&&!!TSR.REF_TARIH});

  // Kurallar
  var st=TSR.st();
  st.esik={artis:20,fatura:5};
  add(M(-2),'Eğlence',100,'',4);add(M(-3),'Eğlence',100,'',4);add(M(-4),'Eğlence',100,'',4);add(M(-1),'Eğlence',300,'',4);
  K=TSR.gider();var Z=TSR.oneriler(K,ay,st);
  t('Kategori artışı: son tam ay ↔ önceki 3 ay ortalaması, eşik aşılınca kart',function(){return Z.kartlar.some(function(c){return c.kural=='artis'&&/Eğlence/.test(c.baslik)&&/\+%200/.test(c.metin)})},function(){return JSON.stringify(Z.kartlar.map(function(c){return c.metin}))});
  t('Fatura artışı: düşüşte kart yok; son ay artınca (tür elektrik) kart çıkar',function(){var once=Z.kartlar.some(function(c){return c.kural=='fatura'});add(M(-1),'Fatura',600,'Enerjisa ek',20);var son=TSR.oneriler(TSR.gider(),ay,st).kartlar.some(function(c){return c.kural=='fatura'&&/Elektrik/.test(c.baslik)&&/\+%30/.test(c.metin)});return !once&&son});
  t('Eşiği girilmeyen kurallar kapalı kalır',function(){return Z.kapali.indexOf('kucuk')>=0&&Z.kapali.indexOf('sigorta')>=0&&Z.kapali.indexOf('taksit')>=0&&Z.kapali.indexOf('artis')<0});
  st.esik.kucukSayi=2;st.esik.kucukTutar=300;
  t('Sık küçük harcama: tutarı ≤ eşik kayıt sayısı eşiği aşınca',function(){return TSR.oneriler(K,ay,st).kartlar.some(function(c){return c.kural=='kucuk'})});
  var ab=TSR.oneriler(K,ay,st).kartlar.filter(function(c){return c.kural=='abonelik'})[0];
  t('Abonelik önerisi: “hâlâ kullanıyorum” işaretlenince kalkar',function(){var id=TSR.tekrar(K,ay).filter(function(x){return /Müzik/.test(x.ad)})[0].id;if(!ab)return false;TSR.kullan(id,true);var s=TSR.oneriler(K,ay,st).kartlar.some(function(c){return c.kural=='abonelik'});TSR.kullan(id,false);return !s});
  // Sigorta
  var gun=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
  S.sigortalar=[{id:'sg1',tur:'Kasko',urun:'Kasko',sirket:'Deneme',bit:gun(10),prim:'',arsiv:false},{id:'sg2',urun:'Eski',bit:gun(200),arsiv:false},{id:'sg3',urun:'Arşiv',bit:gun(5),arsiv:true}];
  st.esik.sigortaGun=30;
  t('Sigorta yenileme: eşik içindeki aktif poliçe; prim yoksa tutar uydurulmaz; arşiv/uzak sayılmaz',function(){var c=TSR.oneriler(K,ay,st).kartlar.filter(function(x){return x.kural=='sigorta'});return c.length==1&&/prim girilmemiş/.test(c[0].metin)&&!/₺/.test(c[0].metin)});
  // Taksit
  var oa0=y.oa;OA.st();var fe=FE.st(),tk0=fe.taksit.slice();fe.taksit.push({id:'tkT',no:1,tur:'Tasarruf',vade:ay+'-15',tutar:1000,odendi:false});add(ay,'Maaş',2000,'',1,'gelir');st.esik.taksit=40;
  t('Taksit yükü: bu ayın taksitleri ↔ aylık gelir, eşik aşılınca',function(){return TSR.oneriler(K,ay,st).kartlar.some(function(c){return c.kural=='taksit'&&/%50/.test(c.metin)})},function(){return JSON.stringify(TSR.oneriler(K,ay,st).kartlar.map(function(c){return c.metin}))});
  fe.taksit=tk0;

  // İşaretler, notlar, öneri, hedef: yalnız S.tasarruf
  var c1=TSR.oneriler(K,ay,st).kartlar[0];
  TSR.isaretle(c1.id,'denendi');TSR.notYaz(c1.id,'deneme notu');
  t('Öneri işareti ve notu S.tasarruf’a yazılır; aynı işarete tekrar basınca kalkar',function(){var m=TSR.isaret(c1.id);var a=m.d=='denendi'&&m.not=='deneme notu';TSR.isaretle(c1.id,'denendi');return a&&TSR.isaret(c1.id).d==''});
  TSR.isaretle(c1.id,'yoksay');
  t('Yoksayılan kart listeden çıkar, “Yoksayılanlar” ile geri görünür',function(){var h=TSR.sayfa();TSR.ui.yoksay=true;var h2=TSR.sayfa();TSR.ui.yoksay=false;return /Yoksayılanlar \(1\)/.test(h)&&/d-yoksay/.test(h2)});
  TSR.isaretle(c1.id,'yoksay');
  t('Kendi önerin eklenir ve silinir',function(){TSR.oneriDlg();el('tsrOB').value='Kendi fikrim';el('tsrON').value='not';TSR.oneriKaydet();var n=TSR.st().oneri.length==1&&/Kendi fikrim/.test(TSR.sayfa());TSR.oneriSil(TSR.st().oneri[0].id);return n&&TSR.st().oneri.length==0});
  t('Hedef: boş kaydedilmez, sayı kaydedilir, boş yazılırsa kalkar',function(){var a=TSR.hedefKaydet('0').hata,b=TSR.hedefKaydet('1.500,5').ok&&TSR.st().hedef==1500.5,c=TSR.hedefKaydet('').ok&&TSR.st().hedef===null;return a&&b&&c});
  TSR.hedefKaydet('1000');
  t('Hedef halkası: bu ay gelir − gider ile oran',function(){var h=TSR.sayfa();return /tsr-halka/.test(h)&&/hedefe ulaşıldı|hedefe/.test(h)});
  t('Notlarım: eklenir, silinir',function(){TSR.notEkle();var i=document.createElement('input');i.id='tsrNot';i.value='ilk not';document.body.appendChild(i);TSR.notEkle();i.remove();var ok=TSR.st().not.length==1&&/ilk not/.test(TSR.sayfa());TSR.notSil(TSR.st().not[0].id);return ok&&TSR.st().not.length==0});
  t('Eşikler penceresi açılır; boş alan kuralı kapatır, geçersiz değer reddedilir',function(){TSR.esikDlg();var ok=!!el('tsrE_artis')&&el('tsrE_artis').value=='20';el('tsrE_artis').value='';el('tsrE_taksit').value='abc';TSR.esikKaydet();var red=TSR.st().esik.taksit===40;el('tsrE_taksit').value='';TSR.esikKaydet();return ok&&red&&!TSR.st().esik.artis});
  st=TSR.st();st.esik={artis:20};
  t('Eğilim: aralığa göre kalem ortalamaları büyükten küçüğe',function(){var E=TSR.egilim(TSR.gider(),ay,6);return E.length>1&&E[0].t>=E[1].t});
  t('Ortalamayı aşanlar bölümü: güven notu, kaynak tarihi, kaynaklar görünür',function(){var h=TSR.sayfa();return /güven düşük/.test(h)&&/Referans tablosu tarihi/.test(h)&&/Kaynaklar ve varsayımlar/.test(h)&&/Elektrik/.test(h)});
  t('Aile Bütçesi kayıtları hiçbir adımda değişmedi (yalnız eklediğim test kayıtları)',function(){return JSON.stringify(fnS().kayit.slice(0,JSON.parse(K0).length))==K0});
  t('Tüm sayfa çizimi hatasız; gerçek dışı yer tutucu (‹…›) yok',function(){var h=TSR.sayfa();return h.length>1000&&!/‹|›/.test(h)});
 }catch(e){t('test',false,e.stack)}
 finally{window.toast=toast0;ORV.yenile=yen;window.save=sv;window.confirmBox=cb;TSR.ui=JSON.parse(y.ui);if(y.fn)S.finans=JSON.parse(y.fn);else delete S.finans;if(y.ts)S.tasarruf=JSON.parse(y.ts);else delete S.tasarruf;if(y.sg)S.sigortalar=JSON.parse(y.sg);else delete S.sigortalar;if(y.oa)S.orvA=JSON.parse(y.oa);else delete S.orvA;var o=document.getElementById('ov');if(o){o.style.display='none';o.innerHTML=''}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__tasarrufTest()}catch(e){y=[{n:'Tasarruf: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
