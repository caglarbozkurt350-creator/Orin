// Orvane 0.9.75 · Emeklilik hesap testleri (yalnız `electron . --smoke`). Uydurma tarih/sayılar yalnız bu testte, bellekte; S.emeklilik geçici ve geri konur; durum.json'a iz bırakmaz.
window.__emkTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Emeklilik: '+n,ok:!!ok,m:ok?'':String(m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Emeklilik: '+n,ok:false,m:e.message})}}
 var s0=S.emeklilik,had=Object.prototype.hasOwnProperty.call(S,'emeklilik');
 try{
  var T=EMK.tar,bugun=T('2019-3-8');
  t('Kalan süre yıl/ay/gün (ay sonu ödüncü)',function(){var r=EMK.ymd(T('2019-3-8'),T('2020-1-1'));return r.y==0&&r.m==9&&r.d==24||JSON.stringify(r)});
  t('Aynı gün / geçmiş tarih kalan 0',function(){var r=EMK.ymd(T('2020-1-1'),T('2019-3-8'));return r.y+r.m+r.d==0});
  var E1={'2019-3-5':[{}],'2019-3-6':[{}],'2019-3-7':[{}],'2019-3-4':[{}]};
  t('Çalışılan gün: bilgi tarihi hariç, kayıtlı günler; izin günü sayılmaz',function(){var n=EMK.calisilan(T('2019-3-4'),bugun,{E:E1,izin:function(k){return k=='2019-3-6'}});return n==2||'n='+n});
  t('Kayıtsız gün sayılmaz',EMK.calisilan(T('2019-3-4'),bugun,{E:{},izin:function(){return false}})===0);
  var v={dogum:'1980-1-1',basl:'2000-1-1',prim:100,bilgi:'2019-3-4',kos:[{yas:40,gun:200},{yas:45,gun:150}]};
  var dep={E:E1,izin:function(k){return k=='2019-3-6'},gunSay:function(d){var w=d.getDay();return w>0&&w<6}};
  var h=EMK.hesap(v,bugun,dep);
  t('Tahmini bugünkü prim günü = girilen + çalışılan',h.tahmin===102);
  t('Kalan prim günü ve yüzde',function(){var o=h.kos[0];return o.kalanGun===98&&o.gunYuz===51||JSON.stringify(o)});
  t('Kalan yaş yıl/ay/gün ve yüzde',function(){var o=h.kos[0];return o.kalanYas.y==0&&o.kalanYas.m==9&&o.kalanYas.d==24&&o.yasYuz>=96&&o.yasYuz<=99||JSON.stringify(o.kalanYas)+o.yasYuz});
  t('Hak kazanma tarihi: yaş ve günden sonra dolan',function(){var o=h.kos[0];return o.hak&&o.hak>=o.yasT&&o.hak>=o.gunT&&(+o.hak==+o.yasT||+o.hak==+o.gunT)});
  t('Prim koşulu önce dolarsa tarih yaş tarihi',function(){var o=h.kos[1];return o.kalanGun===48&&o.hak&&+o.hak==Math.max(+o.yasT,+o.gunT)});
  t('Gün koşulu doluysa kalan 0, tamam',function(){var o=EMK.hesap({dogum:'1950-1-1',prim:500,bilgi:'2019-3-4',kos:[{yas:60,gun:200}]},bugun,dep).kos[0];return o.kalanGun===0&&o.tamam});
  t('Boş form: hesap yok, koşul yok',function(){var r=EMK.hesap({},bugun,dep);return r.bos&&r.tahmin===null&&!r.kos.length});
  t('Eksik alan: kalan yaş için doğum yoksa null, çökmez',function(){var r=EMK.hesap({prim:10,bilgi:'2019-3-4',kos:[{yas:40,gun:20}]},bugun,dep);return r.bos&&r.kos[0].kalanYas===null&&r.kos[0].hak===null});
  t('Boşken kart "e-Devlet\'ten gir" der',function(){delete S.emeklilik;return /e-Devlet'ten gir/.test(EMK.ciz())});
  t('Değerler kullanıcıdan: boş formda hiçbir sayı dolu gelmez',function(){delete S.emeklilik;var h2=EMK.ciz();return !/value="[^"]+"/.test(h2.replace(/value=""/g,''))});
  t('Yarım yıl (0002) geçersiz, tam tarih geçerli, boş serbest',EMK.tarihGecerli('0002-03-16')===false&&EMK.tarihGecerli('0200-03-16')===false&&EMK.tarihGecerli('2009-03-16')===true&&EMK.tarihGecerli('')===true);
  t('Tarih kutuları yazarken kaydetmez (onchange yok, blur var)',function(){delete S.emeklilik;var h3=EMK.ciz(),m=h3.match(/<input id="emBasl"[^>]*>/);return m&&!/onchange/.test(m[0])&&/onblur/.test(m[0])||(m&&m[0])});
  t('Telefon özetinde aile.emk var (0.9.84), tüm alanlar',function(){S.emeklilik={dogum:'1980-1-1',prim:1,bilgi:'2019-3-4',kos:[{yas:1,gun:1}]};var e=(bulutOzet().aile||{}).emk;return e&&e.dogum=='1980-1-1'&&e.prim===1&&e.kos.length==1});
 }catch(e){t('Test çöktü',false,e.message)}finally{if(had)S.emeklilik=s0;else delete S.emeklilik}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__emkTest()}catch(e){y=[{n:'Emeklilik: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})()
