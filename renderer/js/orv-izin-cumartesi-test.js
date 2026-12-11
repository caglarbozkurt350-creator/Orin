// Orvane 0.9.52 · Cumartesi bağlama kuralı testleri (yalnız `electron . --smoke`). Durum geçici kurulur, sonunda eski haline döner; iz bırakmaz.
window.__izcTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'İzin Cumartesi: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'İzin Cumartesi: '+n,ok:false,m:e.message})}}
 var tv=IZC.tatilVar,dz=function(g,b){return IZC.dusum(g,tv,b===undefined?null:b)},ck=function(r){return r.cts.filter(function(c){return c.dustu}).map(function(c){return c.k}).sort(function(a,b){return new Date(a.replace(/-/g,'/'))-new Date(b.replace(/-/g,'/'))}).join(',')};
 var bk={D:JSON.stringify(D),hire:S.hire,hak:S.hak,dev:S.dev,kul:S.kul,izf:JSON.stringify(OB.izf)};
 try{
  t('31.12.2026 Perşembe (1 Ocak Cuma tatil) → 2 gün: Perşembe + Cumartesi 2 Ocak',function(){var r=dz(['2026-12-31']);return r.toplam==2&&r.isGunu==1&&ck(r)=='2027-1-2'},function(){return JSON.stringify(dz(['2026-12-31']))});
  t('Cuma izni → Cumartesi düşer (2 gün)',function(){var r=dz(['2026-12-18']);return r.toplam==2&&ck(r)=='2026-12-19'&&r.cts[0].neden=='Cuma'});
  t('Pazartesi izni → önceki Cumartesi düşer (2 gün)',function(){var r=dz(['2026-12-21']);return r.toplam==2&&ck(r)=='2026-12-19'&&r.cts[0].neden=='Pazartesi'});
  t('Cuma + Pazartesi → aynı Cumartesi bir kez (3 gün)',function(){var r=dz(['2026-12-18','2026-12-21']);return r.toplam==3&&ck(r)=='2026-12-19'});
  t('Bakiye 1: Perşembe düşer, Cumartesi düşülmez (kalan izin yok)',function(){var r=dz(['2026-12-31'],1);return r.toplam==1&&r.cts.length==1&&!r.cts[0].dustu});
  t('Bakiye 0 iken Cuma izni: Cumartesi düşülmez',function(){var r=dz(['2026-12-18'],0);return r.toplam==1&&!r.cts[0].dustu});
  t('Pazartesi izni bakiye 1: önce Pazartesi düşer, Cumartesi düşülmez',function(){var r=dz(['2026-12-21'],1);return r.toplam==1&&!r.cts[0].dustu});
  t('Sıradan hafta içi (Salı–Perşembe): Cumartesi düşmez',function(){var r=dz(['2026-12-15','2026-12-16','2026-12-17']);return r.toplam==3&&!r.cts.length});
  t('Pazartesi–Cuma tam hafta: iki yandaki Cumartesi (7 gün), Pazar hiç düşmez',function(){var r=dz(['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18']);return r.toplam==7&&ck(r)=='2026-12-12,2026-12-19'&&r.sira.every(function(s){return new Date(s.k.replace(/-/g,'/')).getDay()!=0})});
  t('Resmî tatil Cumartesi düşmez (15.5.2027 arife)',function(){var r=dz(['2027-5-20','2027-5-21']);return ck(r)=='2027-5-22'&&r.toplam==3});
  t('Arife yarım iş günü bağlamayı keser: Ramazan 12.3.2027 Cuma → 2 gün (6.3 Cumartesi düşmez)',function(){var r=dz(['2027-3-12']);return r.toplam==2&&ck(r)=='2027-3-13'});
  t('Arifenin kendisi yıllık izin girildiyse bağlar (8.3.2027 Pazartesi arife → 6.3 Cumartesi)',function(){var r=dz(['2027-3-8']);return r.toplam==2&&ck(r)=='2027-3-6'});
  t('Ramazan köprü planı 2 gün (1 Cumartesi dahil)',function(){var it=IT.filter(function(x){return x.t==20270306})[0];return it&&it.c==2&&it.cts==1});
  t('Yılbaşı köprü planı maliyeti 2 gün (1 Cumartesi dahil)',function(){var it=IT.filter(function(x){return x.t==20261231})[0];return it&&it.c==2&&it.cts==1&&it.c0==1});
  // Bakiye entegrasyonu: geçici işe giriş tarihi, hak sonrası tek Cuma izni
  S.hire='1.1.2025';S.hak=14;S.dev=0;S.kul=0;Object.keys(D).forEach(function(k){if(D[k]=='yillik')delete D[k]});
  var k0=kal();D['2026-12-18']='yillik';var k1=kal();
  t('Kalan formülü değişmez: hak + devreden − Kullanılan (kayıtlar ayrıca düşülmez)',function(){return k0==14&&k1==14},function(){return k0+' → '+k1});
  t('Kart notu: "Kayıtlara göre 2 gün …, girilen 0"',function(){return /Kayıtlara göre 2 gün \(1 iş günü \+ 1 Cumartesi \(bağlama\)\), girilen 0/.test(IZC.kartNot())},function(){return IZC.kartNot()});
  t('Kart notunda "Cumartesi (bağlama)" görünür',function(){return /19\.12\.2026 Cumartesi \(bağlama · Cuma izni\)/.test(IZC.kartNot())});
  delete D['2026-12-18'];
  OB.izf={t:'yillik',b:'2026-12-31',s:'2026-12-31',a:'',er:'',ok:''};
  t('Önizleme: "Bu izin 2 gün düşer: Perşembe 31.12 + Cumartesi (bağlama) 2.1"',function(){var m=OB.izOnMetin();return /^Bu izin 2 gün düşer: Perşembe 31\.12 \+ Cumartesi \(bağlama\) 2\.1$/.test(m)},function(){return OB.izOnMetin()});
  S.kul=13;
  t('Önizleme bakiye 1: Cumartesi düşülmez uyarısı',function(){var m=OB.izOnMetin();return /Bu izin 1 gün düşer/.test(m)&&/kalan izin yok/.test(m)},function(){return OB.izOnMetin()});
  OB.izf={t:'mazeret',b:'2026-12-31',s:'2026-12-31',a:'',er:'',ok:''};
  t('Mazeret izninde Cumartesi önizlemesi yok',function(){return OB.izOnMetin()===''});
 }finally{D=JSON.parse(bk.D);S.hire=bk.hire;S.hak=bk.hak;S.dev=bk.dev;S.kul=bk.kul;OB.izf=JSON.parse(bk.izf)}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__izcTest()}catch(e){y=[{n:'İzin Cumartesi: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
