// Orvane 0.9.99 · Sesle hızlı kayıt (ana pencere tarafı). Ses → metin → ORV.SESKY.esle → ONAY KARTI → (Kaydet) → mevcut ekleme fonksiyonları.
//  - Hiçbir şey kart onaylanmadan yazılmaz. Kayıt yolları hazır olanlardır; YENİ veri yolu yok:
//      kilo → KB.kiloYaz · ilaç → OA.ilacTik · harcama → fnKaydet (gider) · fazla mesai → setOT
//  - Kaydet sonrası 10 sn "Geri al": yalnız sesle az önce eklenen kaydı kaldırır / önceki değeri geri koyar.
//  - Bordro, şirket verisi ve eşleşmeyen alanlar sesle yazılmaz ("Bunu sesle kaydedemem, ekranı açayım").
(function(){
 var Y=ORV.SESKY,SES=ORV.SES,SY=ORV.SESY={};
 var BEK_SN=60,GERI_SN=10,bek=null,gr=null,bekT=0,grT=0,sira=0;
 function bugunKey(){return key(new Date())}
 function hhmm(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
 function yenile(){try{if(typeof ORV.yenile=='function')ORV.yenile()}catch(e){}}
 function ctx(){
  var il=[];try{var a=OA.st(),bk=OA.bugunKey();il=IP.bugunL().map(function(i){return{id:i.id,ad:i.ad,alindi:!!a.ilacAl[bk+'|'+i.id]}})}catch(e){}
  return{bugun:bugunKey(),ilaclar:il,kat:ORV.KAT,ot:function(k){return OT[k]||0}};
 }
 // ---- uygulayıcılar: her biri {metin, geri:function} döndürür; hata → throw ----
 var UYG={
  kilo:function(v){
   var anah=v.tarih+'|cagla',o=KB.st().kilo[anah],onc=o?{kg:o.kg,s:o.s}:null;
   var r=KB.kiloYaz('cagla',v.tarih,v.kg,hhmm());if(r.hata)throw new Error(r.hata);
   return{metin:'Kilo '+String(v.kg).replace('.',',')+' kg kaydedildi.',geri:function(){if(onc){KB.kiloYaz('cagla',v.tarih,onc.kg,onc.s)}else{KB.kiloSil('cagla',v.tarih)}}};
  },
  ilac:function(v){
   var a=OA.st(),bk=OA.bugunKey(),yap=[];
   v.idler.forEach(function(id){if(!a.ilacAl[bk+'|'+id]){OA.ilacTik(id);if(a.ilacAl[bk+'|'+id])yap.push(id)}});
   if(!yap.length)throw new Error('Bu ilaç zaten işaretli.');
   return{metin:'İlaç alındı olarak işaretlendi.',geri:function(){var b=OA.st();yap.forEach(function(id){if(b.ilacAl[OA.bugunKey()+'|'+id])OA.ilacTik(id)})}};
  },
  harcama:function(v){
   var k=fnKaydet({tur:'gider',kim:'cagla',tutar:v.tutar,kalem:v.kalem,tarih:v.tarih,not:'Sesle eklendi'});
   if(!k)throw new Error('Harcama kaydedilemedi.');
   return{metin:'Harcama kaydedildi: '+Y.tarihYazi(k.tarih).split(' ').slice(0,2).join(' ')+' · '+k.kalem+'.',geri:function(){
    var ok=false;try{ok=typeof BKR!='undefined'&&BKR.silHer?BKR.silHer(k.id):false}catch(e){}
    if(!ok){fnS().kayit=fnS().kayit.filter(function(x){return x.id!=k.id});save()}
   }};
  },
  mesai:function(v){
   var onc=OT[v.tarih]||0,s0=sel;
   function yaz(dk){sel=v.tarih;try{setOT(dk)}finally{sel=s0}}
   yaz(v.dk);
   return{metin:'Fazla mesai kaydedildi.',geri:function(){yaz(onc)}};
  }
 };
 function temizle(){clearTimeout(bekT);bek=null}
 // metin → coz() biçimi ya da null
 SY.hazirla=function(metin){
  var r=Y.esle(metin,ctx());if(!r)return null;
  if(r.tur=='ekran')return{tur:'git',id:r.id,ad:'',metin:r.metin,konus:r.konus};
  if(r.tur=='ret')return{tur:'yok',metin:r.metin,konus:r.konus};
  // kart
  temizle();
  if(r.kind=='kilo'){var o=KB.st().kilo[r.veri.tarih+'|cagla'];if(o&&o.kg!=r.veri.kg)r.satirlar.push(['Şu an kayıtlı',String(o.kg).replace('.',',')+' kg (yerine yazılır)'])}
  var id='k'+(++sira)+'_'+Date.now().toString(36);
  bek={id:id,kind:r.kind,veri:r.veri,git:r.git};
  bekT=setTimeout(function(){bek=null},BEK_SN*1000+1500);
  return{tur:'kayit',metin:r.baslik+': '+r.satirlar.map(function(x){return x[1]}).join(' · '),konus:r.konus,kart:{id:id,baslik:r.baslik,satirlar:r.satirlar,sn:BEK_SN}};
 };
 // düğmeler: kaydet | duzelt | iptal | geri
 SY.eylem=function(e,id){
  if(e=='geri'){
   if(!gr||gr.id!=id||Date.now()-gr.ts>(GERI_SN+1.5)*1000)return{tur:'yok',metin:'Geri alma süresi doldu.',konus:'Geri alma süresi doldu.'};
   var g=gr;gr=null;clearTimeout(grT);
   try{g.geri();yenile();return{tur:'kayit-geri',metin:'Geri alındı.',konus:'Geri alındı.'}}catch(x){return{tur:'yok',metin:'Geri alınamadı: '+x.message,konus:'Geri alınamadı.'}}
  }
  if(!bek||bek.id!=id)return{tur:'yok',metin:'Onay süresi doldu; komutu tekrar söyle.',konus:'Onay süresi doldu.'};
  var b=bek;temizle();
  if(e=='iptal')return{tur:'kayit-iptal',metin:'İptal edildi; hiçbir şey kaydedilmedi.',konus:'İptal edildi.'};
  if(e=='duzelt')return{tur:'git',id:b.git,ad:'',metin:'Ekranı açıyorum; değeri oradan düzeltebilirsin. Hiçbir şey kaydedilmedi.',konus:'Ekranı açıyorum.'};
  if(e!='kaydet')return{tur:'yok',metin:'',konus:''};
  try{
   var u=UYG[b.kind](b.veri);yenile();
   var gid='g'+b.id;gr={id:gid,ts:Date.now(),geri:u.geri};clearTimeout(grT);grT=setTimeout(function(){gr=null},(GERI_SN+1.5)*1000);
   return{tur:'kayit-ok',metin:u.metin,konus:'Kaydedildi.',geri:{id:gid,sn:GERI_SN}};
  }catch(x){return{tur:'yok',metin:'Kaydedilemedi: '+x.message,konus:'Kaydedilemedi.'}}
 };
 SY.bekleyen=function(){return bek};
 SY.geriVar=function(){return gr};
})();
