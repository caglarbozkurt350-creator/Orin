// Orvane 0.9.84 · Telefon eşitleme eklerinin testleri (yalnız `electron . --smoke`). Uydurma değer yalnız bellekte; durum sonunda geri konur.
window.__telEkTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Telefon ek: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Telefon ek: '+n,ok:false,m:e.message})}}
 var s0={e:S.emeklilik,g:S.sigortalar,f:S.foto,k:S.fotoKarma},c0=TEK.c,toast0=window.toast,acik=[];
 try{
  window.toast=function(){};
  TEK.c={foto:{},belge:{klasorler:[{ad:'Fatura',say:1}],dosyalar:[{k:'Fatura',ad:'a.pdf',boyut:10,ts:1}]}};
  S.emeklilik={dogum:'1980-1-1',basl:'2000-1-1',prim:100,bilgi:'2019-3-4',kos:[{yas:60,gun:5000}]};
  S.sigortalar=[{id:'x1',tur:'Hayat',urun:'ornek',no:'N-1',bit:'2999-1-1',prim:5,belge:[]}];
  var oz=bulutOzet(),a=oz.aile||{};
  t('Özette emk: ham alanlar ve hesap',a.emk&&a.emk.dogum=='1980-1-1'&&a.emk.prim===100&&a.emk.hes.length==1&&a.emk.kos.length==1);
  t('Özette sig: kayıt tüm alanlarıyla + kalan gün',a.sig&&a.sig.length==1&&a.sig[0].no=='N-1'&&a.sig[0].prim===5&&a.sig[0].kalan>0);
  t('Özette belge: klasör ve dosya adları, yol yok',a.belge&&a.belge.dosyalar[0].ad=='a.pdf'&&!/yol/.test(JSON.stringify(a.belge)));
  t('Özette foto alanı nesne (boş olabilir)',a.foto&&typeof a.foto=='object');
  t('Karma aynı girdiye aynı, farklıya farklı',TEK.karma('abc')==TEK.karma('abc')&&TEK.karma('abc')!=TEK.karma('abd'));
  // belge açma
  TEK.api=function(){return {belge:{ac:function(o){acik.push(o.klasor+"/"+o.ad)}}}};
  var yeni=Date.now();
  bulutUygula({id:'b1',tur:'belge_ac_iste',ts:yeni,veri:{klasor:'Fatura',ad:'a.pdf'}});bulutUygula({id:'b1',tur:'belge_ac_iste',ts:yeni,veri:{klasor:'Fatura',ad:'a.pdf'}});
  t('belge_ac_iste dosyayı açar, aynı olay ikinci kez açmaz',acik.length==1&&acik[0]=='Fatura/a.pdf',function(){return JSON.stringify(acik)});
  bulutUygula({id:'b2',tur:'belge_ac_iste',ts:yeni,veri:{klasor:'Bordro',ad:'x.pdf'}});bulutUygula({id:'b3',tur:'belge_ac_iste',ts:yeni,veri:{klasor:'Fatura',ad:'kotu.exe'}});
  bulutUygula({id:'b4',tur:'belge_ac_iste',ts:yeni,veri:{klasor:'Fatura',ad:'../x.pdf'}});bulutUygula({id:'b5',tur:'belge_ac_iste',ts:yeni-600000,veri:{klasor:'Fatura',ad:'eski.pdf'}});
  t('Bordro klasörü, çalıştırılabilir dosya, yol kaçışı ve eski istek açılmaz',acik.length==1,function(){return JSON.stringify(acik)});
  // foto olayı: geçersiz veri yok sayılır, aynı karma kopyalanmaz
  var kayit=0;TEK.api=function(){return {foto:{kaydet:function(){kayit++;return Promise.resolve({ok:false})}}}};
  var jpg='data:image/jpeg;base64,/9j/AAAA',h=TEK.karma(jpg);
  TEK.fotoGel({kim:'cagla',veri:'data:text/html;base64,AAAA'});TEK.fotoGel({kim:'baska',veri:jpg});
  t('Geçersiz foto olayı (tür, kişi) işlenmez',kayit==0);
  S.foto={cagla:'cagla-1234567890123.jpg'};S.fotoKarma={cagla:{ad:'cagla-1234567890123.jpg',h:h}};
  TEK.fotoGel({kim:'cagla',veri:jpg});
  t('Aynı karma zaten varsa fotoğraf yeniden yazılmaz',kayit==0);
  TEK.fotoGel({kim:'cagla',veri:jpg+'B'});
  t('Farklı fotoğraf kaydedilmeye gönderilir',kayit==1);
  TEK.c.foto.cagla={ad:'cagla-1234567890123.jpg',v:jpg};
  t('Özette foto: karma telefondan gelenle aynı',function(){var f=bulutOzet().aile.foto;return f.cagla&&f.cagla.h==h&&f.cagla.v==jpg});
 }catch(e){R.push({n:'Telefon ek: test çöktü',ok:false,m:e.message+' '+(e.stack||'').split('\n')[1]})}
 finally{window.toast=toast0;delete TEK.api;TEK.c=c0;if(s0.e===undefined)delete S.emeklilik;else S.emeklilik=s0.e;if(s0.g===undefined)delete S.sigortalar;else S.sigortalar=s0.g;if(s0.f===undefined)delete S.foto;else S.foto=s0.f;if(s0.k===undefined)delete S.fotoKarma;else S.fotoKarma=s0.k}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__telEkTest()}catch(e){y=[{n:'Telefon ek: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
