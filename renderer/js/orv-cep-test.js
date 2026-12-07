// Orvane 0.9.29 · Cep harçlığı düzenleme testleri (yalnız `electron . --smoke`). Durum geçici kurulur, sonunda eski haline döner; iz bırakmaz.
window.__cepTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Cep harçlığı: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Cep harçlığı: '+n,ok:false,m:e.message})}}
 var y={fn:S.finans?JSON.stringify(S.finans):null,a:S.orvA?JSON.stringify(S.orvA):null,br:S.bordro?JSON.stringify(S.bordro):null,dv:typeof BKD!='undefined'?BKD.DEVIR:null};
 var toast0=window.toast;
 function bak(k){var b=OA.st().bak[k];return b?b.t:null}
 function gelir(){return OA.ayToplam(OA.bugunKey().slice(0,7)).gelir}
 try{
  window.toast=function(){};if(typeof BKD!='undefined')BKD.DEVIR='2999-01';
  var now=Date.now()-5000;delete S.finans;S.bordro={aylar:[]};
  S.orvA={cep:{c:20,e:20,mod:'bakiye'},bak:{aile:{t:10000,ts:now,bts:now,kim:'test'},cagla:{t:1000,ts:now,bts:now,kim:'test'},kubra:{t:500,ts:now,bts:now,kim:'test'}},odeme:[],hareket:[]};OA.st();fnS();
  var bugun=OA.bugunKey(),ay=bugun.slice(0,7),y0=+ay.slice(0,4),m0=+ay.slice(5,7),gecen=(m0==1?(y0-1)+'-12':y0+'-'+String(m0-1).padStart(2,'0')),gelecek=(m0==12?(y0+1)+'-01':y0+'-'+String(m0+1).padStart(2,'0'));
  var g0=gelir();

  // 1) Aylık tutar
  var r=OC.aylikKaydet('c',ay,2000,'test');
  t('Bu ayın tutarı girilince cebe bir kez aktarılır; Aile Bütçesi ve gelir değişmez',function(){return r.ok&&bak('cagla')==3000&&bak('aile')==10000&&gelir()==g0},function(){return JSON.stringify([r,bak('cagla'),bak('aile'),gelir()])});
  OC.aylikIsle();OC.aylikIsle();
  t('İkinci açılışta tekrar aktarılmaz',function(){return bak('cagla')==3000});
  OC.aylikKaydet('c',ay,2500,'test');
  t('Bu ayın tutarı artınca yalnız fark aktarılır',function(){return bak('cagla')==3500&&bak('aile')==10000});
  OC.aylikKaydet('c',ay,1500,'test');
  t('Tutar düşünce fark Aile Bütçesine geri aktarılır',function(){return bak('cagla')==2500&&bak('aile')==10000&&gelir()==g0},function(){return bak('cagla')});
  t('Geçmiş ayın tutarı değiştirilemez',function(){return !!OC.aylikKaydet('c',gecen,9999,'test').hata&&OC.aylik('c',gecen)==null});
  OC.aylikKaydet('c',gelecek,1800,'test');
  t('Gelecek ayın tutarı şimdi aktarılmaz, o aydan geçerli',function(){return bak('cagla')==2500&&OC.aylik('c',ay)==1500&&OC.aylik('c',gelecek)==1800});
  var zk=OC.aylikKaydet('e',ay,700,'test',true);
  t('“Zaten eklendi” seçilirse ilk girişte aktarılmaz',function(){return zk.ok&&bak('kubra')==500});

  // 2) Düzelt / sil / geri al
  var h=GG.ekle({tur:'gider',kalem:'Cep harçlığı · Çağlar',tarih:bugun,not:'deneme',kisi:'cagla',kasa:'cagla',tutar:'100'});
  t('Hazırlık: cep harcaması cepten ve Aile Bütçesinden düşer',function(){return !!h&&bak('cagla')==2400&&bak('aile')==9900});
  var d=OC.duzelt(h.id,{tutar:'150',tarih:bugun,not:'deneme 2'},'test');
  t('Düzeltme farkı bakiyeye işlenir, eski değer notta',function(){var x=GG.bul(h.id);return d.ok&&bak('cagla')==2350&&bak('aile')==9850&&+x.tutar==150&&/\[eski: 100/.test(x.not)&&OC.aciklama(x)=='deneme 2'},function(){return JSON.stringify([d,bak('cagla'),GG.bul(h.id)])});
  var s=OC.sil(h.id,'test');
  t('Silinince bakiye geri eklenir, kayıt Silinenler’e gider',function(){return s.ok&&!GG.bul(h.id)&&bak('cagla')==2500&&bak('aile')==10000&&OC.silinenler('c').length==1});
  var gr=OC.geriAl(OC.silinenler('c')[0].id,'test');
  t('Geri alınca kayıt ve bakiye eski haline döner',function(){return gr.ok&&!!GG.bul(h.id)&&bak('cagla')==2350&&bak('aile')==9850&&OC.silinenler('c').length==0},function(){return JSON.stringify([gr,bak('cagla'),bak('aile')])});

  // 4) Aktarım
  var a1=OC.aktar('c','aile',350,'test');
  t('Cep → Aile Bütçesi: cep azalır, Aile Bütçesi toplamı değişmez',function(){return a1.ok&&bak('cagla')==2000&&bak('aile')==9850&&gelir()==g0});
  t('Cepte olandan fazlası aktarılamaz',function(){return !!OC.aktar('c','aile',99999,'test').hata&&bak('cagla')==2000});
  OC.aktar('c','cep',100,'test');
  t('Aile Bütçesi → cep tek kayıt',function(){return bak('cagla')==2100&&bak('aile')==9850&&OC.liste('c',ay).filter(function(x){return x.tur=='aktarim'}).length==2});

  // 3) Bakiye düzelt
  var bek=OA.bakBeklenen('cagla'),b1=OC.bakiye('c',bek-50,'test');
  t('Düşük bildirim: fark kayıt dışı harcama, gelir değişmez',function(){return b1.ok&&b1.kd==50&&bak('cagla')==bek-50&&gelir()==g0},function(){return JSON.stringify([bek,b1,bak('cagla'),gelir()])});
  var bek2=OA.bakBeklenen('cagla'),a0=bak('aile'),b2=OC.bakiye('c',bek2+80,'test');
  t('Yüksek bildirim: gelir yazılmaz, fark Aile → cep aktarımı',function(){return b2.ok&&b2.aktar==80&&bak('cagla')==bek2+80&&bak('aile')==a0&&gelir()==g0},function(){return JSON.stringify([b2,bak('cagla'),bak('aile'),a0,gelir(),g0])});

  // 5) Telefon olayları
  var k0=bak('kubra');
  OAI.uygula({id:'cep-t-es1',tur:'es_cep_aktar',veri:{yon:'aile',tutar:100},ts:Date.now()},'es');OAI.uygula({id:'cep-t-es1',tur:'es_cep_aktar',veri:{yon:'aile',tutar:100},ts:Date.now()},'es');
  t('Eşin aktarımı bir kez uygulanır',function(){return bak('kubra')==k0-100});
  t('Eş Çağlar’ın kaydını silemez',function(){OAI.uygula({id:'cep-t-es2',tur:'es_cep_sil',veri:{id:h.id},ts:Date.now()},'es');return !!GG.bul(h.id)});
  t('Eş Çağlar’ın olay türünü kullanamaz',function(){return OAI.uygula({id:'cep-t-es3',tur:'cep_aktar',veri:{yon:'cep',tutar:5},ts:Date.now()},'es')===false});
  bulutUygula({id:'cep-t-c1',tur:'cep_tutar',veri:{ay:gelecek,tutar:'1.900'},ts:Date.now()});
  t('Çağlar’ın telefonu aylık tutarı değiştirir',function(){return OC.aylik('c',gelecek)==1900});
  bulutUygula({id:'cep-t-c2',tur:'cep_duzelt',veri:{id:h.id,tutar:'120',tarih:bugun,not:'telefon'},ts:Date.now()});
  t('Çağlar’ın telefonu kendi harcamasını düzeltir',function(){return +GG.bul(h.id).tutar==120});
  t('Gelir hiçbir adımda artmadı',function(){return gelir()==g0});

  // Özet ve ekran
  var o=OAI.ortak().cepX;
  t('Telefona cep özeti gider (bakiye, aylık, hareket, plan)',function(){return o&&o.c.bak==bak('cagla')&&o.c.aylik==1500&&o.c.h.length>0&&o.c.plan.length==1&&o.e.aylik==700},function(){return JSON.stringify(o)});
  t('Masaüstü ekranı açılır',function(){OC.ac('c');var ov=document.getElementById('ov'),ok=ov&&/Cep hareketleri/.test(ov.innerHTML);OC.tutarDlg('c');OC.aktarDlg('e');OC.duzeltDlg(h.id);OC.silOnay(h.id);if(typeof cfNo=='function')cfNo();return ok});
 }catch(e){t('test',false,e.stack)}
 finally{window.toast=toast0;if(typeof BKD!='undefined')BKD.DEVIR=y.dv;if(y.a)S.orvA=JSON.parse(y.a);else delete S.orvA;if(y.fn)S.finans=JSON.parse(y.fn);else delete S.finans;if(y.br)S.bordro=JSON.parse(y.br);else delete S.bordro}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__cepTest()}catch(e){y=[{n:'Cep harçlığı: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
