// Orvane 0.9.52 · Yıllık izinde Cumartesi bağlama kuralı (hesap; kullanıcının izin kayıtları değişmez).
// Cumartesi normalde işveren iznidir: çalışılmaz, yıllık izinden düşmez. İstisna: yıllık izin bloğu hafta sonuna bitişikse
// (Cuma yıllık izin ya da Cuma resmî tatil/arife ve öncesi yıllık izin; Pazartesi yıllık izin ya da Pazartesi tatil ve sonrası izin)
// o hafta sonunun Cumartesisi de yıllık izinden 1 gün düşer. Aynı Cumartesi bir kez düşer. Kalan bakiye 0 ise düşülmez.
// Pazar ve resmî tatiller hiç düşmez.
(function(){
 function kk(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
 function pp(k){var a=String(k).split('-').map(Number);return new Date(a[0],a[1]-1,a[2])}
 function kay(k,n){var d=pp(k);d.setDate(d.getDate()+n);return kk(d)}
 var GA=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
 // gunler: yıllık izin günleri (anahtar 'Y-M-D'); tatilMi(k): resmî tatil/arife mi; bakiye: başlangıç kalan (null = sınırsız/önizleme sınırı yok)
 // Dönüş: {toplam, isGunu, cts:[{k,neden,tetik,dustu}], sira:[{k,tur:'is'|'cts',dustu}]}
 function dusum(gunler,tatilMi,bakiye){
  tatilMi=tatilMi||function(){return false};
  var set={},L=(gunler||[]).filter(function(k){var w=pp(k).getDay();return w>0&&w<6&&!tatilMi(k)}).filter(function(k){if(set[k])return false;set[k]=1;return true}).sort(function(a,b){return pp(a)-pp(b)});
  var acik=function(k){var w=pp(k).getDay();return w>0&&w<6&&(set[k]||tatilMi(k))};
  var gor={},cts=[],sira=[],kal=bakiye==null?null:+bakiye,top=0,isg=0;
  L.forEach(function(k){
   isg++;top++;if(kal!=null)kal--;sira.push({k:k,tur:'is',dustu:true});
   var ad=[];
   var d=kay(k,1);while(acik(d))d=kay(d,1);if(pp(d).getDay()==6)ad.push([d,'Cuma']);
   var g=kay(k,-1);while(acik(g))g=kay(g,-1);if(pp(g).getDay()==0)ad.push([kay(g,-1),'Pazartesi']);
   ad.forEach(function(x){var c=x[0];if(gor[c]||tatilMi(c))return;gor[c]=1;
    var ok=kal==null||kal>0;if(ok){top++;if(kal!=null)kal--}
    var r={k:c,neden:x[1],tetik:k,dustu:ok};cts.push(r);sira.push({k:c,tur:'cts',dustu:ok,neden:x[1]})});
  });
  return {toplam:top,isGunu:isg,cts:cts,sira:sira,kalan:kal}}
 function tatilVar(k){return typeof HO!='undefined'&&!!HO[k]}
 function gunAd(k){var d=pp(k);return d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear()+' '+GA[d.getDay()]}
 // Hak başlangıcı: işe giriş + 1 yıl. Öncesindeki yıllık izinler avanstır (Ayarlar › Kullanılan), sonrası kayıtlardan düşülür.
 function hakBas(){try{var h=hireD();return new Date(h.getFullYear()+1,h.getMonth(),h.getDate())}catch(e){return null}}
 function yillikGunler(){return Object.keys(typeof D!='undefined'?D:{}).filter(function(k){return D[k]=='yillik'})}
 function bolum(){var hb=hakBas(),av=[],so=[];yillikGunler().forEach(function(k){(hb&&pp(k)<hb?av:so).push(k)});return {hb:hb,avans:av,sonra:so}}
 // Hak doğduktan sonraki kayıtların düşümü (bakiye sınırıyla)
 function sonraDusum(){var b=bolum();return dusum(b.sonra,tatilVar,S.hak+S.dev-S.kul)}
 // Avans dönemi kayıtları: yalnız bilgi (Ayarlar'daki "Kullanılan" kullanıcının değeridir, değiştirilmez)
 function avansDusum(){var b=bolum();return dusum(b.avans,tatilVar,null)}
 // Önizleme: yeni izin aralığının (iş günleri) mevcut kayıtlarla birlikte ek düşümü
 function onizle(yeni,bakiye){var mevcut=yillikGunler(),hb=hakBas(),ilgili=function(k){return !hb||pp(k)>=hb};
  var once=dusum(mevcut.filter(ilgili),tatilVar,null),sonra=dusum(mevcut.concat(yeni).filter(ilgili),tatilVar,null);
  var es={};once.cts.forEach(function(c){es[c.k]=1});
  var yc=sonra.cts.filter(function(c){return !es[c.k]}),yi=(yeni||[]).filter(function(k){return D[k]!='yillik'});
  // bakiye 0 kuralı yalnız hak döneminde; önizleme yeni günleri sırayla bakiyeden düşer
  var kal=bakiye==null?null:+bakiye,sat=[];
  sonra.sira.forEach(function(s){var yeniMi=s.tur=='is'?yi.indexOf(s.k)>=0:yc.some(function(c){return c.k==s.k});if(!yeniMi)return;
   var ok=s.tur=='is'||kal==null||kal>0;if(ok&&kal!=null)kal--;sat.push({k:s.k,tur:s.tur,dustu:ok,neden:s.neden})});
  return {satir:sat,toplam:sat.filter(function(s){return s.dustu}).length}}
 function onizleMetin(o){if(!o||!o.satir.length)return '';var d=o.satir.filter(function(s){return s.dustu}),y=o.satir.filter(function(s){return !s.dustu});
  return 'Bu izin '+o.toplam+' gün düşer: '+d.map(function(s){return GA[pp(s.k).getDay()]+(s.tur=='cts'?' (bağlama)':'')+' '+pp(s.k).getDate()+'.'+(pp(s.k).getMonth()+1)}).join(' + ')+
   (y.length?' · Cumartesi '+y.map(function(s){return pp(s.k).getDate()+'.'+(pp(s.k).getMonth()+1)}).join(', ')+' düşülmez (kalan izin yok)':'')}
 // Köprü planlarının maliyeti (program verisi): izin günleri + bağlanan Cumartesiler
 function planMaliyet(it){var g=(it.L||[]).map(function(l){return l[3]});var r=dusum(g,tatilVar,null);return {c:r.toplam,cts:r.cts.length}}
 function planlariGuncelle(){if(typeof IT=='undefined'||!IT||!IT.forEach)return;IT.forEach(function(it){if(it.c0==null)it.c0=it.c;var m=planMaliyet(it);it.c=m.c;it.cts=m.cts})}
 // Yıllık izin kartı notu: Cumartesi (bağlama) günleri ve avans karşılaştırması (bilgi; veri değişmez)
 function kartNot(){var so=sonraDusum(),av=avansDusum(),h=[];
  var cs=function(c){return gunAd(c.k)+' (bağlama · '+c.neden+' izni)'+(c.dustu?'':' · düşülmedi, kalan izin yoktu')};
  if(so.isGunu)h.push('Hak sonrası yıllık izin: '+so.isGunu+' iş günü'+(so.cts.length?' + '+so.cts.filter(function(c){return c.dustu}).length+' Cumartesi (bağlama)':'')+' = '+so.toplam+' gün düşüldü.'+(so.cts.length?' '+so.cts.map(cs).join('; ')+'.':''));
  if(av.isGunu){var ad=av.isGunu+' iş günü'+(av.cts.length?' + '+av.cts.length+' Cumartesi (bağlama)':'');
   h.push(av.toplam!=S.kul?'Kayıtlara göre avans izin '+av.toplam+' gün ('+ad+'); Ayarlar › Kullanılan '+S.kul+'. Girdiğin değer kullanılıyor, değiştirilmedi.':'Avans izin '+av.toplam+' gün ('+ad+').')}
  h.push('Cumartesi işveren iznidir, yıllık izinden düşmez. Yıllık izin hafta sonuna bitişikse (Cuma ya da Pazartesi, araya giren resmî tatil dahil) o Cumartesi de 1 gün düşer; kalan izin yoksa düşülmez. Pazar ve resmî tatil düşmez.');
  return '<span class="oa-sub izc-not">'+h.join('<br>')+'</span>'}
 window.IZC={dusum:dusum,sonraDusum:sonraDusum,avansDusum:avansDusum,onizle:onizle,onizleMetin:onizleMetin,planMaliyet:planMaliyet,planlariGuncelle:planlariGuncelle,hakBas:hakBas,gunAd:gunAd,tatilVar:tatilVar,kartNot:kartNot};
 planlariGuncelle();
})();
