// Orvane 0.9.51 · Kilo ve Bant testleri (yalnız `electron . --smoke`). Durum geçici kurulur, sonunda eski haline döner; iz bırakmaz.
window.__kiloTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Kilo: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Kilo: '+n,ok:false,m:e.message})}}
 var y={a:S.orvA?JSON.stringify(S.orvA):null},toast0=window.toast,yen=ORV.yenile;
 try{
  window.toast=function(){};ORV.yenile=function(){};
  S.orvA={};OA.st();
  var g=OA.bugunKey(),d=function(n){var x=new Date(g+'T12:00');x.setDate(x.getDate()-n);return OT9.pad(x)},ileri=(function(){var x=new Date(g+'T12:00');x.setDate(x.getDate()+1);return OT9.pad(x)})();
 t('Menü: ayrı sayfa değil, Sağlık sayfasının bölümü; eski kilo kimliği Sağlık’ı açar',function(){var a=ORV.altBul('kilo');ORV.git0('kilo');var ok=!!a&&a.bolum==1&&!ORV.sayfalar.kilo&&ORV.aktif()=='saglik'&&!!document.getElementById('sg-kilo');ORV.git0('anasayfa');return ok});
  t('Boş durum: örnek kilo yok, iki sütun, boş grafik metni',function(){var h=KB.sayfa();return /Çağlar/.test(h)&&/Kübra/.test(h)&&(h.match(/İlk tartıyı yazınca/g)||[]).length==2&&(h.match(/Henüz tartı yok/g)||[]).length==2});
  t('ES_TUR beş yeni türü içerir',function(){return ['kilo_yaz','kilo_sil','kilo_hedef','bant_hedef','bant_yaz'].every(function(x){return OAI.ES_TUR[x]})});

  t('Kilo doğrulama: 30–300, ileri tarih ve geçersiz tarih reddedilir',function(){return !!KB.kiloYaz('cagla',g,'29').hata&&!!KB.kiloYaz('cagla',g,301).hata&&!!KB.kiloYaz('cagla',ileri,80).hata&&!!KB.kiloYaz('cagla','2026-02-31',80).hata&&!!KB.kiloYaz('baskasi',g,80).hata&&Object.keys(KB.st().kilo).length==0});
  KB.kiloYaz('cagla',d(3),'91,65');KB.kiloYaz('cagla',d(2),91.2);KB.kiloYaz('cagla',d(1),91.35);KB.kiloYaz('cagla',g,90);
  KB.hedefYaz('cagla','80');
  var H=KB.hesap('cagla');
  t('Tablo: günlük değişim, toplam değişim, hedefe kalan, durum',function(){var s=H.sat;return s.length==4&&s[0].g==null&&s[0].d=='b'&&s[1].g==-0.45&&s[1].d=='y'&&s[2].g==0.15&&s[2].d=='k'&&s[3].t==-1.65&&s[3].kal==10},function(){return JSON.stringify(H.sat)});
  t('İlerleme yüzdesi (verilen / başlangıçtan hedefe)',function(){return H.ilr==Math.round(1.65/11.65*1000)/10},function(){return H.ilr});
  t('Aynı gün yeniden yazılınca üzerine yazar',function(){KB.kiloYaz('cagla',g,89.9);return KB.hesap('cagla').son.kg==89.9&&KB.hesap('cagla').sat.length==4});
  t('Silme yalnız o satırı kaldırır',function(){KB.kiloSil('cagla',d(1));var s=KB.hesap('cagla').sat;return s.length==3&&!s.some(function(x){return x.k==d(1)})});

  t('Bant: sınırlar, ok ve hepsi 0 ise silinir',function(){KB.bantYaz('cagla',g,{dk:9999,km:'3,5',adim:-4,ok:1});var b=KB.st().bant[g+'|cagla'];var ok=b.dk==600&&b.km==3.5&&b.adim==0&&b.ok==1;KB.bantYaz('cagla',d(5),{dk:0});return ok&&!KB.st().bant[d(5)+'|cagla']});
  t('Bant serisi bugün dahil geriye sayar',function(){KB.bantYaz('cagla',d(1),{dk:30,ok:1});KB.bantYaz('cagla',d(2),{dk:30,ok:0});return KB.seri('cagla')==2});
  t('Bant hedefi kaydedilir',function(){KB.bantHedefYaz('cagla',{dk:'45',km:'4,2',adim:6000});var h=KB.st().bantHedef.cagla;return h.dk==45&&h.km==4.2&&h.adim==6000});

  // Telefon olayları
  bulutUygula({id:'kt1',tur:'kilo_yaz',ts:Date.now(),veri:{k:g,kim:'kubra',kg:70.5,s:'08:10'}});
  t('Çağlar’ın telefonu: kim her zaman cagla',function(){return KB.st().kilo[g+'|cagla'].kg==70.5&&!KB.st().kilo[g+'|kubra']});
  OAI.uygula({id:'kt2',tur:'kilo_yaz',ts:Date.now(),veri:{k:g,kim:'cagla',kg:68.2}},'es');
  OAI.uygula({id:'kt3',tur:'bant_yaz',ts:Date.now(),veri:{k:g,kim:'cagla',dk:20,km:1.5,adim:2500,ok:1}},'es');
  OAI.uygula({id:'kt4',tur:'bant_hedef',ts:Date.now(),veri:{kim:'cagla',dk:30}},'es');
  t('Eşin telefonu: kayıtlar kubra’ya yazılır, Çağlar’ınkine dokunulmaz',function(){var a=KB.st();return a.kilo[g+'|kubra'].kg==68.2&&a.kilo[g+'|cagla'].kg==70.5&&a.bant[g+'|kubra'].adim==2500&&a.bantHedef.kubra.dk==30&&a.bantHedef.cagla.dk==45});
  t('Geçersiz olay uygulanmaz',function(){return OAI.uygula({id:'kt5',tur:'kilo_yaz',ts:Date.now(),veri:{k:g,kg:5}},'es')===false&&KB.st().kilo[g+'|kubra'].kg==68.2});

  // Gizlilik
  var E=OAI.esOzet().aile;
  t('Eşin özeti (paylaşım kapalı): Çağlar’ın kilosu ve hedefi yok, bandından yalnız “yapıldı”',function(){var ck=Object.keys(E.kilo).filter(function(k){return /\|cagla$/.test(k)}),b=E.bant[g+'|cagla'];
   return ck.length==0&&E.kilo[g+'|kubra'].kg==68.2&&E.kiloHedef.cagla.hedef==null&&E.kiloHedef.cagla.paylas==0&&b&&b.ok==1&&b.dk==0&&b.km==0&&!E.bant[d(2)+'|cagla']&&!E.bantHedef.cagla&&E.bantHedef.kubra.dk==30},function(){return JSON.stringify(E.kilo)+JSON.stringify(E.bant)});
  OAI.uygula({id:'kt6',tur:'kilo_hedef',ts:Date.now(),veri:{kim:'cagla',hedef:62,paylas:0}},'es');
  var C=bulutOzet().aile;
  t('Çağlar’ın özeti: eş paylaşmıyorsa eşin kilosu ve hedefi gitmez',function(){return !Object.keys(C.kilo).some(function(k){return /\|kubra$/.test(k)})&&C.kiloHedef.kubra.hedef==null&&C.kiloHedef.cagla.hedef==80&&!!C.kilo[g+'|cagla']});
  KB.hedefYaz('cagla',undefined,1);
  t('Paylaşım açılınca eş Çağlar’ın kilosunu ve hedefini görür; hedef korunur',function(){var E2=OAI.esOzet().aile;return !!E2.kilo[g+'|cagla']&&E2.kiloHedef.cagla.hedef==80&&E2.kiloHedef.cagla.paylas==1&&KB.st().kiloHedef.cagla.hedef==80});
  t('Masaüstü ekranı dolu veride hatasız çizilir (grafik ve tablo)',function(){var h=KB.sayfa();return (h.match(/<svg class="kb-svg"/g)||[]).length==2&&/Başlangıç/.test(h)&&/✓ Yapıldı/.test(h)});
 }finally{window.toast=toast0;ORV.yenile=yen;if(y.a)S.orvA=JSON.parse(y.a);else delete S.orvA}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__kiloTest()}catch(e){y=[{n:'Kilo: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();

// Dış yollar, gerçek çağrılarla: hangisi çizerse çizsin yazılmakta olan giriş silinmez; kullanıcının kaydettiği form boşalır
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){
 var st=OA.st(),kop=function(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o))},yedek=kop(st),yS={bulut:kop(S.bulut),tema:kop(S.tema),temaOto:kop(S.temaOto),foto:kop(S.foto),fotoKarma:kop(S.fotoKarma)},
  api0=API,bl0=BL.st,yayin0=BL.yayin,bugun0=TODAY,sel0=sel,ai0=OC.aylikIsle,smoke0=INFO.smoke,g=OA.bugunKey(),ok=function(v){return Promise.resolve({ok:true,v:v})};
 var olay=function(id,kg,cep){var t=new Date().toISOString();return [{id:id,sira:1,kaynak:'telefon',tur:'kilo_yaz',ts:t,veri:{k:g,kg:kg,s:'08:00'}},{id:id+'c',sira:2,kaynak:'telefon',tur:cep,ts:t,veri:{id:'yok'}}]};
 var el=function(i){return document.getElementById(i)},kid,iz;
 var yaz=function(){ORV.git0('anasayfa');ORV.git0('saglik');var k=document.querySelector('#sg-kilo input[inputmode=decimal]');kid=k.id;el('ipAd').value='yarım';el('ipTk').value='haftaici';k.value='7';k.focus();iz=el('oaIlac')};
 var bak=function(ad){if(el('oaIlac')===iz)throw new Error(ad+': sayfa yeniden çizilmedi');if(el('ipAd').value!='yarım'||el('ipTk').value!='haftaici'||el(kid).value!='7'||document.activeElement!==el(kid))throw new Error(ad+': giriş/odak silindi ('+el('ipAd').value+'/'+el('ipTk').value+'/'+el(kid).value+')')};
 var yol=function(ad,f){return function(){yaz();return Promise.resolve(f()).then(function(){bak(ad)})}};
 API={bulut:{pull:function(){return ok(olay('kd1',81,'cep_sil'))},push:function(){return ok()},ailePull:function(){return ok(olay('kd2',62,'es_cep_sil'))},aileYayin:function(){return ok()}},
  foto:{kaydet:function(){return Promise.resolve({ok:true,ad:'deneme.jpg',veri:'data:image/jpeg;base64,AAAA'})}}};BL.st={eposta:'deneme'};
 var fk=ORV.fotoKaydet,ta=TEK.api;ORV.fotoKaydet=function(){return true};TEK.api=function(){return API};
 return [yol('bulut.js telefon turu',function(){return bulutTick(true)}),
  yol('orv-aile.js eş turu',function(){return OAI._tick1({sira:0,yayin:'',eposta:'deneme',hata:''})}),
  yol('orv-cep.js aylık zamanlayıcı',function(){OC.aylikIsle=function(){return [{k:'c',tutar:1}]};OC.zamanla();OC.aylikIsle=ai0}),
  yol('orv-telefon-ek.js fotoğraf',function(){return TEK.fotoGel({kim:'cagla',veri:'data:image/jpeg;base64,AAAA'},'f1')}),
  yol('v071.js gün dönümü',function(){TODAY='2000-01-01';INFO.smoke=false;try{gunKontrol()}finally{INFO.smoke=smoke0}}),
  yol('widget/sesli kayıt (orv-ses-kayit.js)',function(){var k=ORV.SES.coz('Kilomu 78 kaydet');ORV.SESY.eylem('kaydet',k.kart.id)}),
  yol('genel ORV.yenile',function(){ORV.yenile()}),
  function(){yaz();el('ipMk').value='1';el('ipSa').value='09:00';IP.kaydet();if(el('ipAd').value!=''||el('ipTk').value!='gun')throw new Error('kaydedilen ilaç formu boşalmadı');if(el(kid).value!='7')throw new Error('ilaç kaydı kilo girişini sildi')}
 ].reduce(function(p,f){return p.then(f)},Promise.resolve())
 .then(function(){return ''},function(e){return String(e&&e.message||e)}).then(function(m){API=api0;BL.st=bl0;BL.yayin=yayin0;TODAY=bugun0;sel=sel0;OC.aylikIsle=ai0;INFO.smoke=smoke0;ORV.fotoKaydet=fk;TEK.api=ta;
  Object.keys(st).forEach(function(k){delete st[k]});Object.assign(st,yedek);Object.keys(yS).forEach(function(k){if(yS[k]===undefined)delete S[k];else S[k]=yS[k]});ORV.git0('anasayfa');
  return x.concat([{n:'Sağlık (0.9.138): hiçbir dış yol yazılan girişi silmez; kaydedilen form boşalır',ok:!m,m:m}])})})}})();
