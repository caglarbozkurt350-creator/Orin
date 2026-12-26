// Orvane 0.9.135 · Telefondan gelen olayların bilgisayarda işlenmesi. Yalnız `--smoke`: geçici veri, sahte sunucu, sonunda her şey geri konur.
(function(){var a0=window.__asyncTest;window.__asyncTest=function(){return (a0?a0():Promise.resolve([])).then(async function(R){
 function t(n,c,m){var ok;try{ok=typeof c=='function'?c():c}catch(e){ok=false;m=e.message}R.push({n:'Telefondan yazma: '+n,ok:!!ok,m:ok?'':(typeof m=='function'&&(m=m()),typeof m=='string'?m:JSON.stringify(m)||'beklenmeyen sonuç')})}
 var kop=function(x){return JSON.parse(JSON.stringify(x))},y0=TEL.anlik(),tel0=S.tel,sn0=window.saveNow,ts0=window.toast,sv0=window.save,rd0=window.render,api0=TEL.api,ed0=EDIT,no=0;
 window.toast=function(){};window.save=function(){};window.render=function(){};
 var ol=function(p,ts){return{id:'dn'+(++no),ts:ts||Date.now(),v:1,p:p}},A=function(){return OA.st()},cak=function(){return TEL.st().cakisma},fin=function(id){return GG.bul(id)};
 function sifir(){S.tel={};S.orvA={ilac:[{id:'i1',ad:'Deneme',miktar:'1',saat:'09:00'}]};S.finans={kayit:[]};var a=A();a.bak={aile:{t:1000,ts:1,bts:1},cagla:{t:200,ts:1,bts:1},kubra:{t:100,ts:1,bts:1}};a.cep.mod='bakiye';S.tasarruf={not:[]}}
 // 0.9.154 izin listesi: telefonun bilinen biçiminde olmayan olay onay bekler; motor davranışı bilgisayardan onay (TEL.coz) verilerek denenir
 var isle=function(L){TEL.isle(L);cak().filter(function(c){return c.tur=='onay'}).forEach(function(c){TEL.coz(c.id,'tel')})};
 var yr=function(p){p.yerel=1;return p},gek=function(id,tut,ek){return yr({y:['S','finans','kayit'],k:id,ekle:gider(id,tut,ek)})};
 var nt=function(id){return{y:['S','tasarruf','not'],k:id,ekle:{id:id,m:'Deneme',ts:1}}},ntVar=function(id){return((S.tasarruf||{}).not||[]).filter(function(x){return x.id==id}).length}
 try{
  var bu=OA.bugunKey(),ILAC=['S','orvA','ilac'],K=['S','finans','kayit'],gider=function(id,tut,ek){return Object.assign({id:id,tur:'gider',kim:'cagla',tutar:tut,kalem:'Market',tarih:bu,ts:Date.now(),bakDus:'aile',kaynak:'masaustu'},ek||{})};
  // ---- ekleme
  sifir();var o=ol([{y:ILAC,k:'i2',ekle:{id:'i2',ad:'Deneme 2',miktar:'1',saat:'21:00'}}]);TEL.isle([o]);
  t('izin listesinde olmayan ekleme onay bekler: veri değişmez, telefondan onaylanamaz',A().ilac.length==1&&cak().length==1&&cak()[0].tur=='onay'&&!TEL.coz(cak()[0].id,'tel',true)&&A().ilac.length==1,function(){return[A().ilac,cak()]});
  TEL.coz(cak()[0].id,'tel');
  t('ekleme listeye girer',A().ilac.length==2&&A().ilac[1].saat=='21:00',A().ilac);
  A().ilac[1].saat='22:00';TEL.isle([kop(o)]);t('aynı olay ikinci kez gelince hiçbir şey değişmez',A().ilac.length==2&&A().ilac[1].saat=='22:00'&&!cak().length,A().ilac);
  o=ol([gek('fng1',150)]);TEL.isle([o]);TEL.isle([o]);
  t('gider bir kez düşer; bakiyeyi bilgisayar hesaplar',fnS().kayit.length==1&&A().bak.aile.t==850&&fin('fng1').bakDus=='aile',[A().bak,fnS().kayit]);
  var bk0=JSON.stringify(A().bak),ks0=JSON.stringify(fnS().kayit);TEL.isle([ol([gek('fny1',70,{kaynak:'uygulama',hk:'aile'})])]);
  t('yerel işaretli, listede olmayan bütçe eklemesi reddedilir: veri değişmez',!fin('fny1')&&JSON.stringify(A().bak)==bk0&&JSON.stringify(fnS().kayit)==ks0&&cak().length==1&&cak()[0].tur=='red'&&/desteklenmiyor/.test(cak()[0].neden),function(){return[cak(),A().bak]});cak().length=0;
  var oncekiAy=function(){var d=new Date(+bu.slice(0,4),+bu.slice(5,7)-2,1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)}(),br0=S.bordro;S.bordro={aylar:[{ay:oncekiAy,h:{},v:{net:1000},duz:{}},{ay:bu.slice(0,7),h:{},v:{net:1000},duz:{}}]};
  t('gelir sınırı: Bordro karşılığı olmayan gelir bütçeye girmez, neden ve kayıt saklanır',function(){TEL.isle([ol([{y:K,k:'fngl',ekle:gider('fngl',5000,{tur:'gelir',kalem:'Ek gelir'})}])]);var w=cak()[0];if(!w||w.tur!='onay'||fin('fngl')||TEL.coz(w.id,'tel'))return false;return !fin('fngl')&&A().bak.aile.t==850&&cak().length==1&&cak()[0].tur=='red'&&!!cak()[0].neden&&cak()[0].p[0].ekle.tutar==5000&&BKK.gelirRed().length==1},function(){return[cak(),A().bak]});
  sifir();TEL.isle([ol([{k:'BR.butceEkle',a:[oncekiAy,true]}])]);var mk=fin('br'+oncekiAy),mb=A().bak.aile.t;TEL.isle([ol([{k:'BR.butceEkle',a:[oncekiAy,true]}])]);t('maaş telefondan eklenir, ikinci istek ikinci maaş yazmaz',mk&&+mk.tutar==1000&&fnS().kayit.length==1&&A().bak.aile.t==mb&&!cak().length,[mk,fnS().kayit.length,cak()]);
  if(br0===undefined)delete S.bordro;else S.bordro=br0;
  // ---- düzeltme ve çakışma
  sifir();A().varlik={arac:[{id:'i1',ad:'1',ayrinti:'09:00'}],ev:[]};var AR=['S','orvA','varlik','arac'],V=function(){return A().varlik.arac[0]};TEL.isle([ol([{y:AR.concat({id:'i1'},'ayrinti'),e:'09:00',n:'10:00'}])]);t('düzeltme uygulanır',V().ayrinti=='10:00'&&!cak().length);
  V().ayrinti='11:00';V().ad='1';TEL.isle([ol([{y:AR.concat({id:'i1'},'ayrinti'),e:'10:00',n:'12:00'},{y:AR.concat({id:'i1'},'ad'),e:'1',n:'2'}])]);
  t('iki tarafta değişen alan: bilgisayardaki kalır, karar bekler; öteki alan işlenir',V().ayrinti=='11:00'&&V().ad=='2'&&cak().length==1,[V(),cak()]);
  t('çakışma kartı iki değeri ve iki düğmeyi gösterir',function(){var h=TEL.kart();return /11:00/.test(h)&&/12:00/.test(h)&&/Bilgisayardaki kalsın/.test(h)&&/Telefondakini uygula/.test(h)&&/1 çakışma/.test(h)},function(){return TEL.kart()});
  t('Eşitleme sayfası kartı içerir',function(){var g=window.arg;window.arg='';try{return /data-cakisma/.test(OB.esitleme())}finally{window.arg=g}});
  var cid=cak()[0].id;TEL.coz(cid,'tel');t('karar: telefondaki uygulanır, geçmişte iz kalır',V().ayrinti=='12:00'&&!cak().length&&TEL.st().gecmis.length==1);
  V().ayrinti='13:00';TEL.isle([ol([{y:AR.concat({id:'i1'},'ayrinti'),e:'12:00',n:'14:00'}])]);TEL.isle([ol([{k:'TEL.coz',a:[cak()[0].id,'pc']}])]);t('karar telefondan da verilir (bilgisayardaki kalır)',V().ayrinti=='13:00'&&!cak().length,cak());
  TEL.isle([ol([{y:AR.concat({id:'i1'},'ayrinti'),e:'09:00',n:'13:00'}])]);t('iki tarafta aynı değer çakışma sayılmaz',!cak().length);
  sifir();TEL.isle([ol([gek('fng1',150)])]);TEL.isle([ol([yr({y:K.concat({id:'fng1'}),alan:{tutar:[150,200]},tam:gider('fng1',200)})])]);t('gider düzeltmesi bakiyeye fark olarak yansır',fin('fng1').tutar==200&&A().bak.aile.t==800,[fin('fng1'),A().bak]);
  GG.guncelle('fng1',{tutar:'300'});var b1=JSON.stringify(A().bak);TEL.isle([ol([yr({y:K.concat({id:'fng1'}),alan:{tutar:[200,250]},tam:gider('fng1',250)})])]);t('bütçe çakışması: kayıt ve bakiye aynı kalır',fin('fng1').tutar==300&&JSON.stringify(A().bak)==b1&&cak().length==1,[fin('fng1'),A().bak]);
  TEL.coz(cak()[0].id,'tel');t('bütçe kararı bakiyeyi de düzeltir',fin('fng1').tutar==250&&A().bak.aile.t==750,[fin('fng1'),A().bak]);
  // İki tarafta "ödendi": iki gider olmamalı
  sifir();A().odeme=[{id:'o1',ad:'Deneme fatura',tutar:100,tarih:bu,odendi:false}];fnKaydet({tur:'gider',kim:'cagla',tutar:100,kalem:'Deneme fatura',tarih:bu,hk:'aile'});A().odeme[0].odendi=true;var nk=fnS().kayit.length,bk=A().bak.aile.t;
  TEL.isle([ol([{y:['S','orvA','odeme',{id:'o1'},'odendi'],e:false,n:true},gek('fng9',100)])]);t('aynı fatura iki yerde ödenince ikinci gider yazılmaz, sorulur',fnS().kayit.length==nk&&A().bak.aile.t==bk&&cak().length==1,[fnS().kayit.length,A().bak,cak()]);
  // Bakiye bildirimi
  sifir();TEL.isle([ol([{k:'OA.bakBildir',a:['cagla',150,'x']}])]);
  t('işaretsiz bakiye bildirimi onay bekler: bakiye ve bütçe değişmez',A().bak.cagla.t==200&&!fnS().kayit.length&&cak().length==1&&cak()[0].tur=='onay',function(){return[A().bak,fnS().kayit,cak()]});
  TEL.coz(cak()[0].id,'tel');t('bakiye bildirimi: fark kayıt dışı harcama olur, gelir yazılmaz',A().bak.cagla.t==150&&fnS().kayit.length==1&&fnS().kayit[0].tur=='gider'&&+fnS().kayit[0].tutar==50,[A().bak,fnS().kayit]);
  isle([ol([{k:'OA.bakBildir',a:['cagla',120,'x']}],Date.now()-6e4)]);t('daha eski bakiye bildirimi yenisini ezmez, sorulur',A().bak.cagla.t==150&&cak().length==1,[A().bak,cak()]);
  // ---- silme
  sifir();isle([ol([{y:ILAC.concat({id:'i1'}),e:{id:'i1',ad:'Deneme',miktar:'1',saat:'09:00'},yok:1}])]);t('silme uygulanır',!A().ilac.length&&!cak().length);
  sifir();var es=kop(A().ilac[0]);A().ilac[0].saat='08:00';isle([ol([{y:ILAC.concat({id:'i1'}),e:es,yok:1}])]);t('bilgisayarda değişmiş kayıt telefondan sorulmadan silinmez',A().ilac.length==1&&cak().length==1);
  TEL.coz(cak()[0].id,'tel');t('silme kararı verilince silinir',!A().ilac.length&&!cak().length);
  sifir();var tam=Object.assign(kop(A().ilac[0]),{saat:'07:00'});A().ilac=[];isle([ol([{y:ILAC.concat({id:'i1'},'saat'),e:'09:00',n:'07:00',tam:tam}])]);t('bilgisayarda silinmiş kaydın düzeltmesi kaybolmaz, sorulur',!A().ilac.length&&cak().length==1);
  TEL.coz(cak()[0].id,'tel');t('istenirse kayıt telefondaki haliyle geri gelir',A().ilac.length==1&&A().ilac[0].saat=='07:00');
  sifir();TEL.isle([ol([gek('fng1',150)])]);TEL.isle([ol([yr({y:K.concat({id:'fng1'}),e:kop(fin('fng1')),yok:1})])]);t('gider silinince bakiye geri gelir',!fin('fng1')&&A().bak.aile.t==1000,[A().bak,cak()]);
  // ---- işlenemeyen olay
  sifir();var once=TEL.anlik();isle([ol([{y:ILAC,k:'i5',ekle:{id:'i5'}},{k:'Yok.boyle',a:[]}]),{id:'dnBozuk'},ol([{y:['S','bulut','x'],n:1}]),ol([{y:['S','__proto__','x'],n:1}])]);
  t('işlenemeyen olay yarım uygulanmaz, kaybolmaz, nedeni yazar',function(){var a=JSON.parse(TEL.anlik()),b=JSON.parse(once);return TEL.esit(a.S.orvA.ilac,b.S.orvA.ilac)&&cak().length==4&&cak().every(function(c){return c.tur=='red'&&c.neden})&&!({}).x},function(){return cak()});
  // ---- sunucu akışı: çift teslim, yazma ortasında kapanma, kayıt hatası
  var SV=[],kayitOk=true,ackOk=true,yedek=0,disk=null,kayit=0,yedekAra=null;EDIT=null;
  TEL.api=function(){return{tamOlay:function(){return Promise.resolve({ok:true,v:SV.filter(function(r){return !r.islendi}).map(function(r){return{id:r.id,veri:r.veri}})})},tamOlayBitti:function(L){if(!ackOk)return Promise.resolve({ok:false,err:'İnternet bağlantısı yok'});SV.forEach(function(r){if(L.indexOf(r.id)>=0)r.islendi=1});return Promise.resolve({ok:true,v:true})},telYedek:function(){yedek++;if(yedekAra)yedekAra();return Promise.resolve({ok:true})}}};
  var al=function(){return JSON.stringify({a:TEL.anlik(),t:S.tel})},yukle=function(d){d=JSON.parse(d);TEL.geri(d.a);S.tel=d.t};
  window.saveNow=function(){kayit++;if(!kayitOk)return Promise.resolve({ok:false,err:'disk dolu'});disk=al();return Promise.resolve({ok:true})};
  var koy=function(x){SV.push({id:x.id,veri:JSON.stringify(x)})},say=function(){return[fnS().kayit.length,A().bak.aile.t].join()};
  sifir();disk=al();koy(ol([gek('fns1',100)]));kayitOk=false;await TEL.tick(true);
  t('durum.json yazılamazsa olay sunucuda bekler ve nedeni görünür',!SV[0].islendi&&/disk dolu/.test(TEL.hata)&&/disk dolu/.test(TEL.kart()),[SV,TEL.hata]);
  yukle(disk);t('kayıttan önce kapanma: değişiklik diskte yok',say()=='0,1000',say());kayitOk=true;ackOk=false;await TEL.tick(true);
  t('yeniden açılınca işlenir ve yazılır',say()=='1,900'&&!SV[0].islendi,say());yukle(disk);ackOk=true;await TEL.tick(true);
  t('kayıttan sonra, onaydan önce kapanma: ikinci kez işlenmez, yalnız onaylanır',say()=='1,900'&&SV[0].islendi==1&&!TEL.hata,[say(),SV,TEL.hata]);
  var yd=yedek,ks=kayit;await TEL.tick(true);t('yeni olay yoksa dosyaya yazılmaz, yedek alınmaz',kayit==ks&&yedek==yd,[yedek,yd]);
  koy(ol([nt('tny1')]));await TEL.tick(true);koy(ol([nt('tny2')]));await TEL.tick(true);t('her olay turundan önce yedek alınır (saat sınırı yok)',yedek==yd+2,[yedek,yd]);
  // ---- açık düzeltme formu: olay bekler
  var sat=function(){return ntVar('tny3')};
  koy(ol([nt('tny3')]));EDIT=0;await TEL.tick(true);t('düzeltme açıkken (EDIT) telefondan gelen uygulanmaz, kartta söylenir',!sat()&&!SV[SV.length-1].islendi&&/bekliyor/.test(TEL.kart()),[sat(),TEL.ertele]);
  EDIT=null;yedekAra=function(){EDIT=0};await TEL.tick(true);t('ağ ve yedek sürerken açılan form da bekletir',!sat()&&!SV[SV.length-1].islendi,sat());
  yedekAra=null;EDIT=null;await TEL.tick(true);t('form kapanınca işlenir',sat()==1&&SV[SV.length-1].islendi==1&&!TEL.ertele,[sat(),TEL.ertele]);
  var bos=SV.splice(0);TEL.ertele=1;await TEL.tick(true);t('sunucudan boş liste gelince bekliyor uyarısı kalkar',!TEL.ertele&&!/Telefondan gelenler bekliyor/.test(TEL.kart()),TEL.ertele);[].push.apply(SV,bos);
  SV.push({id:'dnOkunmaz',veri:'{yarım'});koy(ol([nt('tni8')]));await TEL.tick(true);t('okunamayan olay arkasındakini durdurmaz, kartta görünür',ntVar('tni8')==1&&cak().some(function(c){return /okunamadı/.test(c.neden)}),cak());
  // ---- silinenler geri konabilir
  var sil=function(){return TEL.silinenler()},sk=function(){return ol([{y:ILAC.concat({id:'i1'}),e:kop(A().ilac[0]),yok:1}])};
  sifir();isle([sk()]);t('telefondan silinen kayıt kopyasıyla geçmişe yazılır ve kartta "Geri koy" olur',sil().length==1&&sil()[0].p[0].e.ad=='Deneme'&&/Geri koy/.test(TEL.kart())&&/Deneme/.test(TEL.kart()),function(){return TEL.st().gecmis});
  for(var n=0;n<250;n++)TEL.st().cakisma.push({id:'kk'+n,ts:1,p:[],neden:'',tur:'red'});for(n=0;n<250;n++)TEL.coz('kk'+n,'pc');
  t('200 kırpması geri konmamış silme kopyasını düşürmez',sil().length==1&&TEL.st().gecmis.length==200,[sil().length,TEL.st().gecmis.length]);
  TEL.silGeri(sil()[0].id);t('geri koy: kayıt döner, listeden düşer',A().ilac.length==1&&A().ilac[0].id=='i1'&&A().ilac[0].saat=='09:00'&&!sil().length,[A().ilac,sil()]);
  sifir();TEL.isle([ol([gek('fng1',150)])]);TEL.isle([ol([yr({y:K.concat({id:'fng1'}),e:kop(fin('fng1')),yok:1})])]);var sid=sil()[0].id;TEL.silGeri(sid);
  t('silinen gider geri konunca bakiye etkisi de geri gelir',fin('fng1')&&+fin('fng1').tutar==150&&fin('fng1').bakDus=='aile'&&A().bak.aile.t==850,[fin('fng1'),A().bak]);
  TEL.silGeri(sid);t('ikinci kez geri koymak bir şey değiştirmez',fnS().kayit.length==1&&A().bak.aile.t==850,[fnS().kayit.length,A().bak]);
  sifir();isle([sk()]);TEL.isle([ol([{k:'TEL.silGeri',a:[sil()[0].id]}])]);t('geri koy telefondan da verilir',A().ilac.length==1&&!sil().length&&!cak().length,[A().ilac,cak()]);
  sifir();A().ilacAl={};var ik=bu+'|i1';A().ilacAl[ik]=1234;TEL.isle([ol([yr({y:['S','orvA','ilacAl',ik],e:1234,yok:1})])]);var kalkti=!(ik in A().ilacAl),kh=TEL.kart();t('silinen ilaç işareti kartta ilaç adıyla görünür',/İlaç işareti · Deneme/.test(kh)&&/Alındı \d/.test(kh),kh);TEL.silGeri(sil()[0].id);t('telefondan kaldırılan ilaç işareti eski saatiyle geri konur',kalkti&&A().ilacAl[ik]==1234,[kalkti,A().ilacAl]);
  TEL.isle([ol([yr({y:['S','orvA','ilacAl',ik],n:9999})])]);t('iki yerde konan ilaç işareti çakışma sayılmaz',A().ilacAl[ik]==1234&&!cak().length,cak());
  // telefondan "Geri koy" bilgisayarda yapılamazsa kaybolmaz
  sifir();isle([ol([{y:['S','orvA','ilac',{id:'i1'},'saat'],e:'09:00',yok:1}])]);var gid=sil()[0].id;A().ilac[0].saat='23:00';TEL.isle([ol([{k:'TEL.silGeri',a:[gid]}])]);
  t('telefondan geri koyma başarısızsa nedeniyle karta düşer',cak().length==1&&cak()[0].tur=='red'&&/Geri konamadı: .*yeni bir değer/.test(cak()[0].neden)&&A().ilac[0].saat=='23:00'&&sil().length==1,function(){return[cak(),sil()]});
  sifir();TEL.isle([ol([{k:'TEL.silGeri',a:['yok-boyle']}])]);t('kopyası bulunamayan geri koyma isteği de sessiz kalmaz',cak().length==1&&/bulunamadı/.test(cak()[0].neden),cak());
  // açık düzeltme durumları: formu ekrandayken bekletir, sayfadan çıkılınca bekletmez
  var kutu=document.createElement('div');document.body.appendChild(kutu);
  try{[[IP,'duz','i1','<input id="ipAd">'],[BR,'duz','net','<input id="brIn0">'],[BR,'on',{},'<button onclick="BR.onOnay()"></button>'],[AH,'edit','a1','<div id="ahEd"></div>'],[FE,'edit','f1','<div id="feEd"></div>'],[SIG,'ed','fns1','<input id="sgBas">'],[GRF,'hedefDuz','cagla','<input id="ygH_cagla">'],[OTK,'duz',0,'<input id="otkIs">']].forEach(function(x){
    var h=x[0]===OTK?OTK:x[0].ui,once=h[x[1]];EDIT=null;kutu.innerHTML='';h[x[1]]=x[2];var bos=TEL.duzenliyor();kutu.innerHTML=x[3];var dolu=TEL.duzenliyor();h[x[1]]=once;kutu.innerHTML='';
    t('açık düzeltme bekletir ('+x[3].slice(0,28).replace(/[<>"]/g,'')+')',dolu&&!bos,[bos,dolu])})}finally{kutu.remove()}
  // ---- gizli bilgi (kural 10)
  var giz='sk-ant-'+'abcdefghijklmnopqrstuvwx';sifir();TEL.isle([ol([{y:ILAC,k:'g2',ekle:{id:'g2',ad:'Deneme',not:giz}}]),ol([{y:ILAC.concat({id:'i1'},'sifre'),n:'deneme-parola'}])]);
  t('gizli bilgi içeren olay uygulanmaz, nedeni yazar, asıl metin saklanmaz',A().ilac.length==1&&!A().ilac[0].sifre&&cak().length==2&&cak().every(function(c){return /gizli bilgi/.test(c.neden)})&&JSON.stringify(S.tel).indexOf(giz)<0&&!/Telefondakini uygula/.test(TEL.kart()),function(){return cak()});
  sifir();A().ilac[0].not=giz;isle([ol([{y:ILAC,k:'i1',ekle:{id:'i1',ad:'Deneme yeni',miktar:'1',saat:'09:00',not:''}}])]);TEL.coz(cak()[0].id,'tel');
  t('süzgecin boşalttığı alan "Telefondakini uygula" ile asıl metni silmez',A().ilac[0].ad=='Deneme yeni'&&A().ilac[0].not==giz,A().ilac[0]);
  sifir();A().ilac[0].not=giz;isle([ol([{y:ILAC.concat({id:'i1'},'not'),e:'',n:''},{y:ILAC.concat({id:'i1'}),e:{id:'i1',ad:'Deneme',miktar:'1',saat:'09:00',not:''},yok:1}])]);
  t('gizli metinli kayıt silinirse kopyada asıl hali durur',function(){cak().slice().forEach(function(c){TEL.coz(c.id,'tel')});return !A().ilac.length&&sil()[0].p[0].e.not==giz},function(){return[cak(),sil()]});
  // ---- ilaç işareti: geri al ve geçmiş gün
  var ui0=IP.ui,yen=ORV.yenile,tg=OA.telefonaGonder;ORV.yenile=function(){};OA.telefonaGonder=function(){};
  try{sifir();IP.ui={duz:'',er:'',ok:''};A().ilacAl={};var ik2=OA.bugunKey()+'|i1';A().ilac[0].eklendi=Date.now()-10*864e5;
   OA.ilacTik('i1');var t1=A().ilacAl[ik2];OA.ilacTik('i1');t('ilaç işareti kaldırılınca "Geri al" görünür',!A().ilacAl[ik2]&&/IP\.geriAl\(\)/.test(IP.bolum()),A().ilacAl);
   IP.geriAl();t('"Geri al" işareti eski saatiyle döndürür',A().ilacAl[ik2]==t1&&!/IP\.geriAl\(\)/.test(IP.bolum()),[t1,A().ilacAl]);
   var dg=new Date();dg.setDate(dg.getDate()-2);var gk=IP.anahtar(dg);t('7 gün tablosunda geçmiş gün dokunulabilir',IP.bolum().indexOf("IP.gunTik('"+gk+"','i1')")>0);
   IP.gunTik(gk,'i1');var gt=A().ilacAl[gk+'|i1'];t('geçmiş günün işareti tablodan konur (o günün planlı saati)',gt&&IP.anahtar(new Date(gt))==gk&&new Date(gt).getHours()==9,[gk,gt]);
   IP.gunTik(gk,'i1');t('tablodan kaldırılan işaret de geri alınabilir',!A().ilacAl[gk+'|i1']&&IP.ui.geri&&IP.ui.geri.t==gt,A().ilacAl);
   var ya=new Date();ya.setDate(ya.getDate()+1);IP.gunTik(IP.anahtar(ya),'i1');t('gelecek gün işaretlenmez',!A().ilacAl[IP.anahtar(ya)+'|i1'])
  }finally{IP.ui=ui0;ORV.yenile=yen;OA.telefonaGonder=tg}
  // ---- gerçek kayıtlarla gidiş-dönüş: üretilen fark uygulanınca aynı sonuç
  TEL.geri(y0);var a1=JSON.parse(TEL.anlik()),b=kop(a1);b.S.orvA=b.S.orvA||{};b.S.orvA.ilac=(b.S.orvA.ilac||[]).concat([{id:'yy1',ad:'Deneme'}]);b.D['2031-1-2']='yillik';b.S.w1=(+b.S.w1||0)+1;var f=TEL.fark(a1,b);S.tel={};isle([ol(f.p)]);t('fark → olay → uygulama aynı sonucu verir',TEL.esit(JSON.parse(TEL.anlik()),b)&&!f.engel&&!cak().length,[f.p.length,cak()]);
 }catch(e){R.push({n:'Telefondan yazma testleri',ok:false,m:e.stack||e.message})}
 finally{TEL.api=api0;EDIT=ed0;TEL.ertele=0;TEL.hata='';window.saveNow=sn0;TEL.geri(y0);if(tel0===undefined)delete S.tel;else S.tel=tel0;window.toast=ts0;window.save=sv0;window.render=rd0}
 return R})}})();
