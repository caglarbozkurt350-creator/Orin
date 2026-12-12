// Orvane 0.9.54 · Şifre kasası arayüz testleri (yalnız `electron . --smoke`, geçici veri klasöründe). Kasa kurulmaz; iz bırakmaz.
// Asıl kripto/dosya/CSV/log testleri ana süreçte: tools/kasa-test.js.
window.__kasaTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Kasa arayüz: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Kasa arayüz: '+n,ok:false,m:e.message})}}
 var bekle=function(ms){return new Promise(function(s){setTimeout(s,ms)})};
 t('Menü: Merkez’de Şifre Kasası, Zamanlanmış işler’den önce; sayfa kayıtlı',function(){var L=ORV.altGor(ORV.katBul('merkez')).map(function(a){return a.id});return L.indexOf('kasa')==L.length-2&&L[L.length-1]=='zamanlanmis'&&!!ORV.sayfalar.kasa});
 t('Güç ölçer: yaygın parola çok zayıf, uzun karışık parola çok güçlü',function(){return KSG.hesap('123456').seviye==0&&KSG.hesap('qwerty123').seviye==0&&KSG.hesap('kM9#xq2!Lp0vZ7&wQ4').seviye==4&&KSG.hesap('').seviye==0});
 t('Köprü: kasa API’si preload’da',function(){return !!(window.api&&api.kasa&&api.kasa.durum&&api.kasa.kayit&&api.kasa.goster&&api.kasa.kurtarmaAc&&api.kasa.kurtarmaYenile&&api.kasa.cihazBag&&api.kasa.disaSil)});
 t('Köprü: arayüzden dosya yolu alan silme kanalı yok',function(){return api.kasa.csvSil.length===0&&api.kasa.disaSil.length===0});
 var oncekiS=Object.keys(window.S||{}).sort().join(',');
 return Promise.resolve().then(function(){return api.kasa.durum()}).then(function(d){
  t('Geçici veri klasöründe kasa kurulu değil',d&&d.kurulu===false&&!d.acik,function(){return JSON.stringify(d)});
  return api.kasa.liste()}).then(function(r){
  t('Kilitliyken liste verilmez',r&&r.hata&&/kilitli/i.test(r.hata));
  return api.kasa.uret({uzunluk:16})}).then(function(u){
  t('Üretici köprüsü (yerel, crypto)',u&&u.parola&&u.parola.length==16);
  ORV.git0('kasa');return bekle(400)}).then(function(){
  var h=(document.getElementById('ksKok')||{}).innerHTML||'';
  t('Kasa sayfası: ilk kurulum ekranı, kurtarma anahtarı uyarısı ve onay kutusu',/kurtarma anahtarını kaybedersen ve parolayı unutursan kurtarma yok/i.test(h)&&/id="ksOnay"/.test(h)&&/Kasayı oluştur/.test(h),function(){return h.slice(0,200)});
  var b=document.getElementById('ksKurBtn');t('Onay kutusu işaretlenmeden “Kasayı oluştur” kapalı',b&&b.disabled);
  t('Kurulum ekranında örnek kayıt yok',!/\[Site adı\]|ornek|örnek kayıt/i.test(h));
  t('Kasa durum verisine (S) yazmaz',Object.keys(window.S||{}).sort().join(',')==oncekiS&&!('kasa' in (window.S||{})));
  ORV.git0('anasayfa');return bekle(1300)}).then(function(){
  t('Sayfadan çıkınca kasa sayfası kapanır',!document.getElementById('ksKok')&&KS._st.sayfada===false);
  return R}).catch(function(e){R.push({n:'Kasa arayüz: beklenmeyen hata',ok:false,m:e&&e.message});return R})};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){return window.__kasaTest().then(function(y){return x.concat(y)})})}})();
// Ekran görüntüleri (yalnız smoke): geçici veri klasöründe boş bir kasa kurulur, ekranlar gezilir, sonda kasa kaldırılır. Kayıt eklenmez (örnek veri yok).
(function(){var sr=window.__smokeRoutes,sg=window.__smokeGo,PW='smoke-gecici-ana-parola-1';
 window.__smokeRoutes=function(){return sr().concat(['kurulum','kurtarma','kilit','unuttum','liste','kulfiltre','detay','api','uretici','ayarlar','disa','son'].map(function(x){return ['ks',x,'']}))};
 var bekle=function(ms){return new Promise(function(s){setTimeout(s,ms)})},yeniden=function(){ORV.git0('kasa');return KS.yukle().then(function(){return bekle(400)}).then(function(){return {}})},dur=function(ms){return bekle(ms||400).then(function(){return {}})};
 window.__smokeGo=function(r){if(r[0]!='ks')return sg(r);try{var a=api.kasa;
  switch(r[1]){
   case 'kurulum':return yeniden();
   case 'kurtarma':return a.kur(PW).then(function(r){ORV.git0('kasa');return bekle(300).then(function(){KS._st.kurtarma={anahtar:r.kurtarma,kaynak:'kur'};KS.git('kurtarma');return dur()})});
   case 'kilit':KS._st.kurtarma=null;a.koruZorla(false);return a.kilitle().then(yeniden);
   case 'unuttum':KS.unuttum();return dur();
   case 'liste':KS.unuttum(false);return a.ac(PW).then(yeniden);
   case 'kulfiltre':KS.kulAc(true);return dur();
   case 'detay':KS.kulAc(false);KS.yeni();return dur();
   case 'api':KS.yeni('api');return dur();
   case 'uretici':KS.git('liste');KS.uretAc(null);return dur(700);
   case 'ayarlar':KS.uretKapat();KS.git('ayarlar');return dur();
   case 'disa':KS.disaAc();return dur();
   case 'son':return a.kasaSil({parola:PW}).then(function(){KS._st.ekran=null;ORV.git0('anasayfa');return bekle(300)}).then(function(){return {}});
  }return {}}catch(e){return {error:e.message}}};
})();
