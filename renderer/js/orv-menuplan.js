// ========================================================================
// MENÜ PLANLAYICI (0.8.4) — Ailem › Menü & Market › Menü Planlayıcı
// Kişi sayısı, günlük kalori hedefi, öğünler, bütçe, beslenme tarzı ve dolaptaki malzemelere göre 7 günlük menü
// ve otomatik alışveriş listesi. İnternet ve yapay zekâ gerektirmez: yerel tarif listesiyle çalışır.
// Veri: S.orvA.mplan (ayarlar + plan). Menüye aktar → S.orvA.menu; Market listesine ekle → S.orvA.market.
// ========================================================================
var MP={};
// Hazır tarifler, seçim algoritması ve alışveriş toplamı: orv-menuplan-hesap.js (telefonla ortak)
var MH=OrvMenuPlan;
['TARIF','DOLAP','OGUN','BUTCE','TARZ','GUN','GRUP','rng','kip','miktar'].forEach(function(k){MP[k]=MH[k]});
MP.st=function(){var a=OA.st();if(!a.mplan)a.mplan=MH.varsayilan();var m=a.mplan;m.og=m.og||{};m.dolap=m.dolap||{};m.alindi=m.alindi||{};return m};
MP.ui={tab:'mm',ok:'',er:''};
// 0.9.149: tek bulma işlevi — hazır tarif sıra numarasıyla, kullanıcı tarifi "t:<id>" ile
MP.kullanici=function(){return typeof TR=='undefined'?[]:TR.liste()};
MP.bul=function(k){return MH.bul(k,MP.kullanici())};
MP.tumTarif=function(){return MH.tumTarif(MP.kullanici())};
MP.ogunler=function(){return MH.ogunler(MP.st())};
MP.pay=function(){return MH.pay(MP.st())};
MP.olustur=function(){var m=MP.st();if(!MP.ogunler().length){MP.ui.er='En az bir öğün seç';MP.ui.ok='';ORV.yenile();return false}
 m.tohum=(m.tohum||1)+1;m.plan=MH.olustur(m,MP.tumTarif(),MH.rng(m.tohum*7919));m.alindi={};MP.ui.er='';MP.ui.ok='7 günlük menü hazır · alışveriş listesi aşağıda';OA.kaydet();ORV.yenile();
 setTimeout(function(){var e=document.getElementById('mpSonuc');if(e&&e.scrollIntoView)e.scrollIntoView({behavior:'smooth',block:'start'})},60);return true};
MP.degistir=function(k){var m=MP.st(),y=MH.degistir(m,k,MP.tumTarif(),MH.rng((m.tohum||1)*31+Date.now()%9973));if(y==null)return;m.plan[k]=y;OA.kaydet();ORV.yenile()};
// Alışveriş listesi: kişi sayısıyla çarpılır, birim bazında toplanır; dolaptakiler ayrı gösterilir
MP.liste=function(){return MH.liste(MP.st(),MP.bul)};
MP.sec=function(alan,v){var m=MP.st();if(alan=='og')m.og[v]=m.og[v]?0:1;else if(alan=='dolap'){if(m.dolap[v])delete m.dolap[v];else m.dolap[v]=1}else m[alan]=v;MP.ui.er='';OA.kaydet();ORV.yenile()};
MP.kcal=function(v){var m=MP.st();m.kcal=MH.kcalKirp(v);var e=document.getElementById('mpKcalV');if(e)e.textContent=BR.fmt(m.kcal,0)+' kcal';var k=document.getElementById('mpKip');if(k){var p=MP.kip(m.kcal);k.textContent=p[1]+' '+p[0]}var d=document.getElementById('mpDag');if(d)d.innerHTML=MP.dagilim();clearTimeout(MP._kt);MP._kt=setTimeout(function(){OA.kaydet()},300)};
MP.dagilim=function(){var p=MP.pay();return MP.ogunler().map(function(o){return '<span class="mp-dg"><span>'+o[1]+'</span><b>~'+p[o[0]]+' kcal</b></span>'}).join('')||'<span class="oa-sub">Öğün seçilmedi</span>'};
MP.tik=function(id){var m=MP.st();if(m.alindi[id])delete m.alindi[id];else m.alindi[id]=1;OA.kaydet();ORV.yenile()};
MP.marketeEkle=function(){var a=OA.st(),m=MP.st(),adlar=a.market.map(function(x){return x.ad}),n=0;
 MH.eklenecek(MP.liste(),m.alindi,adlar).forEach(function(x){var mik=MH.miktar(x),ad=x.ad+(mik?' · '+mik:'');a.market.push({id:uid(),ad:ad.slice(0,60),al:false});n++});
 OA.kaydet();MP.ui.er='';MP.ui.ok=n?n+' madde market listesine eklendi':'Eklenecek yeni madde yok (zaten listede ya da dolapta)';ORV.yenile();return n};
MP.menuyeAktar=function(){var a=OA.st(),m=MP.st(),n=0;if(!m.plan)return 0;var O=MH.menuOgunleri(m.plan,MP.bul);Object.keys(O).forEach(function(k){a.menu[k]=O[k];n++});
 OA.kaydet();MP.ui.er='';MP.ui.ok=n?'Haftalık menüye '+n+' öğün aktarıldı (Menü ve Market › Haftalık şablon)':'Aktarılacak öğle/akşam yemeği yok';ORV.yenile();return n};
MP.tabH=function(){return '<div class="mp-tabs"><div class="oa-tabs" role="tablist" aria-label="Menü & Market">'+[['mm','Menü ve Market'],['tarif','Tariflerim'],['plan','🪄 Menü Planlayıcı']].map(function(x){var on=MP.ui.tab==x[0];return '<button type="button" role="tab" aria-selected="'+on+'" class="mp-tab'+(on?' on':'')+'" onclick="MP.sekme(\''+x[0]+'\')">'+esc(x[1])+'</button>'}).join('')+'</div></div>'};
MP.sekme=function(t){MP.ui.tab=t;MP.ui.ok='';MP.ui.er='';ORV.yenile()};
MP.bolum=function(ikon,baslik,ic){return '<div class="mp-bl"><div class="mp-bh"><span aria-hidden="true">'+ikon+'</span>'+baslik+'</div>'+ic+'</div>'};
MP.secim=function(alan,deger,aktif,ic,sinif){return '<button type="button" class="mp-sc'+(sinif?' '+sinif:'')+(aktif?' on':'')+'" aria-pressed="'+(aktif?'true':'false')+'" onclick="MP.sec(\''+alan+'\','+(typeof deger=='number'?deger:'\''+jq(deger)+'\'')+')">'+ic+'</button>'};
MP.form=function(){var m=MP.st(),kp=MP.kip(m.kcal),y=(m.kcal-1200)/28;
 return '<section class="mp-form">'+
  MP.bolum('👤','KAÇ KİŞİLİK?','<div class="mp-r4">'+[1,2,3,4].map(function(n){return MP.secim('kisi',n,m.kisi==n,n+' Kişilik')}).join('')+'</div>')+
  MP.bolum('🔥','GÜNLÜK KALORİ HEDEFİ','<div class="mp-kc"><div class="mp-kh"><span id="mpKip">'+kp[1]+' '+kp[0]+'</span><b id="mpKcalV">'+BR.fmt(m.kcal,0)+' kcal</b></div><input type="range" class="mp-rng" min="1200" max="4000" step="50" value="'+m.kcal+'" aria-label="Günlük kalori hedefi" oninput="MP.kcal(this.value)" style="--y:'+y+'%"><div class="mp-ol"><span>1.200</span><span>2.000</span><span>3.000</span><span>4.000</span></div><div class="mp-dgs" id="mpDag">'+MP.dagilim()+'</div></div>')+
  MP.bolum('🍽️','HANGİ ÖĞÜNLERİ İSTİYORSUNUZ?','<div class="mp-r2">'+MP.OGUN.map(function(o){return MP.secim('og',o[0],!!m.og[o[0]],'<span>'+o[2]+' '+o[1]+'</span>'+(m.og[o[0]]?'<i>✓</i>':''),'g')}).join('')+'</div>')+
  MP.bolum('💳','BÜTÇE SEGMENTİ','<div class="mp-r3">'+MP.BUTCE.map(function(b){return MP.secim('butce',b[0],m.butce==b[0],b[2]+' '+b[1],'k')}).join('')+'</div>')+
  MP.bolum('🥗','BESLENME TARZI','<div class="mp-r2">'+MP.TARZ.map(function(t){return MP.secim('tarz',t[0],m.tarz==t[0],t[2]+' '+t[1],'g')}).join('')+'</div>')+
  MP.bolum('🍏','DOLABIMDA NE VAR?','<div class="mp-chips">'+MP.DOLAP.map(function(d){return MP.secim('dolap',d[0],!!m.dolap[d[0]],d[1]+' '+d[0],'c')}).join('')+'</div><span class="oa-sub">Seçtiğin malzemeleri kullanan tarifler öne çıkar; bunlar alışveriş listesine eklenmez.</span>')+
  (MP.ui.er?'<div class="ob-uy" role="alert">'+esc(MP.ui.er)+'</div>':'')+
  '<button type="button" class="mp-go" onclick="MP.olustur()">🪄 Haftalık Planımı Oluştur</button></section>'};
MP.sonuc=function(){var m=MP.st();if(!m.plan)return '';var L=MH.planOgunleri(m),pay=m.kcal,lst=MP.liste();
 var tablo='<div class="mp-plan" style="grid-template-columns:110px repeat('+L.length+',minmax(150px,1fr)) 92px"><span></span>'+L.map(function(o){return '<span class="mp-ph">'+o[2]+' '+o[1]+'</span>'}).join('')+'<span class="mp-ph">Toplam</span>';
 for(var g=0;g<7;g++){var top=0;tablo+='<span class="mp-gn">'+MP.GUN[g]+'</span>'+L.map(function(o){var k=g+'-'+o[0],r=MP.bul(m.plan[k]);if(!r)return '<span class="mp-hc bos">—</span>';top+=r.kcal||0;var dl=r.mz.filter(function(z){return m.dolap[z.ad]}).length;
   return '<span class="mp-hc"><b>'+esc(r.ad)+'</b><span class="oa-sub">'+(r.kcal||'—')+' kcal'+(r.b?' · '+'₺₺₺'.slice(0,r.b):'')+(dl?' · <span class="mp-dl">dolaptan '+dl+'</span>':'')+'</span><button type="button" class="br-ib mp-sw" onclick="MP.degistir(\''+k+'\')" aria-label="'+MP.GUN[g]+' '+o[1]+' yemeğini değiştir" title="Değiştir">↻</button></span>'}).join('');
  var fark=top-pay,renk=Math.abs(fark)<=pay*0.12?'#6be585':fark<0?'#f5a524':'#f87171';tablo+='<span class="mp-tp" style="color:'+renk+'"><b>'+BR.fmt(top,0)+'</b><span class="oa-sub">/ '+BR.fmt(pay,0)+'</span></span>'}
 tablo+='</div>';
 var gruplar={};lst.forEach(function(x){(gruplar[x.grup]=gruplar[x.grup]||[]).push(x)});var sira=MP.GRUP.map(function(g){return g[0]}).concat(['Diğer']),kalan=lst.filter(function(x){return !x.dolap&&!m.alindi[x.id]}).length;
 var liste=sira.filter(function(g){return gruplar[g]}).map(function(g){return '<div class="mp-lg"><div class="mp-lgh">'+esc(g)+'</div>'+gruplar[g].map(function(x){var al=!!m.alindi[x.id];return x.dolap?'<div class="mp-li dolap"><span class="mp-ck">🏠</span><span class="mp-lt">'+esc(x.ad)+'</span><span class="oa-sub">dolapta var</span></div>':
   '<button type="button" class="mp-li'+(al?' al':'')+'" onclick="MP.tik(\''+jq(x.id)+'\')" aria-pressed="'+(al?'true':'false')+'"><span class="mp-ck">'+(al?'✓':'')+'</span><span class="mp-lt">'+esc(x.ad)+'</span><b>'+esc(MP.miktar(x))+'</b></button>'}).join('')+'</div>'}).join('');
 return '<div id="mpSonuc" class="mp-sonuc">'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#7cf096,#16a34a)','takvim'),'7 Günlük Menü',OA.kp(m.kisi+' kişilik · '+BR.fmt(m.kcal,0)+' kcal/gün','n')),
   '<div class="mp-pw">'+tablo+'</div><div class="ob-satir" style="flex-wrap:wrap;gap:8px"><button type="button" class="oa-btn sm" onclick="MP.menuyeAktar()">Haftalık menüye aktar</button><button type="button" class="oa-btn ghost sm" onclick="MP.olustur()">↻ Yeniden oluştur</button><span class="oa-sub">Kalori değerleri yaklaşıktır; kişi başı bir porsiyon içindir.</span></div>',0)+
  OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','sepet'),'Alışveriş Listesi',OA.kp(kalan+' kaldı','n')),'<div class="mp-lw">'+liste+'</div><div class="ob-satir" style="flex-wrap:wrap;gap:8px"><button type="button" class="oa-btn sm" onclick="MP.marketeEkle()">Market listesine ekle</button><span class="oa-sub">'+m.kisi+' kişi için 7 günün toplamı. Dolaptakiler ve işaretlenenler eklenmez.</span></div>',.06)+'</div>'};
MP.sayfa=function(){return '<div class="mp-pg">'+(MP.ui.ok?'<span class="ob-ok" role="status">'+esc(MP.ui.ok)+'</span>':'')+'<div class="mp-hero"><b>Haftalık planın, akıllı alışverişin.</b><span class="oa-sub">Kişi sayısına, bütçene ve beslenme tarzına uygun 7 günlük menü; otomatik alışveriş listesi. İnternet gerekmez.</span></div>'+MP.form()+MP.sonuc()+
 '<div class="mp-ozellik">'+[['📅','7 Günlük Plan'],['🛒','Otomatik Alışveriş Listesi'],['🔥','Kalori Takibi'],['💰','Bütçeye Göre Menü']].map(function(x){return '<span><i aria-hidden="true">'+x[0]+'</i>'+x[1]+'</span>'}).join('')+'</div></div>'};
