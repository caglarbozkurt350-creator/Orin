// Orvane 0.9.131 · Telefondan gelen olayların bilgisayarda işlenmesi. Yalnız `--smoke`: geçici veri, sahte sunucu, sonunda her şey geri konur.
(function(){var a0=window.__asyncTest;window.__asyncTest=function(){return (a0?a0():Promise.resolve([])).then(async function(R){
 function t(n,c,m){var ok;try{ok=typeof c=='function'?c():c}catch(e){ok=false;m=e.message}R.push({n:'Telefondan yazma: '+n,ok:!!ok,m:ok?'':(typeof m=='function'&&(m=m()),typeof m=='string'?m:JSON.stringify(m)||'beklenmeyen sonuç')})}
 var kop=function(x){return JSON.parse(JSON.stringify(x))},y0=TEL.anlik(),tel0=S.tel,sn0=window.saveNow,ts0=window.toast,sv0=window.save,rd0=window.render,api0=TEL.api,yd0=TEL.yedek,no=0;
 window.toast=function(){};window.save=function(){};window.render=function(){};
 var ol=function(p,ts){return{id:'dn'+(++no),ts:ts||Date.now(),v:1,p:p}},A=function(){return OA.st()},cak=function(){return TEL.st().cakisma},fin=function(id){return GG.bul(id)};
 function sifir(){S.tel={};S.orvA={ilac:[{id:'i1',ad:'Deneme',miktar:'1',saat:'09:00'}]};S.finans={kayit:[]};var a=A();a.bak={aile:{t:1000,ts:1,bts:1},cagla:{t:200,ts:1,bts:1},kubra:{t:100,ts:1,bts:1}};a.cep.mod='bakiye'}
 try{
  var bu=OA.bugunKey(),ILAC=['S','orvA','ilac'],K=['S','finans','kayit'],gider=function(id,tut,ek){return Object.assign({id:id,tur:'gider',kim:'cagla',tutar:tut,kalem:'Market',tarih:bu,ts:Date.now(),hk:'aile',bakDus:'aile',kaynak:'uygulama'},ek||{})};
  // ---- ekleme
  sifir();var o=ol([{y:ILAC,k:'i2',ekle:{id:'i2',ad:'Deneme 2',miktar:'1',saat:'21:00'}}]);TEL.isle([o]);
  t('ekleme listeye girer',A().ilac.length==2&&A().ilac[1].saat=='21:00',A().ilac);
  A().ilac[1].saat='22:00';TEL.isle([kop(o)]);t('aynı olay ikinci kez gelince hiçbir şey değişmez',A().ilac.length==2&&A().ilac[1].saat=='22:00'&&!cak().length,A().ilac);
  o=ol([{y:K,k:'g1',ekle:gider('g1',150)}]);TEL.isle([o]);TEL.isle([o]);
  t('gider bir kez düşer; bakiyeyi bilgisayar hesaplar',fnS().kayit.length==1&&A().bak.aile.t==850&&fin('g1').bakDus=='aile',[A().bak,fnS().kayit]);
  var oncekiAy=function(){var d=new Date(+bu.slice(0,4),+bu.slice(5,7)-2,1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)}(),br0=S.bordro;S.bordro={aylar:[{ay:oncekiAy,h:{},v:{net:1000},duz:{}},{ay:bu.slice(0,7),h:{},v:{net:1000},duz:{}}]};
  t('gelir sınırı: Bordro karşılığı olmayan gelir bütçeye girmez, neden ve kayıt saklanır',function(){TEL.isle([ol([{y:K,k:'gl',ekle:gider('gl',5000,{tur:'gelir',kalem:'Ek gelir'})}])]);return !fin('gl')&&A().bak.aile.t==850&&cak().length==1&&cak()[0].tur=='red'&&cak()[0].p[0].ekle.tutar==5000&&BKK.gelirRed().length==1},function(){return[cak(),A().bak]});
  sifir();TEL.isle([ol([{k:'BR.butceEkle',a:[oncekiAy,true]}])]);var mk=fin('br'+oncekiAy),mb=A().bak.aile.t;TEL.isle([ol([{k:'BR.butceEkle',a:[oncekiAy,true]}])]);t('maaş telefondan eklenir, ikinci istek ikinci maaş yazmaz',mk&&+mk.tutar==1000&&fnS().kayit.length==1&&A().bak.aile.t==mb&&!cak().length,[mk,fnS().kayit.length,cak()]);
  if(br0===undefined)delete S.bordro;else S.bordro=br0;
  // ---- işlenemeyen olay
  sifir();var once=TEL.anlik();TEL.isle([ol([{y:ILAC,k:'i5',ekle:{id:'i5'}},{k:'Yok.boyle',a:[]}]),{id:'dnBozuk'},ol([{y:['S','bulut','x'],n:1}]),ol([{y:['S','__proto__','x'],n:1}])]);
  t('işlenemeyen olay yarım uygulanmaz, kaybolmaz, nedeni yazar',function(){var a=JSON.parse(TEL.anlik()),b=JSON.parse(once);return TEL.esit(a.S.orvA.ilac,b.S.orvA.ilac)&&cak().length==4&&cak().every(function(c){return c.tur=='red'&&c.neden})&&!({}).x},function(){return cak()});
  // ---- sunucu akışı: çift teslim, yazma ortasında kapanma, kayıt hatası
  var SV=[],kayitOk=true,ackOk=true,yedek=0,disk=null,kayit=0;TEL.yedek=0;
  TEL.api=function(){return{tamOlay:function(){return Promise.resolve({ok:true,v:SV.filter(function(r){return !r.islendi}).map(function(r){return{id:r.id,veri:r.veri}})})},tamOlayBitti:function(L){if(!ackOk)return Promise.resolve({ok:false,err:'İnternet bağlantısı yok'});SV.forEach(function(r){if(L.indexOf(r.id)>=0)r.islendi=1});return Promise.resolve({ok:true,v:true})},telYedek:function(){yedek++;return Promise.resolve({ok:true})}}};
  var al=function(){return JSON.stringify({a:TEL.anlik(),t:S.tel})},yukle=function(d){d=JSON.parse(d);TEL.geri(d.a);S.tel=d.t};
  window.saveNow=function(){kayit++;if(!kayitOk)return Promise.resolve({ok:false,err:'disk dolu'});disk=al();return Promise.resolve({ok:true})};
  var koy=function(x){SV.push({id:x.id,veri:JSON.stringify(x)})},say=function(){return[fnS().kayit.length,A().bak.aile.t].join()};
  sifir();disk=al();koy(ol([{y:K,k:'s1',ekle:gider('s1',100)}]));kayitOk=false;await TEL.tick(true);
  t('durum.json yazılamazsa olay sunucuda bekler ve nedeni görünür',!SV[0].islendi&&/disk dolu/.test(TEL.hata)&&/disk dolu/.test(TEL.kart()),[SV,TEL.hata]);
  yukle(disk);t('kayıttan önce kapanma: değişiklik diskte yok',say()=='0,1000',say());kayitOk=true;ackOk=false;await TEL.tick(true);
  t('yeniden açılınca işlenir ve yazılır',say()=='1,900'&&!SV[0].islendi,say());yukle(disk);ackOk=true;await TEL.tick(true);
  t('kayıttan sonra, onaydan önce kapanma: ikinci kez işlenmez, yalnız onaylanır',say()=='1,900'&&SV[0].islendi==1&&!TEL.hata,[say(),SV,TEL.hata]);
  t('işlemeden önce yedek alınır (saatte en çok bir)',yedek==1,yedek);var ks=kayit;await TEL.tick(true);t('yeni olay yoksa dosyaya yazılmaz',kayit==ks);
  SV.push({id:'dnOkunmaz',veri:'{yarım'});koy(ol([{y:ILAC,k:'i8',ekle:{id:'i8',ad:'Deneme 8'}}]));await TEL.tick(true);t('okunamayan olay arkasındakini durdurmaz, kartta görünür',A().ilac.length==2&&cak().some(function(c){return /okunamadı/.test(c.neden)}),cak());
  // ---- gerçek kayıtlarla gidiş-dönüş: üretilen fark uygulanınca aynı sonuç
  TEL.geri(y0);var a1=JSON.parse(TEL.anlik()),b=kop(a1);b.S.orvA=b.S.orvA||{};b.S.orvA.ilac=(b.S.orvA.ilac||[]).concat([{id:'yy1',ad:'Deneme'}]);b.D['2031-1-2']='yillik';b.S.w1=(+b.S.w1||0)+1;var f=TEL.fark(a1,b);S.tel={};TEL.isle([ol(f.p)]);t('fark → olay → uygulama aynı sonucu verir',TEL.esit(JSON.parse(TEL.anlik()),b)&&!f.engel&&!cak().length,[f.p.length,cak()]);
 }catch(e){R.push({n:'Telefondan yazma testleri',ok:false,m:e.stack||e.message})}
 finally{TEL.api=api0;TEL.yedek=yd0;TEL.hata='';window.saveNow=sn0;TEL.geri(y0);if(tel0===undefined)delete S.tel;else S.tel=tel0;window.toast=ts0;window.save=sv0;window.render=rd0}
 return R})}})();
