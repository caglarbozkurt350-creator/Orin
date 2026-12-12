// Orvane 0.9.65 · Ortak grafik hesapları, Kilo ve Bant Gece düzeni, Sağlık + İlaç planı birleşimi testleri (yalnız `electron . --smoke`, geçici veri klasöründe).
// Durum yedeklenir ve sonunda eski hâline döner; iz bırakmaz.
window.__grfTest=function(){var R=[];
 function t(n,c,m){try{var ok=typeof c=='function'?c():c;R.push({n:'Grafik: '+n,ok:!!ok,m:ok?'':String(typeof m=='function'?m():m||'beklenmeyen sonuç')})}catch(e){R.push({n:'Grafik: '+n,ok:false,m:e.message})}}
 var hadA='arayuz' in S,bkA=S.arayuz,a=OA.st(),hadK='kilo' in a,bkK=hadK?JSON.stringify(a.kilo):null,hadH='kiloHedef' in a,bkH=hadH?JSON.stringify(a.kiloHedef):null;
 var gk=function(o){var d=new Date();d.setDate(d.getDate()-o);return OA.gunKey(d)};
 try{
  [[69,81],[0,1],[74.3,76.1],[120,121.5],[0,2000]].forEach(function(p){t('Eksen '+p.join('–')+': adım 1/2/5\'in katı, değerler adımın katı, en çok 4 aralık',function(){var z=GRF.nice(p[0],p[1],4),m=z.step/Math.pow(10,Math.floor(Math.log10(z.step)+1e-9)),ok=[1,2,5].some(function(b){return Math.abs(m-b)<1e-6});
   return ok&&z.lo<=p[0]&&z.hi>=p[1]&&z.ticks.length<=5&&z.ticks.every(function(v){return Math.abs(v/z.step-Math.round(v/z.step))<1e-6})},function(){return JSON.stringify(GRF.nice(p[0],p[1],4))})});
  t('Eksen: 69/75/81 gibi değerler çıkmaz (69–81 → 65–85, adım 5)',function(){var z=GRF.nice(69,81,4);return z.lo==65&&z.hi==85&&z.step==5});
  var sat=[];for(var i=40;i>=0;i-=2)sat.push({k:gk(i),kg:Math.round((80-(40-i)*.1)*100)/100});
  t('Aralık süzme: 1A, 3A, Tümü',function(){var b=OA.bugunKey();return GRF.suz(sat,'1a',b).length<sat.length&&GRF.suz(sat,'3a',b).length==sat.length&&GRF.suz(sat,'tumu',b).length==sat.length});
  t('7 günlük ortalama: nokta sayısı aynı, ilk nokta kendisi, ortalama aralık içinde',function(){var o=GRF.ort7(sat);return o.length==sat.length&&o[0].kg==sat[0].kg&&o.every(function(x,i){return x.kg<=Math.max.apply(null,sat.slice(0,i+1).map(function(y){return y.kg}))+1e-9&&x.kg>=Math.min.apply(null,sat.slice(0,i+1).map(function(y){return y.kg}))-1e-9})});
  t('Hedefe tahmini tarih: azalan eğimde hedefe doğru, ~(76−70)/0.1 = 60 gün',function(){var T=GRF.tahmin(sat,70);return T&&T.durum=='gidiyor'&&T.gun>=55&&T.gun<=70},function(){return JSON.stringify(GRF.tahmin(sat,70))});
  t('Hedefe tahmini: yanlış yönde / 3\'ten az tartıda boş',function(){return GRF.tahmin(sat,90)===null&&GRF.tahmin(sat.slice(0,2),70)===null&&GRF.tahmin(sat,null)===null});
  t('Boş durum: 3\'ten az tartıda grafik yerine yazı',function(){return /Eğilim için en az 3 tartı/.test(GRF.cizgi({sat:sat.slice(0,2)}))&&/<svg/.test(GRF.cizgi({sat:sat}))});
  t('Grafik yüksekliği 160–200 px aralığında',function(){var m=/style="height:(\d+)px"/.exec(GRF.cizgi({sat:sat,h:180}));return m&&+m[1]>=160&&+m[1]<=200});
  // ortak özet: eksi sıfır ve tek tartı
  a.kilo=a.kilo||{};var key=function(k){return k+'|cagla'};
  a.kilo={};a.kilo[key(gk(0))]={kg:80,s:'',ts:1};
  t('Tek tartıda "Toplam verilen" yok (null → —)',function(){var z=KB.ozet('cagla');return z.n==1&&z.verilen===null});
  a.kilo[key(gk(1))]={kg:80,s:'',ts:1};
  t('Değişim sıfırken eksi sıfır yazılmaz',function(){var z=KB.ozet('cagla');return z.n==2&&!Object.is(z.verilen,-0)&&z.verilen===0&&!/−0,00|-0,00/.test(GRF.f2(z.verilen))});
  t('Kilo sayfası (Mevcut): −0,00 yok',function(){S.arayuz='mevcut';ORV.ydUygula();return !/[−-]0,00/.test(ORV.sayfalar.kilo.ciz())});
  t('Mevcut temada Kilo sayfası eski düzen (yg-kisi yok)',function(){return !/yg-kisi/.test(ORV.sayfalar.kilo.ciz())});
  S.arayuz='gece';ORV.ydUygula();
  t('Gece: Kilo sayfası yeni düzen + eski görünüm "Ayrıntılı görünüm" altında (özellik kaybı yok)',function(){var h=ORV.sayfalar.kilo.ciz();return /yg-kisi/.test(h)&&/Ortak ölçek/.test(h)&&/Tartıyı yaz/.test(h)&&/Geçmiş ·/.test(h)&&/Ayrıntılı görünüm/.test(h)&&/Yürüyüş bandı/.test(h)&&/Eşim kilomu görsün/.test(h)});
  t('Gece: geçmiş tablosu varsayılan kapalı (details open yok)',function(){return !/<details class="yg-gec" open/.test(ORV.sayfalar.kilo.ciz())});
  t('Gece: Sağlık menü etiketi "İlaç planı", şerit sırası İlaç · Sağlık · Kilo ve Bant',function(){var s=ORV.altBul('saglik'),L=ORV.grup('saglik');return s.ad=='İlaç planı'&&L&&L[0].id=='ilac'&&L[1].id=='saglik'&&L[1].kisa=='Sağlık'&&L.some(function(x){return x.id=='kilo'})},function(){return JSON.stringify((ORV.grup('saglik')||[]).map(function(x){return x.id+':'+x.kisa}))});
  t('Gece: menüden Sağlık, İlaç planına gider',function(){return ORV.git.__yg===1});
  S.arayuz='mevcut';ORV.ydUygula();
  t('Mevcut: Sağlık adı ve şerit sırası eski hâlinde',function(){var s=ORV.altBul('saglik'),L=ORV.grup('saglik');return s.ad=='Sağlık'&&L[0].id=='saglik'});
 }finally{if(hadK)a.kilo=JSON.parse(bkK);else delete a.kilo;if(hadH)a.kiloHedef=JSON.parse(bkH);else delete a.kiloHedef;
  if(hadA)S.arayuz=bkA;else delete S.arayuz;try{ORV.ydUygula();OA.kaydet&&0}catch(e){}}
 return R};
(function(){var a=window.__asyncTest;window.__asyncTest=function(){return (a?a():Promise.resolve([])).then(function(x){var y;try{y=window.__grfTest()}catch(e){y=[{n:'Grafik: test çöktü',ok:false,m:e.message}]}return x.concat(y)})}})();
