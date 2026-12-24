// Orvane 0.9.129 · İş günleri kaydında "onay bekliyor" kalktı (yalnız `electron . --smoke`).
// Uydurma kayıt yalnız bu testte, geçici veri klasöründe; E/S sonunda eski hâline döner, hiçbir şey kaydedilmez.
window.__onayTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Onay: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Onay: '+n,ok:false,m:e.message})}}
 var eB=JSON.stringify(E),dB=JSON.stringify(D),oB=JSON.stringify(OT),onay0=S.onay,cak0=S.cak,sel0=sel,sv=window.save,rn=window.render,tst=window.toast,kf0=JSON.stringify(OB.kf),un=UN.slice(),re=RE.slice();
 window.save=function(){};window.render=function(){};window.toast=function(){};
 var k='2019-3-12';
 try{
  delete E[k];delete D[k];delete OT[k];S.cak=false;S.onay=true; // eski durum.json'daki onay ayarı açık kalmış gibi
  var eski={k:'TST-9',i:'eski-kayit',d:45,pn:'',st:0},eski2={k:'TST-9',i:'eski-sheets',d:15,pn:'',st:0,row:7};E[k]=[eski,eski2];sel=k;
  t('Eski st:0 kayıt günlük listede onay etiketi/düğmesi olmadan görünür',function(){var h=P.gun();return /eski-kayit/.test(h)&&!/Onayla|Önce onayla|onay bekl/i.test(h)&&/Yerel/.test(h)},P.gun().slice(0,200));
  t('Eski st:0 kayıt İş Günleri › Günlük sayfasında "Yerel"/"Sheets’ten (eski)" görünür, "Onay bekliyor" yok',function(){var h=ORV.sayfalar.gunluk.ciz();return !/Onay bekliyor/.test(h)&&OB.durumAd(eski)=='Yerel'&&OB.durumAd(eski2)=='Sheets’ten (eski)'});
  t('Eski st:0 kayıtlar günün toplamına girer',tot(k)==60,tot(k));
  t('Sorun giderme sayfasında "Onay bekleyen kayıt" satırı yok',!/Onay bekleyen/.test(P.sorun()));
  t('Haftalık takvim kartı için "bek" sınıfı yok',function(){S.cts=S.cts;return !/tk-kart[^"]* bek/.test(typeof P.takvim=='function'?(function(){var c=S.calView,g=S.calGor,w=calW;try{S.calView='hafta';S.calGor='takvim';calW=k;return P.takvim()}finally{S.calView=c;S.calGor=g;calW=w}})():'')});
  t('Çoğaltma (S.onay açık olsa da) st:1 yazar, eski kayda dokunmaz',function(){dupE(0);return E[k].length==3&&E[k][1].st===1&&eski.st===0&&eski.d==45&&eski.i=='eski-kayit'});
  t('Hızlı kayıt formu (OB.kayit) S.onay açıkken st:1 yazar ve mesajda onay yok',function(){var kk=OB.keyOf(OB.ymd(TODAY)),s=(E[kk]||[]).length;OB.kf={t:'',kd:'Diğer',is:DG[0],d:'30',er:'',ok:''};var r=OB.kayit();return r!==false&&E[kk].length==s+1&&E[kk][E[kk].length-1].st===1&&!/onay/i.test(OB.kf.ok||'')},JSON.stringify(OB.kf));
  t('Düzenleme (entryEdited) st:1 yapar',function(){var e={k:'TST-9',i:'x',d:5,st:0};entryEdited(k,e);return e.st===1});
  t('Telefondan gelen kayıt (entryAdded) st alanına dokunmaz, u verir',function(){var e={k:'TST-9',i:'tel',d:5,st:1};entryAdded(k,e);return e.st===1&&!!e.u});
  t('Onay işlevleri ve ayarı kalktı',typeof entryApproved=='undefined'&&typeof okk=='undefined'&&typeof okAll=='undefined'&&!/Önce onayla/.test(P.gun()));
 }finally{
  E=JSON.parse(eB);D=JSON.parse(dB);OT=JSON.parse(oB);if(onay0===undefined)delete S.onay;else S.onay=onay0;S.cak=cak0;sel=sel0;
  try{OB.kf=JSON.parse(kf0)}catch(e){}UN=un;RE=re;window.save=sv;window.render=rn;window.toast=tst}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__onayTest()}catch(e){y=[{n:'Onay: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
