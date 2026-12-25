// ========================================================================
// MENÜ VE MARKET (0.9.149) — Ailem › Menü & Market: solda menü, sağda tek market listesi.
// Veri aynı: S.orvA.menu ("0-6-ogle|aksam" şablon, "YYYY-AA-GG-ogle|aksam" tarihli), S.orvA.market {id,ad,al,gun?,kat?,mk?}.
// Miktar ve reyon yalnız GÖSTERİRKEN ayrıştırılır; kayıt yalnız kullanıcı düzenlerse değişir.
// ========================================================================
var MM={ui:{gor:'',ayTab:'ay',filt:'tum',gun:'',ekle:'',mk:'',kat:'',egun:'',al:false,bes:false,sec:null,toplu:null,geri:null}};
MM.REYON={et:'Et',sut:'Süt',sebze:'Sebze',temel:'Temel',diger:'Diğer'};
MM.OG={ogle:'Öğle',aksam:'Akşam'};
MM.BIRIM='kg|gr|g|lt|ml|l|adet|paket|kutu|şişe|demet|bağ|dilim|kavanoz';
MM.kucuk=function(s){return String(s==null?'':s).toLocaleLowerCase('tr')};
MM.ekGun=function(k,n){var d=YM.tarih(k);d.setDate(d.getDate()+n);return YM.k(d)};
MM.bugun=function(){return YM.k(new Date())};
MM.gunAd=function(k){var b=MM.bugun();if(k==b)return 'Bugün';if(k==MM.ekGun(b,1))return 'Yarın';var d=YM.tarih(k);return d.getDate()+' '+YM.AY[d.getMonth()].slice(0,3)};

// ---------- Miktar ayrıştırma (belirsizse ayırma) ----------
MM.bol=function(ad,birim){ad=String(ad||'').trim();var B=birim||MM.BIRIM,yok={ad:ad,mk:''},n=ad.match(/\d+(?:[.,]\d+)?/g);
 if(!n||n.length!==1||/[%()]/.test(ad)||/\d\s*[-–]\s*\d/.test(ad))return yok;
 var k=MM.kucuk(ad),son=new RegExp('^(.*\\S)\\s+(\\d+(?:[.,]\\d+)?\\s?(?:'+B+'))\\.?$').exec(k),bas;
 if(son&&k.length==ad.length){var kes=ad.slice(0,son[1].length).replace(/\s*[·:\-]$/,'').trim();return kes?{ad:kes,mk:ad.substr(k.lastIndexOf(son[2]),son[2].length)}:yok}
 bas=new RegExp('^(\\d+(?:[.,]\\d+)?\\s?(?:'+B+'))\\.?\\s+(\\S.*)$').exec(k);
 if(bas&&k.length==ad.length)return{ad:ad.slice(ad.length-bas[2].length),mk:ad.slice(0,bas[1].length)};
 return yok};
MM.ayristir=function(m){if(m.mk)return{ad:m.ad,mk:m.mk};return MM.bol(m.ad)};
MM.reyon=function(m){return YM.KATS[m.kat]?m.kat:YM.tahmin(MM.ayristir(m).ad)};

// ---------- Geri al ----------
MM.geriAl=function(metin,fn){var g={t:metin,fn:fn};MM.ui.geri=g;clearTimeout(MM._gt);MM._gt=setTimeout(function(){if(MM.ui.geri===g){MM.ui.geri=null;var e=document.getElementById('mmGeri');if(e)e.remove()}},8000)};
MM.geriYap=function(){var g=MM.ui.geri;if(!g)return;MM.ui.geri=null;clearTimeout(MM._gt);g.fn();MM.bitir()};
MM.geriH=function(){var g=MM.ui.geri;return g?'<div class="mm-geri" id="mmGeri" role="status"><span>'+esc(g.t)+'</span><button type="button" class="oa-btn sm" onclick="MM.geriYap()">Geri al</button></div>':''};
/** Her değişiklikten sonra: kaydet, telefona yayınla, çiz */
MM.bitir=function(){OA.kaydet();OA.telefonaGonder();ORV.yenile()};
MM.kaldir=function(ids){var a=OA.st(),I={},sil=[];ids.forEach(function(i){I[i]=1});a.market.forEach(function(m,n){if(I[m.id])sil.push([n,m])});if(!sil.length)return 0;
 a.market=a.market.filter(function(m){return !I[m.id]});
 MM.geriAl(sil.length+' madde kaldırıldı',function(){var L=OA.st().market;sil.forEach(function(x){if(!L.some(function(m){return m.id==x[1].id}))L.splice(Math.min(x[0],L.length),0,x[1])})});
 MM.bitir();return sil.length};
MM.menuYaz=function(D,metin){var a=OA.st(),eski={},n=0;Object.keys(D).forEach(function(k){eski[k]=a.menu[k];if(D[k])a.menu[k]=String(D[k]).slice(0,60);else delete a.menu[k];n++});if(!n)return 0;
 MM.geriAl(metin,function(){var m=OA.st().menu;Object.keys(eski).forEach(function(k){if(eski[k]===undefined)delete m[k];else m[k]=eski[k]})});MM.bitir();return n};

// ---------- Menü (sol sütun) ----------
MM.ogun=function(k,og){var a=OA.st(),v=a.menu[k+'-'+og],s=a.menu[YM.gi(YM.tarih(k))+'-'+og];return{v:v||'',s:v?'':(s||'')}};
MM.ogunH=function(k,og,etiket){var o=MM.ogun(k,og),ic=o.v?esc(o.v):o.s?'<i>'+esc(o.s)+'</i>':'Yemek —',d=YM.tarih(k);
 return '<button type="button" class="mm-og'+(o.v?' dolu':'')+'" onclick="YM.hucre(\''+k+'\-'+og+'\')" aria-label="'+d.getDate()+' '+YM.AY[d.getMonth()]+' '+MM.OG[og].toLocaleLowerCase('tr')+': '+esc(o.v||o.s||'boş')+'">'+(etiket?'<span>'+MM.OG[og]+'</span>':'')+'<b>'+ic+'</b></button>'};
MM.gunKart=function(k,baslik){var d=YM.tarih(k),ek='';
 if(typeof TR!='undefined'){var R=['ogle','aksam'].map(function(og){var o=MM.ogun(k,og);return TR.adla(o.v||o.s)}).filter(Boolean);
  ek=R.map(function(r){return '<button type="button" class="oa-btn ghost sm mm-mal" onclick="TR.marketeDlg(\''+jq(r.key)+'\')">'+(R.length>1?esc(r.ad)+': ':'')+'Malzemesini markete ekle</button>'}).join('')}
 return OA.kart(OA.hd('',baslik,'<span class="oa-sub">'+d.getDate()+' '+YM.AY[d.getMonth()]+' · '+YM.GK[YM.gi(d)]+'</span>'),MM.ogunH(k,'ogle',1)+MM.ogunH(k,'aksam',1)+ek,0,'mm-gunk')};
MM.menuSol=function(){var b=MM.bugun(),S0=MM.ui.sec;if(S0)return MM.gunSecH();
 var sat='';for(var i=2;i<7;i++){var k=MM.ekGun(b,i),d=YM.tarih(k);sat+='<span class="mm-g">'+YM.GK[YM.gi(d)]+' '+d.getDate()+'</span>'+MM.ogunH(k,'ogle')+MM.ogunH(k,'aksam')}
 var hafta=OA.kart(OA.hd('','Bu hafta','<button type="button" class="oa-btn ghost sm" onclick="MM.gorunum(\'ay\')">Ay görünümü ve haftalık şablon</button>'),'<div class="mm-hafta"><span></span><span class="mm-bas">Öğle</span><span class="mm-bas">Akşam</span>'+sat+'</div>');
 var bes='<details class="oa-card mm-katla"'+(MM.ui.bes?' open':'')+' ontoggle="MM.ui.bes=this.open"><summary>Beslenme notları</summary>'+YM.yanH()+'</details>';
 return '<div class="mm-iki">'+MM.gunKart(b,'Bugün')+MM.gunKart(MM.ekGun(b,1),'Yarın')+'</div>'+hafta+bes};
MM.gorunum=function(g){MM.ui.gor=g;ORV.yenile()};
MM.aySayfaH=function(){var t=MM.ui.ayTab,a=OA.st();
 var bas='<div class="mm-ust"><button type="button" class="oa-btn ghost sm" onclick="MM.gorunum(\'\')">‹ Menü ve Market</button><div class="oa-tabs" role="tablist" aria-label="Menü görünümü">'+[['ay','Ay'],['sablon','Haftalık şablon']].map(function(x){return '<button type="button" role="tab" aria-selected="'+(t==x[0])+'" class="mp-tab'+(t==x[0]?' on':'')+'" onclick="MM.ui.ayTab=\''+x[0]+'\';ORV.yenile()">'+x[1]+'</button>'}).join('')+'</div></div>';
 if(t!='sablon')return bas+YM.aySayfa();
 var gun=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],grid='<div class="oa-mgrid"><span></span>'+gun.map(function(g){return '<span class="oa-mh">'+g+'</span>'}).join('');
 ['ogle','aksam'].forEach(function(og){grid+='<span class="oa-mh" style="text-align:left">'+MM.OG[og]+'</span>';gun.forEach(function(g,i){var v=a.menu[i+'-'+og];grid+='<button type="button" class="oa-mslot'+(v?' dolu':'')+'" onclick="OA.menuDlg('+i+',\''+og+'\')" aria-label="'+g+' '+MM.OG[og].toLocaleLowerCase('tr')+' menüsü">'+(v?esc(v):'+')+'</button>'})});
 return bas+OA.kart(OA.hd('','Haftalık şablon'),grid+'</div><span class="oa-sub">Boş kutuya tıkla, yemeği yaz. Tarihli günde yemek yoksa şablon soluk görünür.</span>')};

// ---------- Market ----------
MM.uyar=function(m){var f=MM.ui.filt,b=MM.bugun();return f=='tum'?true:f=='bugun'?m.gun==b:f=='yarin'?m.gun==MM.ekGun(b,1):m.gun==MM.ui.gun};
MM.filtSec=function(f){MM.ui.filt=f;if(f!='gun')MM.ui.gun='';ORV.yenile()};
MM.gunSec=function(v){if(/^\d{4}-\d{2}-\d{2}$/.test(v)){MM.ui.filt='gun';MM.ui.gun=v}else{MM.ui.filt='tum';MM.ui.gun=''}ORV.yenile()};
/** Aynı ad (küçük harfle) tek satırda birleşir; işaret hepsine */
MM.grupla=function(L){var G=[],M={};L.forEach(function(m){var p=MM.ayristir(m),k=MM.kucuk(p.ad)+'|'+(m.al?1:0);if(!M[k]){M[k]={ad:p.ad,al:!!m.al,r:MM.reyon(m),L:[],mk:[],gun:[]};G.push(M[k])}var x=M[k];x.L.push(m);if(p.mk)x.mk.push(p.mk);if(m.gun&&x.gun.indexOf(m.gun)<0)x.gun.push(m.gun)});return G};
MM.satirH=function(x){var S0=MM.ui.sec,ids=x.L.map(function(m){return jq(m.id)}).join(','),secili=S0&&x.L.every(function(m){return S0.m[m.id]}),on=S0?secili:x.al;
 var alt=[x.mk.join(', '),x.gun.sort().map(MM.gunAd).join(', ')].filter(Boolean).join(' · ');
 return '<div class="mm-s'+(x.al?' alindi':'')+(on?' on':'')+'"><button type="button" class="mm-tik" onclick="'+(S0?'MM.sec(\''+ids+'\')':'MM.tik(\''+ids+'\')')+'" aria-pressed="'+(on?'true':'false')+'"><span class="mm-ck'+(S0?' y':'')+'">'+ORV.svg('tik',12,3.4)+'</span><span class="mm-ic"><span class="mm-ad">'+esc(x.ad)+(x.L.length>1?' <small>×'+x.L.length+'</small>':'')+'</span>'+(alt?'<small>'+esc(alt)+'</small>':'')+'</span></button>'+
  (S0?'':'<button type="button" class="mm-uc" onclick="MM.duzelt(\''+ids+'\')" aria-label="'+esc(x.ad)+' düzenle ya da sil">⋯</button>')+'</div>'};
MM.gruplarH=function(L){var G=MM.grupla(L);return '<div class="mm-reyon">'+YM.KAT.map(function(K){var R=G.filter(function(x){return x.r==K[0]});if(!R.length)return '';
 R.sort(function(x,y){return x.ad.localeCompare(y.ad,'tr')});
 return '<div class="mm-rg" style="--k:'+K[2]+'"><div class="mm-rh"><b>'+MM.REYON[K[0]]+'</b><span>'+R.length+'</span></div>'+R.map(MM.satirH).join('')+'</div>'}).join('')+'</div>'};
MM.marketSag=function(){var a=OA.st(),U=MM.ui,S0=U.sec,H=a.market.filter(MM.uyar),acik=H.filter(function(m){return !m.al}),alinan=H.filter(function(m){return m.al});
 var cip=function(f,ad){return '<button type="button" class="mm-cip'+(U.filt==f?' on':'')+'" aria-pressed="'+(U.filt==f)+'" onclick="MM.filtSec(\''+f+'\')">'+ad+'</button>'};
 var ust;
 if(S0){var ns=Object.keys(S0.m).length;ust='<div class="mm-ust"><b>'+ns+' seçili</b><span style="flex:1"></span><button type="button" class="oa-btn ghost sm" onclick="MM.tumSec()">Tümünü seç</button><button type="button" class="oa-btn sm" onclick="MM.secKapat()">Bitti</button></div>'}
 else ust='<div class="mm-ust"><b>'+acik.length+' kaldı</b></div><div class="mm-ust">'+cip('tum','Tümü')+cip('bugun','Bugün')+cip('yarin','Yarın')+'<label class="mm-cip mm-tarih'+(U.filt=='gun'?' on':'')+'">Gün <input type="date" aria-label="Gün seç" value="'+esc(U.gun)+'" onchange="MM.gunSec(this.value)"></label><span style="flex:1"></span><button type="button" class="oa-btn ghost sm" onclick="MM.secBasla()">Seç</button><button type="button" class="oa-btn ghost sm" onclick="MM.topluAc()">Toplu ekle</button></div>';
 var yemek='';if(U.filt!='tum'){var k=U.filt=='bugun'?MM.bugun():U.filt=='yarin'?MM.ekGun(MM.bugun(),1):U.gun,o=MM.ogun(k,'aksam');yemek='<div class="mm-yemek">'+esc(MM.gunAd(k))+' akşam: <b>'+esc(o.v||o.s||'menü girilmedi')+'</b></div>'}
 var liste=acik.length?MM.gruplarH(acik):OA.bos('sepet',H.length?'Hepsi alındı':'Liste boş','Aşağıdan madde ekle.',110);
 var al=alinan.length?'<details class="oa-card mm-katla"'+(U.al||S0?' open':'')+' ontoggle="if(!MM.ui.sec)MM.ui.al=this.open"><summary>Alınanlar ('+alinan.length+')</summary>'+MM.gruplarH(alinan)+(S0?'':'<button type="button" class="oa-btn ghost sm" style="align-self:flex-start" onclick="OA.marketTemizle()">Alınanları kaldır</button>')+'</details>':'';
 return ust+yemek+liste+al+(S0?MM.secBarH():MM.ekleH())};
MM.tik=function(ids){var a=OA.st(),I=ids.split(','),X=a.market.filter(function(m){return I.indexOf(m.id)>=0}),al=!X.every(function(m){return m.al});X.forEach(function(m){m.al=al});MM.bitir()};

// ---------- Tek satır ekleme ----------
MM.ekleH=function(){var U=MM.ui,sec=function(id,etiket,opt,v,f){return '<label class="mm-hap">'+etiket+' <select id="'+id+'" onchange="'+f+'">'+opt.map(function(o){return '<option value="'+o[0]+'"'+(o[0]==v?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'};
 return '<div class="oa-card mm-ekle"><div class="mm-ust"><input class="oa-in" id="oaMi" maxlength="80" style="flex:1" placeholder="Ekle: ad ve miktar, sonra Enter" aria-label="Market maddesi" value="'+esc(U.ekle)+'" oninput="MM.ui.ekle=this.value" onkeydown="if(event.key===\'Enter\')OA.marketEkle()"><button type="button" class="oa-btn" onclick="OA.marketEkle()" aria-label="Maddeyi ekle">'+ORV.svg('ekle',18,2.4)+'</button></div>'+
  '<div class="mm-ust"><label class="mm-hap">Miktar <input id="mmMk" maxlength="20" size="7" value="'+esc(U.mk)+'" oninput="MM.ui.mk=this.value" onkeydown="if(event.key===\'Enter\')OA.marketEkle()"></label>'+
  sec('mmKat','Reyon',[['','Otomatik']].concat(Object.keys(MM.REYON).map(function(k){return[k,MM.REYON[k]]})),U.kat,'MM.ui.kat=this.value')+
  '<label class="mm-hap">Gün <input type="date" id="mmGun" aria-label="Maddenin günü" value="'+esc(U.egun||(U.filt=='bugun'?MM.bugun():U.filt=='yarin'?MM.ekGun(MM.bugun(),1):U.gun))+'" onchange="MM.ui.egun=this.value"></label></div></div>'};
/** Yeni kayıt: yazılan addan miktar ayrılır (belirsizse ad aynen) */
MM.yeniMadde=function(metin,mk,kat,gun){var p=mk?{ad:String(metin).trim(),mk:String(mk).trim()}:MM.bol(metin),x={id:uid(),ad:p.ad.slice(0,60),al:false};
 x.kat=YM.KATS[kat]?kat:YM.tahmin(p.ad);if(/^\d{4}-\d{2}-\d{2}$/.test(gun||''))x.gun=gun;if(p.mk)x.mk=p.mk.slice(0,20);return x};

// ---------- Tek madde düzenle / sil ----------
MM.duzelt=function(ids){var a=OA.st(),I=ids.split(','),X=a.market.filter(function(m){return I.indexOf(m.id)>=0});if(!X.length)return;
 if(X.length>1){OA.dlg('<h3>Hangisi?</h3>'+X.map(function(m){return '<button type="button" class="oa-btn ghost" onclick="MM.duzelt(\''+jq(m.id)+'\')">'+esc(m.ad+(m.mk?' · '+m.mk:'')+(m.gun?' · '+MM.gunAd(m.gun):''))+'</button>'}).join('')+'<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button></div>');return}
 var m=X[0],id=jq(m.id);
 OA.dlg('<h3>Market maddesi</h3><label class="oa-zl">Madde<input class="oa-in" id="mmDa" maxlength="60" value="'+esc(m.ad)+'" onkeydown="if(event.key===\'Enter\')MM.duzeltKaydet(\''+id+'\')"></label><label class="oa-zl">Miktar<input class="oa-in" id="mmDm" maxlength="20" value="'+esc(m.mk||'')+'"></label>'+
  '<label class="oa-zl">Reyon<select class="oa-in" id="mmDk"><option value="">Otomatik</option>'+Object.keys(MM.REYON).map(function(k){return '<option value="'+k+'"'+(m.kat==k?' selected':'')+'>'+MM.REYON[k]+'</option>'}).join('')+'</select></label><label class="oa-zl">Gün<input class="oa-in" type="date" id="mmDg" value="'+esc(m.gun||'')+'"></label>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat();MM.kaldir([\''+id+'\'])">Sil</button><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="MM.duzeltKaydet(\''+id+'\')">Kaydet</button></div>')};
MM.duzeltKaydet=function(id){var m=OA.st().market.filter(function(x){return x.id==id})[0],g=function(i){var e=document.getElementById(i);return e?e.value.trim():''};if(!m)return;var ad=g('mmDa').slice(0,60);if(!ad){toast('Madde adını yaz');return}
 m.ad=ad;[['mk','mmDm'],['kat','mmDk'],['gun','mmDg']].forEach(function(x){var v=g(x[1]).slice(0,20);if(v)m[x[0]]=v;else delete m[x[0]]});OA.dlgKapat();MM.bitir()};

// ---------- Toplu seç ----------
MM.secBasla=function(){MM.ui.sec={m:{},g:{}};ORV.yenile()};
MM.secKapat=function(){MM.ui.sec=null;ORV.yenile()};
MM.sec=function(ids){var S0=MM.ui.sec;if(!S0)return;var I=ids.split(','),hepsi=I.every(function(i){return S0.m[i]});I.forEach(function(i){if(hepsi)delete S0.m[i];else S0.m[i]=1});ORV.yenile()};
MM.tumSec=function(){var S0=MM.ui.sec;OA.st().market.filter(MM.uyar).forEach(function(m){S0.m[m.id]=1});ORV.yenile()};
MM.secilen=function(){var S0=MM.ui.sec;return S0?OA.st().market.filter(function(m){return S0.m[m.id]}):[]};
MM.secIsle=function(alan,v){var X=MM.secilen();if(!X.length){toast('Önce madde seç');return}
 X.forEach(function(m){if(alan=='al')m.al=v;else if(v)m[alan]=v;else delete m[alan]});toast(X.length+' madde güncellendi');MM.bitir()};
MM.secKaldir=function(){var X=MM.secilen();if(!X.length){toast('Önce madde seç');return}MM.ui.sec.m={};MM.kaldir(X.map(function(m){return m.id}))};
MM.secBarH=function(){var n=MM.secilen().length;
 return '<div class="oa-card mm-ekle"><div class="mm-ust"><button type="button" class="oa-btn ghost sm" onclick="MM.secIsle(\'al\',true)">Alındı</button><button type="button" class="oa-btn ghost sm" onclick="MM.secIsle(\'al\',false)">İşareti kaldır</button>'+
  '<label class="mm-hap">Reyon <select onchange="if(this.value)MM.secIsle(\'kat\',this.value)"><option value="">seç</option>'+Object.keys(MM.REYON).map(function(k){return '<option value="'+k+'">'+MM.REYON[k]+'</option>'}).join('')+'</select></label>'+
  '<label class="mm-hap">Gün <input type="date" aria-label="Seçilenlere gün ata" onchange="if(this.value)MM.secIsle(\'gun\',this.value)"></label><button type="button" class="oa-btn ghost sm" onclick="MM.secIsle(\'gun\',\'\')">Günü kaldır</button><span style="flex:1"></span><button type="button" class="oa-btn sm" onclick="MM.secKaldir()">Kaldır ('+n+')</button></div></div>'};
MM.gunler=function(){var b=MM.bugun(),L=[];for(var i=0;i<7;i++)L.push(MM.ekGun(b,i));return L};
MM.gunSecH=function(){var S0=MM.ui.sec,n=Object.keys(S0.g).length;
 var L=MM.gunler().map(function(k){var d=YM.tarih(k),on=!!S0.g[k],o=MM.ogun(k,'ogle'),x=MM.ogun(k,'aksam');
  return '<div class="mm-s'+(on?' on':'')+'"><button type="button" class="mm-tik" onclick="MM.gunIsaret(\''+k+'\')" aria-pressed="'+on+'"><span class="mm-ck y">'+ORV.svg('tik',12,3.4)+'</span><span class="mm-ic"><span class="mm-ad">'+YM.GT[YM.gi(d)]+' '+d.getDate()+' '+YM.AY[d.getMonth()]+'</span><small>Öğle: '+esc(o.v||o.s||'—')+' · Akşam: '+esc(x.v||x.s||'—')+'</small></span></button></div>'}).join('');
 return '<div class="mm-ust"><b>'+n+' gün seçili</b></div>'+OA.kart('',L)+'<div class="mm-ust"><button type="button" class="oa-btn ghost sm" onclick="MM.haftaKopyala()">Haftayı kopyala</button><button type="button" class="oa-btn sm" onclick="MM.bosalt()">Boşalt ('+n+')</button></div>'};
MM.gunIsaret=function(k){var g=MM.ui.sec.g;if(g[k])delete g[k];else g[k]=1;ORV.yenile()};
MM.bosalt=function(){var a=OA.st(),D={},G=MM.ui.sec?Object.keys(MM.ui.sec.g):[];G.forEach(function(k){['ogle','aksam'].forEach(function(og){if(a.menu[k+'-'+og])D[k+'-'+og]=''})});
 if(!Object.keys(D).length){toast(G.length?'Seçili günlerde yazılı yemek yok':'Önce gün seç');return}MM.ui.sec.g={};MM.menuYaz(D,Object.keys(D).length+' öğün boşaltıldı')};
/** Görünen 7 günün tarihli yemekleri sonraki haftaya: boşlar hemen, dolular ayrıca sorulur */
MM.haftaKopyala=function(){var a=OA.st(),bos={},dolu={};MM.gunler().forEach(function(k){['ogle','aksam'].forEach(function(og){var v=a.menu[k+'-'+og],h=MM.ekGun(k,7)+'-'+og;if(!v)return;if(!a.menu[h])bos[h]=v;else if(a.menu[h]!=v)dolu[h]=v})});
 var nb=Object.keys(bos).length,nd=Object.keys(dolu).length;if(!nb&&!nd){toast('Kopyalanacak yemek yok');return}
 var ilk=null;if(nb){MM.menuYaz(bos,nb+' öğün sonraki haftaya kopyalandı');ilk=MM.ui.geri} // onay beklerken Geri al süresi dolabilir
 if(nd)confirmBox('Sonraki haftada '+nd+' öğün dolu. Üstüne yazılsın mı?',function(){MM.menuYaz(dolu,(nb+nd)+' öğün sonraki haftaya kopyalandı');if(ilk){var g=MM.ui.geri,f=g.fn;g.fn=function(){f();ilk.fn()}}},'Üstüne yaz')};

// ---------- Toplu ekle ----------
MM.topluAc=function(tur){MM.ui.toplu={tur:tur||'market',metin:'',sat:[]};MM.ui.sec=null;ORV.yenile()};
MM.topluKapat=function(){MM.ui.toplu=null;ORV.yenile()};
MM.marketOku=function(metin){var var0={},L=[];OA.st().market.forEach(function(m){if(!m.al)var0[MM.kucuk(MM.ayristir(m).ad)]=1});
 String(metin||'').split(/\r?\n/).forEach(function(sat){sat.replace(/(\d),(\d)/g,'$1\u0001$2').split(',').forEach(function(t){t=t.replace(/\u0001/g,',').replace(/^\s*(?:[-•*]\s*|\d{1,3}[.)]\s+)/,'').trim();if(!t)return;
  var p=MM.bol(t),o={ham:t,ad:p.ad,mk:p.mk,kat:YM.tahmin(p.ad),tur:'yeni'};
  if(t.length>60||!/[a-zçğıöşü]/i.test(p.ad))o.tur='anlasilmadi';else{var k=MM.kucuk(p.ad);if(var0[k])o.tur='var';else var0[k]=1}L.push(o)})});
 return L};
MM.menuOku=function(metin){var a=OA.st(),b=MM.bugun(),al={},L=[],sira=0,
 gunler=['pazartesi','salı','çarşamba','perşembe','cuma','cumartesi','pazar'],
 bosSlot=function(){for(;sira<120;sira++){var k=MM.ekGun(b,Math.floor(sira/2))+'-'+(sira%2?'aksam':'ogle');if(!a.menu[k]&&!al[k]){sira++;return k}}return ''};
 String(metin||'').split(/\r?\n/).forEach(function(s){var t=s.replace(/^\s*(?:[-•*]\s*)/,'').trim();if(!t)return;var k=MM.kucuk(t),o={ham:t,tur:'anlasilmadi'},
  m=/^(pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar|\d{1,2}\.\d{1,2}(?:\.\d{4})?)?\s*(öğle|akşam)?\s*:\s*/.exec(k),yemek,anahtar='';
  if(m&&(m[1]||m[2])){yemek=t.slice(m[0].length).trim();
   if(m[1]&&m[2]){var g='',p=m[1].split('.');
    if(p.length>1){var bugunY=+b.slice(0,4),y=+p[2]||bugunY,d=new Date(y,+p[1]-1,+p[0]);if(d.getDate()==+p[0]&&d.getMonth()==+p[1]-1){if(!p[2]&&d<new Date(YM.tarih(b).getTime()-60*864e5))d.setFullYear(y+1);g=YM.k(d)}}
    else{var gi=gunler.indexOf(m[1]);for(var i=0;i<7;i++){var x=MM.ekGun(b,i);if(YM.gi(YM.tarih(x))==gi){g=x;break}}}
    if(g)anahtar=g+'-'+(m[2]=='öğle'?'ogle':'aksam')}}
  else{yemek=t;if(yemek.length<=60&&/[a-zçğıöşü]/i.test(yemek)&&!/:/.test(yemek))anahtar=bosSlot();
   else yemek=''}
  if(anahtar&&yemek&&yemek.length<=60){o={ham:t,ad:yemek,k:anahtar,tur:a.menu[anahtar]||al[anahtar]?'dolu':'yeni',ust:false};al[anahtar]=1}
  L.push(o)});
 return L};
MM.topluOku=function(v){var T=MM.ui.toplu;if(!T)return;T.metin=v;T.sat=T.tur=='menu'?MM.menuOku(v):MM.marketOku(v);var e=document.getElementById('mmOn');if(e)e.innerHTML=MM.onizH()};
MM.topluTur=function(t){var T=MM.ui.toplu;T.tur=t;T.sat=t=='menu'?MM.menuOku(T.metin):MM.marketOku(T.metin);ORV.yenile()};
MM.topluCikar=function(i){MM.ui.toplu.sat.splice(i,1);var e=document.getElementById('mmOn');if(e)e.innerHTML=MM.onizH()};
MM.topluUst=function(i,v){MM.ui.toplu.sat[i].ust=!!v;var e=document.getElementById('mmOn');if(e)e.innerHTML=MM.onizH()};
MM.topluDuzelt=function(i){var x=MM.ui.toplu.sat[i];OA.dlg('<h3>Satırı düzelt</h3><label class="oa-zl">Satır<input class="oa-in" id="mmSd" value="'+esc(x.ham)+'" onkeydown="if(event.key===\'Enter\')MM.topluDuzeltOk('+i+')"></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="MM.topluDuzeltOk('+i+')">Tamam</button></div>')};
MM.topluDuzeltOk=function(i){var T=MM.ui.toplu,e=document.getElementById('mmSd');if(!T||!e)return;var y=T.tur=='menu'?MM.menuOku(e.value):MM.marketOku(e.value);Array.prototype.splice.apply(T.sat,[i,1].concat(y));OA.dlgKapat();var o=document.getElementById('mmOn');if(o)o.innerHTML=MM.onizH()};
MM.topluSayi=function(){return MM.ui.toplu.sat.filter(function(x){return x.tur=='yeni'||(x.tur=='dolu'&&x.ust)}).length};
MM.onizH=function(){var T=MM.ui.toplu,say=function(t){return T.sat.filter(function(x){return x.tur==t}).length},n=MM.topluSayi();
 var bas='<div class="mm-ust"><b>'+say('yeni')+' yeni, '+say(T.tur=='menu'?'dolu':'var')+(T.tur=='menu'?' dolu':' zaten var')+', '+say('anlasilmadi')+' anlaşılmadı</b></div>';
 var L=T.sat.map(function(x,i){var ad,alt,rz={yeni:'Yeni',var:'Var',dolu:'Dolu',anlasilmadi:'Anlaşılmadı'}[x.tur];
  if(x.tur=='anlasilmadi'){ad=x.ham;alt='Okunamadı; tıklayıp düzelt'}
  else if(T.tur=='menu'){ad=x.ad;alt=MM.gunAd(x.k.slice(0,10))+' · '+MM.OG[x.k.slice(11)]}
  else{ad=x.ad;alt=x.tur=='var'?'Listede zaten var; eklenmez':[x.mk,MM.REYON[x.kat]].filter(Boolean).join(' · ')}
  return '<div class="mm-s">'+(x.tur=='anlasilmadi'?'<button type="button" class="mm-tik" onclick="MM.topluDuzelt('+i+')">':'<div class="mm-tik">')+'<span class="mm-ic"><span class="mm-ad">'+esc(ad)+'</span><small>'+esc(alt)+'</small></span>'+(x.tur=='anlasilmadi'?'</button>':'</div>')+
   (x.tur=='dolu'?'<label class="mm-hap"><input type="checkbox"'+(x.ust?' checked':'')+' onchange="MM.topluUst('+i+',this.checked)"> Üstüne yaz</label>':'')+OA.kp(rz,x.tur=='yeni'?'g':'n')+'<button type="button" class="mm-uc" onclick="MM.topluCikar('+i+')" aria-label="Satırı çıkar">×</button></div>'}).join('');
 return bas+(T.sat.length?OA.kart('',L):'<span class="oa-sub">Yazdıkça önizleme burada görünür.</span>')+'<div class="mm-ust" style="justify-content:flex-end"><button type="button" class="oa-btn ghost sm" onclick="MM.topluKapat()">Vazgeç</button><button type="button" class="oa-btn sm"'+(n?'':' disabled')+' onclick="MM.topluEkle()">'+n+(T.tur=='menu'?' öğünü yaz':' maddeyi ekle')+'</button></div>'};
MM.topluEkle=function(){var T=MM.ui.toplu;if(!T)return 0;var n=MM.topluSayi();if(!n)return 0;MM.ui.toplu=null;
 if(T.tur=='menu'){var D={};T.sat.forEach(function(x){if(x.tur=='yeni'||(x.tur=='dolu'&&x.ust))D[x.k]=x.ad});MM.menuYaz(D,n+' öğün yazıldı')}
 else{var a=OA.st(),ek=T.sat.filter(function(x){return x.tur=='yeni'}).map(function(x){return MM.yeniMadde(x.ham,'','',MM.ui.filt=='bugun'?MM.bugun():MM.ui.filt=='yarin'?MM.ekGun(MM.bugun(),1):MM.ui.gun)});
  a.market=a.market.concat(ek);var I={};ek.forEach(function(x){I[x.id]=1});MM.geriAl(ek.length+' madde eklendi',function(){var s=OA.st();s.market=s.market.filter(function(m){return !I[m.id]})});MM.bitir()}
 return n};
MM.topluH=function(){var T=MM.ui.toplu;
 return '<div class="mm-yan"><div class="mm-sut"><div class="mm-ust"><b>Toplu ekle</b><span style="flex:1"></span><button type="button" class="oa-btn ghost sm" onclick="MM.topluKapat()">Kapat</button></div><div class="oa-tabs" role="tablist" aria-label="Toplu ekle türü">'+[['menu','Menü'],['market','Market']].map(function(x){return '<button type="button" role="tab" aria-selected="'+(T.tur==x[0])+'" class="mp-tab'+(T.tur==x[0]?' on':'')+'" onclick="MM.topluTur(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>'+
  '<textarea class="oa-in mm-ta" id="mmTa" aria-label="Toplu eklenecek metin" placeholder="Buraya yapıştır&#10;Market: satır ya da virgül = madde&#10;Menü: Pazartesi öğle: …" oninput="MM.topluOku(this.value)">'+esc(T.metin)+'</textarea></div><div class="mm-sut" id="mmOn">'+MM.onizH()+'</div></div>'};

// ---------- Sayfa ----------
MM.icerik=function(){if(MM.ui.toplu)return MM.topluH();if(MM.ui.gor=='ay')return MM.aySayfaH();
 return '<div class="mm-yan"><div class="mm-sut">'+MM.menuSol()+'</div><div class="mm-sut">'+MM.marketSag()+'</div></div>'};
MM.sayfa=function(){var t=MP.ui.tab,ic=t=='plan'?MP.sayfa():t=='tarif'&&typeof TR!='undefined'?TR.sayfa():'<div class="ym-pg">'+MM.icerik()+'</div>';
 return '<div class="oa-pg" id="oaAi_market">'+OA.aiBas('market',YM.dolu()||(typeof TR!='undefined'&&TR.liste().length>0))+MP.tabH()+ic+MM.geriH()+'</div>'};
(function(){var d=ORV.sayfalar.market;if(d)d.ciz=MM.sayfa})();
