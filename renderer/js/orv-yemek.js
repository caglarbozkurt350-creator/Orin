// ========================================================================
// YEMEK & MARKET (0.9.50) — Ailem › Menü & Market › Aylık menü · Haftalık market
// Aylık menü: S.orvA.menu içinde "YYYY-AA-GG-ogle|aksam" anahtarları (haftalık şablon "0-6-ogle|aksam" aynen kalır).
// Haftalık market: S.orvA.market maddelerine isteğe bağlı gun (YYYY-AA-GG), kat (et·sut·sebze·temel·diger), mk (miktar).
// Öneri → onay: S.orvA.menuOneri yalnız bu bilgisayarda bekler; onaylanınca menüye yazılır. Onaysız öneri telefona/buluta gitmez.
// Beslenme notları: S.orvA.beslenme (masaüstünde düzenlenir, telefona özetle salt okunur gider). Program yemek uydurmaz.
// ========================================================================
var YM={ui:{ay:0,hf:0}};
YM.KAT=[['et','Et / Tavuk','#ff5b37'],['sut','Süt ürünleri','#6aa7ff'],['sebze','Sebze ve yeşillik','#3ecf5a'],['temel','Temel ürünler','#ffb020'],['diger','Diğer','#a9a9b0']];
YM.KATS={et:1,sut:1,sebze:1,temel:1,diger:1};
YM.AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
YM.GK=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];YM.GT=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
YM.POR=[['tavuk','Tavuk göğsü'],['balik','Balık'],['et','Kırmızı et'],['karb','Bulgur / kurubaklagil'],['salata','Salata']];
YM.p2=function(n){return (n<10?'0':'')+n};
YM.k=function(d){return d.getFullYear()+'-'+YM.p2(d.getMonth()+1)+'-'+YM.p2(d.getDate())};
YM.gi=function(d){return (d.getDay()+6)%7}; // 0 = Pazartesi (haftalık şablonla aynı)
YM.tarih=function(k){var p=k.split('-');return new Date(+p[0],+p[1]-1,+p[2])};
YM.st=function(){var a=OA.st();a.menuOneri=a.menuOneri||{};if(!a.beslenme)a.beslenme={not:'',dikkat:[],por:{},su:0};var b=a.beslenme;b.dikkat=b.dikkat||[];b.por=b.por||{};return a};
/** Madde adından kategori ön seçimi (Menü Planlayıcı MP.GRUP eşlemesi + temel ürünler) */
YM.tahmin=function(ad){ad=String(ad||'');var K=['et','sut','sebze','temel'],G=(typeof MP!='undefined'&&MP.GRUP)||[];
 for(var i=0;i<G.length&&i<4;i++)if(G[i][1].test(ad))return K[i];
 return /Ekmek|Yağ|Tuz|Şeker|Salça|Sirke|Baharat|Çay|Kahve|Pirinç|Bulgur|Makarna|Un\b/i.test(ad)?'temel':'diger'};
YM.katAd=function(k){var x=YM.KAT.filter(function(z){return z[0]==k})[0];return x?x[1]:'Diğer'};
YM.hafta=function(){var t=new Date(),pz=new Date(t.getFullYear(),t.getMonth(),t.getDate()-YM.gi(t)+YM.ui.hf*7),L=[];for(var i=0;i<7;i++)L.push(new Date(pz.getFullYear(),pz.getMonth(),pz.getDate()+i));return L};
YM.sekerOrt=function(){var a=OA.st(),s=a.seker||{},sin=YM.k(new Date(Date.now()-30*864e5)),n=0,top=0;Object.keys(s).forEach(function(k){if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&k>=sin&&+s[k]>0){n++;top+=+s[k]}});return n?{ort:Math.round(top/n),n:n}:null};
YM.dolu=function(){var a=OA.st();return a.market.length>0||Object.keys(a.menu).length>0};

// ---------------- AYLIK MENÜ ----------------
YM.ayBilgi=function(){var t=new Date(),d=new Date(t.getFullYear(),t.getMonth()+YM.ui.ay,1);return{y:d.getFullYear(),m:d.getMonth(),son:new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),on:YM.k(d).slice(0,8)}};
YM.oneriSay=function(on){var o=YM.st().menuOneri;return Object.keys(o).filter(function(k){return k.indexOf(on)===0}).length};
YM.hucreH=function(d,og){var a=YM.st(),k=YM.k(d)+'-'+og,v=a.menu[k],o=a.menuOneri[k],s=a.menu[YM.gi(d)+'-'+og],ad=(og=='ogle'?'öğle':'akşam');
 var cls=v?' dolu':o?' oneri':'',ic=v?esc(v):o?esc(o)+'<small>öneri</small>':s?'<i>'+esc(s)+'</i>':'—';
 return '<td><button type="button" class="ym-c'+cls+'" onclick="YM.hucre(\''+k+'\')" aria-label="'+d.getDate()+' '+YM.AY[d.getMonth()]+' '+ad+': '+esc(v||(o?'öneri '+o:'boş'))+'">'+ic+'</button></td>'};
YM.tabloH=function(B,a1,a2){var bg=YM.k(new Date()),h='<table class="ym-t"><thead><tr><th>Gün</th><th>İşyeri öğle</th><th>Akşam</th></tr></thead><tbody>';
 for(var g=a1;g<=a2;g++){var d=new Date(B.y,B.m,g);h+='<tr'+(YM.k(d)==bg?' class="bugun"':'')+'><td class="ym-g"><b>'+g+'</b><small>'+YM.GK[YM.gi(d)]+'</small></td>'+YM.hucreH(d,'ogle')+YM.hucreH(d,'aksam')+'</tr>'}
 return h+'</tbody></table>'};
YM.yanH=function(){var a=YM.st(),b=a.beslenme,so=YM.sekerOrt(),duz='<button type="button" class="oa-btn ghost sm" onclick="YM.besDlg()">Düzenle</button>';
 var sek='<div class="ym-not"><b>Şeker notu</b><span class="oa-sub">Son 30 gün sabah şekeri ortalaması (Sağlık kayıtları)</span><b class="oa-num">'+(so?so.ort+' <small>mg/dL · '+so.n+' ölçüm</small>':'— <small>mg/dL</small>')+'</b>'+(b.not?'<span class="ym-pre">'+esc(b.not)+'</span>':'<span class="oa-sub">Not yazılmadı.</span>')+'</div>';
 var dk=OA.kart(OA.hd('','Akşam dikkat maddeleri',duz),b.dikkat.length?'<ul class="ym-ck">'+b.dikkat.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'<span class="oa-sub">Madde eklenmedi.</span>');
 var tb=OA.kart(OA.hd('','Tabak düzeni (akşam)'),'<div class="ym-tabak"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50 L50 8 A42 42 0 0 0 50 92 Z" fill="#3ecf5a" opacity=".8"/><path d="M50 50 L50 8 A42 42 0 0 1 92 50 Z" fill="#ff5b37" opacity=".8"/><path d="M50 50 L92 50 A42 42 0 0 1 50 92 Z" fill="#ffb020" opacity=".8"/></svg><div class="ym-lej"><span><i style="background:#3ecf5a"></i>%50 sebze</span><span><i style="background:#ff5b37"></i>%25 protein</span><span><i style="background:#ffb020"></i>%25 karbonhidrat</span></div></div>');
 var pr=OA.kart(OA.hd('','Porsiyon önerisi',duz),'<div class="ym-por">'+YM.POR.map(function(p){return '<span>'+p[1]+'</span><b>'+(b.por[p[0]]?esc(b.por[p[0]]):'—')+'</b>'}).join('')+'</div>');
 var su=+b.su||0,bar=su?Math.round(su/0.25):8;
 var sk=OA.kart(OA.hd('','Su hedefi',OA.kp(su?su.toLocaleString('tr-TR')+' L / gün':'— L / gün','n')),'<div class="ym-su'+(su?' on':'')+'" aria-hidden="true">'+new Array(Math.min(bar,24)+1).join('<i></i>')+'</div><span class="oa-sub">'+(su?bar+' bardak (250 ml)':'Hedef girilmedi.')+'</span>');
 return '<div class="ym-yan">'+sek+dk+tb+pr+sk+'</div>'};
YM.aySayfa=function(){var B=YM.ayBilgi(),n=YM.oneriSay(B.on),yar=Math.ceil(B.son/2);
 var bant=n?'<div class="ym-bant" role="status"><span><b>'+n+' öğün</b> öneri onay bekliyor. Öneriler kesik çizgiyle gösterilir; onaylanmadan menüye girmez. Tek tek onaylamak için hücreye tıkla.</span><span style="flex:1"></span><button type="button" class="oa-btn sm" onclick="YM.onayHepsi()">Hepsini onayla</button><button type="button" class="oa-btn ghost sm" onclick="YM.vazgec()">Vazgeç</button></div>':'';
 var bas=OA.hd(OA.ico('linear-gradient(160deg,#fda4af,#e11d48)','liste'),YM.AY[B.m]+' '+B.y,'<span style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="oa-btn ghost sm" onclick="YM.ayGit(-1)" aria-label="Önceki ay">‹</button><button type="button" class="oa-btn ghost sm" onclick="YM.ayGit(1)" aria-label="Sonraki ay">›</button><button type="button" class="oa-btn ghost sm" onclick="YM.doldur()">Haftalık menüden öner</button></span>');
 return bant+'<div class="ym-ayl">'+OA.kart(bas,'<span class="oa-sub">İşyeri öğle yemeği · Akşam yemeği. Boş hücrede haftalık menü soluk görünür; hücreye tıkla, yemeği yaz.</span><div class="ym-tablo">'+YM.tabloH(B,1,yar)+YM.tabloH(B,yar+1,B.son)+'</div>')+YM.yanH()+'</div>'};
YM.ayGit=function(n){YM.ui.ay+=n;ORV.yenile()};
YM.doldur=function(){var a=YM.st(),B=YM.ayBilgi(),n=0;for(var g=1;g<=B.son;g++){var d=new Date(B.y,B.m,g);['ogle','aksam'].forEach(function(og){var k=YM.k(d)+'-'+og,s=a.menu[YM.gi(d)+'-'+og];if(s&&!a.menu[k]&&!a.menuOneri[k]){a.menuOneri[k]=s;n++}})}
 if(!n){toast(Object.keys(a.menu).some(function(k){return /^[0-6]-/.test(k)})?'Önerilecek boş gün yok':'Haftalık menü boş; önce Menü & Liste sekmesinde haftalık menüyü yaz');return}OA.kaydet();toast(n+' öğün öneri olarak eklendi; onayla ya da vazgeç');ORV.yenile()};
YM.onayHepsi=function(){var a=YM.st(),on=YM.ayBilgi().on,n=0;Object.keys(a.menuOneri).forEach(function(k){if(k.indexOf(on)!==0)return;if(!a.menu[k]){a.menu[k]=String(a.menuOneri[k]).slice(0,60);n++}delete a.menuOneri[k]});OA.kaydet();OA.telefonaGonder();toast(n+' öğün menüye yazıldı');ORV.yenile()};
YM.vazgec=function(){var a=YM.st(),on=YM.ayBilgi().on;Object.keys(a.menuOneri).forEach(function(k){if(k.indexOf(on)===0)delete a.menuOneri[k]});OA.kaydet();ORV.yenile()};
YM.hucre=function(k){var a=YM.st(),d=YM.tarih(k.slice(0,10)),og=k.slice(11),v=a.menu[k],o=a.menuOneri[k];
 OA.dlg('<h3>'+d.getDate()+' '+YM.AY[d.getMonth()]+' '+YM.GT[YM.gi(d)]+' · '+(og=='ogle'?'İşyeri öğle':'Akşam')+'</h3>'+(o&&!v?'<p class="oa-sub">Bu bir öneri. Kaydet ile onaylanır; istersen önce değiştir.</p>':'')+
  '<label class="oa-zl">Yemek<input class="oa-in" id="ymMn" maxlength="60" value="'+esc(v||o||'')+'" onkeydown="if(event.key===\'Enter\')YM.hucreKaydet(\''+k+'\')"></label><div class="acts">'+(v||o?'<button type="button" class="oa-btn ghost" onclick="YM.hucreKaydet(\''+k+'\',1)">'+(v?'Boşalt':'Öneriyi sil')+'</button>':'')+'<button type="button" class="oa-btn" onclick="YM.hucreKaydet(\''+k+'\')">'+(o&&!v?'Onayla':'Kaydet')+'</button></div>')};
YM.hucreKaydet=function(k,bos){var a=YM.st(),e=document.getElementById('ymMn'),v=bos?'':(e?e.value.trim():'');if(v)a.menu[k]=v.slice(0,60);else delete a.menu[k];delete a.menuOneri[k];OA.kaydet();OA.dlgKapat();OA.telefonaGonder();ORV.yenile()};
YM.besDlg=function(){var b=YM.st().beslenme;
 OA.dlg('<h3>Beslenme notları</h3><label class="oa-zl">Şeker notu<textarea class="oa-in ym-ta" id="ymBn" maxlength="300" rows="3">'+esc(b.not||'')+'</textarea></label>'+
  '<label class="oa-zl">Akşam dikkat maddeleri (her satıra bir madde)<textarea class="oa-in ym-ta" id="ymBd" rows="5" maxlength="800">'+esc(b.dikkat.join('\n'))+'</textarea></label>'+
  '<div class="ym-por2">'+YM.POR.map(function(p){return '<label class="oa-zl">'+p[1]+'<input class="oa-in" id="ymBp_'+p[0]+'" maxlength="20" placeholder="ör. miktar ve birim" value="'+esc(b.por[p[0]]||'')+'"></label>'}).join('')+
  '<label class="oa-zl">Su hedefi (litre / gün)<input class="oa-in" id="ymBs" type="number" min="0" max="6" step="0.25" value="'+(+b.su||'')+'"></label></div>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="YM.besKaydet()">Kaydet</button></div>')};
YM.besKaydet=function(){var b=YM.st().beslenme,g=function(id){var e=document.getElementById(id);return e?e.value:''};
 b.not=g('ymBn').trim().slice(0,300);b.dikkat=g('ymBd').split('\n').map(function(x){return x.trim().slice(0,120)}).filter(Boolean).slice(0,10);
 YM.POR.forEach(function(p){var v=g('ymBp_'+p[0]).trim().slice(0,20);if(v)b.por[p[0]]=v;else delete b.por[p[0]]});
 var s=Math.round((+String(g('ymBs')).replace(',','.')||0)*4)/4;b.su=s>0&&s<=6?s:0;OA.kaydet();OA.dlgKapat();OA.telefonaGonder();ORV.yenile()};

// ---------------- HAFTALIK MARKET ----------------
YM.mSatir=function(m){return '<button type="button" class="oa-chk'+(m.al?' on':'')+'" onclick="OA.marketTik(\''+jq(m.id)+'\')" aria-pressed="'+(m.al?'true':'false')+'"><span class="oa-ck">'+ORV.svg('tik',12,3.4)+'</span><span class="oa-ct">'+esc(m.ad)+(m.mk?' <small>· '+esc(m.mk)+'</small>':'')+'</span></button>'};
YM.haftaSayfa=function(){var a=OA.st(),L=YM.hafta(),bg=YM.k(new Date()),ks=L.map(YM.k),H=a.market.filter(function(m){return m.gun&&ks.indexOf(m.gun)>=0}),kalan=H.filter(function(m){return !m.al}).length,genel=a.market.filter(function(m){return !m.gun}).length,son=L[6];
 var bas=OA.hd(OA.ico('linear-gradient(160deg,#ffc24a,#ff7a2f)','sepet'),L[0].getDate()+' '+YM.AY[L[0].getMonth()]+' – '+son.getDate()+' '+YM.AY[son.getMonth()],'<span style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+OA.kp(kalan+' kaldı','n')+'<button type="button" class="oa-btn ghost sm" onclick="YM.hfGit(-1)" aria-label="Önceki hafta">‹</button><button type="button" class="oa-btn ghost sm" onclick="YM.hfGit(1)" aria-label="Sonraki hafta">›</button></span>');
 var gun=L.map(function(d,i){var k=ks[i],ak=a.menu[k+'-aksam'],M=H.filter(function(m){return m.gun==k});
  return '<div class="ym-gun'+(k==bg?' bugun':'')+'"><b class="ym-gh">'+d.getDate()+' '+YM.AY[d.getMonth()].slice(0,3)+' <span>'+YM.GK[i]+'</span></b><div class="ym-ak"><small>Akşam</small>'+(ak?esc(ak):'<span class="oa-sub">Menü girilmedi</span>')+'</div>'+
   (M.length?M.map(YM.mSatir).join(''):'<span class="oa-sub">Madde yok</span>')+'<button type="button" class="oa-btn ghost sm" onclick="YM.mDlg(\''+k+'\')" aria-label="'+d.getDate()+' '+YM.AY[d.getMonth()]+' için market maddesi ekle">+ Madde</button></div>'}).join('');
 var G={};H.forEach(function(m){var kt=YM.KATS[m.kat]?m.kat:YM.tahmin(m.ad),ad=m.ad.toLocaleLowerCase('tr');G[kt]=G[kt]||{};(G[kt][ad]=G[kt][ad]||[]).push(m)});
 var toplu=YM.KAT.map(function(K){var g=G[K[0]]||{},ads=Object.keys(g).sort(function(x,y){return x.localeCompare(y,'tr')});
  return '<div class="ym-kat" style="--k:'+K[2]+'"><b class="ym-kh">'+K[1]+' <span>'+(ads.length||'—')+'</span></b>'+(ads.length?ads.map(function(ad){var X=g[ad],al=X.every(function(m){return m.al}),mk=X.map(function(m){return m.mk}).filter(Boolean);
   return '<button type="button" class="oa-chk'+(al?' on':'')+'" onclick="YM.topluTik(\''+X.map(function(m){return jq(m.id)}).join(',')+'\')" aria-pressed="'+al+'"><span class="oa-ck">'+ORV.svg('tik',12,3.4)+'</span><span class="oa-ct">'+esc(X[0].ad)+(X.length>1?' <small>×'+X.length+'</small>':'')+(mk.length?' <small>· '+esc(mk.join(', '))+'</small>':'')+'</span></button>'}).join(''):'<span class="oa-sub">Madde yok</span>')+'</div>'}).join('');
 return OA.kart(bas,'<span class="oa-sub">Her gün: o günün akşam yemeği (aylık menüden) ve o günün market listesi.</span><div class="ym-hafta">'+gun+'</div>')+
  OA.kart(OA.hd('','Haftalık toplu liste',H.some(function(m){return m.al})?'<button type="button" class="oa-btn ghost sm" onclick="OA.marketTemizle()">Alınanları kaldır</button>':''),'<span class="oa-sub">Günlük listelerin toplamı; aynı madde birleşir, işaret iki yerde de güncellenir.'+(genel?' Güne bağlı olmayan '+genel+' madde Menü & Liste sekmesindeki market listesinde.':'')+'</span><div class="ym-toplu">'+toplu+'</div>',.06)};
YM.hfGit=function(n){YM.ui.hf+=n;ORV.yenile()};
YM.topluTik=function(ids){var a=OA.st(),I=ids.split(','),X=a.market.filter(function(m){return I.indexOf(m.id)>=0}),al=!X.every(function(m){return m.al});X.forEach(function(m){m.al=al});OA.kaydet();ORV.yenile()};
YM.mDlg=function(k){var d=YM.tarih(k);
 OA.dlg('<h3>'+d.getDate()+' '+YM.AY[d.getMonth()]+' '+YM.GT[YM.gi(d)]+' · market maddesi</h3><label class="oa-zl">Madde<input class="oa-in" id="ymMa" maxlength="60" oninput="YM.katOner()" onkeydown="if(event.key===\'Enter\')YM.mKaydet(\''+k+'\')"></label>'+
  '<label class="oa-zl">Miktar (isteğe bağlı)<input class="oa-in" id="ymMm" maxlength="20" placeholder="ör. 1 kg"></label>'+
  '<label class="oa-zl">Kategori<select class="oa-in" id="ymMk">'+YM.KAT.map(function(x){return '<option value="'+x[0]+'">'+x[1]+'</option>'}).join('')+'</select></label><span class="oa-sub">Kategori madde adına göre önceden seçilir; değiştirebilirsin.</span>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="YM.mKaydet(\''+k+'\')">Ekle</button></div>');
 YM._katElle=false;setTimeout(function(){var s=document.getElementById('ymMk'),e=document.getElementById('ymMa');if(s)s.onchange=function(){YM._katElle=true};if(e)e.focus()},30)};
YM.katOner=function(){if(YM._katElle)return;var e=document.getElementById('ymMa'),s=document.getElementById('ymMk');if(e&&s)s.value=YM.tahmin(e.value)};
YM.mKaydet=function(k){var e=document.getElementById('ymMa'),t=e&&e.value.trim();if(!t)return;var m=document.getElementById('ymMm'),s=document.getElementById('ymMk'),kt=s&&YM.KATS[s.value]?s.value:YM.tahmin(t),x={id:uid(),ad:t.slice(0,60),al:false,gun:k,kat:kt},mk=m?m.value.trim().slice(0,20):'';
 if(mk)x.mk=mk;OA.st().market.push(x);OA.kaydet();OA.dlgKapat();OA.telefonaGonder();ORV.yenile()};

// ---------------- Menü & Market alt sekmeleri ----------------
// MP.tabH (orv-menuplan.js) iki sekmeliydi; aynı düğme yapısıyla Aylık menü ve Haftalık market eklenir. Menü & Liste ve Planlayıcı aynen kalır.
if(typeof MP!='undefined'){
 MP.tabH=function(){return '<div class="mp-tabs"><div class="oa-tabs" role="tablist" aria-label="Menü & Market">'+[['liste','Menü & Liste'],['ay','Aylık menü'],['hafta','Haftalık market'],['plan','🪄 Menü Planlayıcı']].map(function(x){var on=MP.ui.tab==x[0];return '<button type="button" role="tab" aria-selected="'+on+'" class="mp-tab'+(on?' on':'')+'" onclick="MP.sekme(\''+x[0]+'\')">'+esc(x[1])+'</button>'}).join('')+'</div></div>'};
 (function(){var d=ORV.sayfalar.market;if(!d||d._ym)return;var c=d.ciz;d._ym=1;d.ciz=function(){
  if(MP.ui.tab=='ay'||MP.ui.tab=='hafta')return '<div class="oa-pg" id="oaAi_market">'+OA.aiBas('market',YM.dolu())+MP.tabH()+'<div class="ym-pg">'+(MP.ui.tab=='ay'?YM.aySayfa():YM.haftaSayfa())+'</div></div>';
  return c.apply(this,arguments)}})();
}

// ---------------- Telefon özeti ----------------
// Telefona: aylık menü (geçen 45 gün → gelecek 75 gün), market maddelerinin gun/kat/mk alanları ve beslenme notları. Onaysız öneri gitmez.
if(typeof OT9!='undefined'&&OT9.aile){(function(){var _a=OT9.aile;OT9.aile=function(){var r=_a(),a=OA.st(),alt=YM.k(new Date(Date.now()-45*864e5)),ust=YM.k(new Date(Date.now()+75*864e5)),menu={};
 Object.keys(a.menu||{}).forEach(function(k){if(/^[0-6]-/.test(k)||(k.slice(0,10)>=alt&&k.slice(0,10)<=ust))menu[k]=a.menu[k]});r.menu=menu;
 r.market=(a.market||[]).slice(0,150).map(function(m){var o={id:m.id,ad:m.ad,al:!!m.al};if(m.gun)o.gun=m.gun;if(m.kat)o.kat=m.kat;if(m.mk)o.mk=m.mk;return o});
 var b=a.beslenme;if(b&&(b.not||(b.dikkat||[]).length||Object.keys(b.por||{}).length||b.su))r.beslenme={not:b.not||'',dikkat:(b.dikkat||[]).slice(0,10),por:Object.assign({},b.por||{}),su:+b.su||0};
 return r}})()}
