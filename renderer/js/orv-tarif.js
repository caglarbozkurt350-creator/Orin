// ========================================================================
// TARİFLERİM (0.9.149) — Ailem › Menü & Market › Tariflerim
// Veri: S.orvA.tarifler [{id,ad,kisi?,ogun?("k o s a"),kcal?,mz:[{ad,m?,b?}],yap?,plan}] — kendi kimliğiyle; MP.TARIF'e karışmaz.
// Planlayıcıda "t:<id>". İçe aktarma: metin, .txt, .csv (internet ve yapay zekâ yok). Program tarif uydurmaz; kalori yoksa "—".
// ========================================================================
var TR={ui:{id:'',ara:'',kisi:0,sec:null,aktar:null},OGUN:{k:'Kahvaltı',o:'Öğle',s:'Ara öğün',a:'Akşam'}};
TR.BIRIM=MM.BIRIM+'|yk|tk|su bardağı|çay bardağı|bardak|yemek kaşığı|tatlı kaşığı|çay kaşığı|kaşık|diş|tutam';
TR.liste=function(){return OA.st().tarifler||[]};
TR.al=function(id){return TR.liste().filter(function(x){return x.id==id})[0]};
TR.kimlik=function(v){return typeof v=='string'&&/^[\w-]{1,40}$/.test(v)};
/** Alan denetimi: telefondan, dosyadan ve formdan gelen aynı kuraldan geçer. Geçersizse null. */
TR.temizle=function(o){if(!o||typeof o!='object')return null;var s=function(x,n){return String(x==null?'':x).trim().slice(0,n)},sayi=function(x,enAz,enCok){var v=+String(x==null?'':x).replace(',','.');return v>=enAz&&v<=enCok?v:0},ad=s(o.ad,60);if(!ad)return null;
 var mz=(Array.isArray(o.mz)?o.mz:[]).slice(0,40).map(function(z){z=z||{};var y={ad:s(z.ad,60)},m=sayi(z.m,0.001,100000),b=s(z.b,16);if(m){y.m=m;if(b)y.b=b}return y}).filter(function(z){return z.ad});
 var r={ad:ad,mz:mz,plan:o.plan!==false&&o.plan!==0},k=Math.round(sayi(o.kisi,1,50)),c=Math.round(sayi(o.kcal,1,5000)),og=['k','o','s','a'].filter(function(x){return String(o.ogun||'').indexOf(x)>=0}).join(''),yap=s(o.yap,1500);
 if(k)r.kisi=k;if(og)r.ogun=og;if(c)r.kcal=c;if(yap)r.yap=yap;return r};
/** Telefondan gelen olaylar: tarif_ekle {id,...}, tarif_duzelt {id,...tam tarif}, tarif_sil {id}. İki kez gelmesi zararsız. */
TR.olay=function(t,v){var a=OA.st();if(!TR.kimlik(v.id))return true;var i=TR.liste().findIndex(function(x){return x.id==v.id});
 if(t=='tarif_sil'){if(i<0)return true;a.tarifler.splice(i,1);OA.kaydet();return true}
 var r=TR.temizle(v);if(!r)return true;if(t=='tarif_ekle'){if(i>=0||TR.liste().length>=300)return true;r.id=v.id;a.tarifler=a.tarifler||[];a.tarifler.push(r)}else{if(i<0)return true;r.id=v.id;a.tarifler[i]=r}OA.kaydet();return true};
/** Planlayıcı biçimi: malzeme kişi başı; kaç kişilik yoksa yazıldığı gibi (sabit) */
TR.planBicimi=function(r){var k=r.kisi||0;return{i:'t:'+r.id,ad:r.ad,og:r.ogun||'',kcal:r.kcal||null,b:null,et:null,sabit:!k,mz:r.mz.map(function(z){return{ad:z.ad,m:z.m?(k?z.m/k:z.m):0,b:z.m?(z.b||''):''}})}};
TR.anahtar=function(k){if(typeof k=='string'&&k.indexOf('t:')===0){var r=TR.al(k.slice(2));return r?{key:k,ad:r.ad,mz:r.mz,kisi:r.kisi||0}:null}var h=MP.TARIF[+k];return h?{key:String(h.i),ad:h.ad,mz:h.mz,kisi:1}:null};
/** Menüdeki ad bir tarifle (kullanıcı ya da hazır) eşleşirse */
TR.adla=function(ad){var k=MM.kucuk(ad).trim();if(!k)return null;var r=TR.liste().filter(function(x){return MM.kucuk(x.ad)==k})[0];if(r)return TR.anahtar('t:'+r.id);var h=MP.TARIF.filter(function(x){return MM.kucuk(x.ad)==k})[0];return h?TR.anahtar(h.i):null};
TR.sayiYaz=function(v){return String(Math.round(v*100)/100).replace('.',',')};
TR.miktar=function(z,k){return z.m?(TR.sayiYaz(z.m*k)+' '+(z.b||'')).trim():''};

// ---------- Markete ekle / Menüye koy ----------
TR.kisiVarsayilan=function(t){return t.kisi==1&&t.key.indexOf('t:')!==0?((OA.st().mplan||{}).kisi||2):t.kisi};
TR.eklenecek=function(key,kisi){var t=TR.anahtar(key);if(!t)return null;var kat=t.kisi&&kisi?kisi/t.kisi:1,var0={};OA.st().market.forEach(function(m){if(!m.al)var0[MM.kucuk(MM.ayristir(m).ad)]=1});
 var L=t.mz.map(function(z){return{ad:z.ad,mk:TR.miktar(z,kat),var:!!var0[MM.kucuk(z.ad)]}});return{t:t,L:L}};
TR.marketeDlg=function(key,kisi){var t=TR.anahtar(key);if(!t)return;kisi=kisi||TR.kisiVarsayilan(t);var E=TR.eklenecek(key,kisi),v=E.L.filter(function(x){return x.var}),y=E.L.length-v.length;
 OA.dlg('<h3>'+esc(E.t.ad)+' · markete ekle</h3><span class="oa-sub">'+(E.t.kisi?kisi+' kişi için':'Kaç kişilik yazılmadığı için miktarlar tarifteki gibi')+'</span><ul class="tr-ml">'+E.L.map(function(x){return '<li>'+esc(x.ad)+(x.mk?' · '+esc(x.mk):'')+(x.var?' <b>(listede var)</b>':'')+'</li>'}).join('')+'</ul><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button>'+
  (v.length?'<button type="button" class="oa-btn ghost" onclick="TR.marketeEkle(\''+jq(key)+'\','+(+kisi||0)+',true)">Hepsini ekle</button>':'')+'<button type="button" class="oa-btn" onclick="TR.marketeEkle(\''+jq(key)+'\','+(+kisi||0)+')"'+(y?'':' disabled')+'>'+(v.length?'Yalnız yenileri ekle ('+y+')':'Ekle ('+y+')')+'</button></div>')};
TR.marketeEkle=function(key,kisi,hepsi){var E=TR.eklenecek(key,kisi);if(!E)return 0;var a=OA.st(),ek=E.L.filter(function(x){return hepsi||!x.var}).map(function(x){return MM.yeniMadde(x.ad,x.mk||' ','','')});
 ek.forEach(function(x){if(x.mk===' '||x.mk==='')delete x.mk});if(!ek.length)return 0;a.market=a.market.concat(ek);var I={};ek.forEach(function(x){I[x.id]=1});
 OA.dlgKapat();MM.geriAl(ek.length+' madde markete eklendi',function(){var s=OA.st();s.market=s.market.filter(function(m){return !I[m.id]})});MM.bitir();return ek.length};
TR.menuDlg=function(key){var t=TR.anahtar(key);if(!t)return;
 OA.dlg('<h3>'+esc(t.ad)+' · menüye koy</h3><label class="oa-zl">Gün<input class="oa-in" type="date" id="trGun" value="'+MM.bugun()+'"></label><label class="oa-zl">Öğün<select class="oa-in" id="trOg"><option value="ogle">Öğle</option><option value="aksam" selected>Akşam</option></select></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="TR.menuyeKoy(\''+jq(key)+'\')">Koy</button></div>')};
TR.menuyeKoy=function(key){var t=TR.anahtar(key),g=document.getElementById('trGun'),o=document.getElementById('trOg');if(!t||!g||!/^\d{4}-\d{2}-\d{2}$/.test(g.value))return;var k=g.value+'-'+(o.value=='ogle'?'ogle':'aksam'),eski=OA.st().menu[k],D={};D[k]=t.ad;
 var yaz=function(){MM.menuYaz(D,t.ad+' menüye yazıldı')};OA.dlgKapat();if(eski&&eski!=t.ad.slice(0,60))confirmBox('Bu öğünde “'+esc(eski)+'” var. Üstüne yazılsın mı?',yaz,'Üstüne yaz');else yaz()};

// ---------- Kayıt / silme ----------
TR.duzDlg=function(id,aktarSira){var r=aktarSira!=null?TR.ui.aktar.L[aktarSira].r:(TR.al(id)||{mz:[],plan:true}),og=r.ogun||'';
 OA.dlg('<h3>'+(id||aktarSira!=null?'Tarifi düzenle':'Yeni tarif')+'</h3><label class="oa-zl">Tarif adı<input class="oa-in" id="trAd" maxlength="60" value="'+esc(r.ad||'')+'"></label>'+
  '<div class="ym-por2"><label class="oa-zl">Kaç kişilik<input class="oa-in" id="trKs" type="number" min="1" max="50" value="'+(r.kisi||'')+'"></label><label class="oa-zl">Kalori (kişi başı)<input class="oa-in" id="trKc" type="number" min="1" max="5000" value="'+(r.kcal||'')+'"></label></div>'+
  '<div class="mm-ust">'+Object.keys(TR.OGUN).map(function(k){return '<label class="mm-hap"><input type="checkbox" id="trO_'+k+'"'+(og.indexOf(k)>=0?' checked':'')+'> '+TR.OGUN[k]+'</label>'}).join('')+'</div>'+
  '<label class="oa-zl">Malzemeler (her satıra bir: ad miktar birim)<textarea class="oa-in ym-ta" id="trMz" rows="6">'+esc(r.mz.map(TR.satirYaz).join('\n'))+'</textarea></label>'+
  '<label class="oa-zl">Yapılışı<textarea class="oa-in ym-ta" id="trYp" rows="4" maxlength="1500">'+esc(r.yap||'')+'</textarea></label><label class="mm-hap"><input type="checkbox" id="trPl"'+(r.plan!==false?' checked':'')+'> Planlayıcı önerilerine kat</label>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="TR.kaydet(\''+jq(id||'')+'\''+(aktarSira!=null?','+aktarSira:'')+')">Kaydet</button></div>')};
TR.satirYaz=function(z){return z.ad+(z.m?' '+TR.sayiYaz(z.m)+' '+(z.b||'adet'):'')};
TR.malzeme=function(satir){var t=String(satir||'').replace(/^\s*(?:[-•*]\s*|\d{1,3}[.)]\s+)/,'').trim(),p=MM.bol(t,TR.BIRIM),q=/^(\d+(?:[.,]\d+)?)\s?(.*)$/.exec(p.mk);if(!t)return null;return q?{ad:p.ad,m:+q[1].replace(',','.'),b:MM.kucuk(q[2])}:{ad:t}};
TR.kaydet=function(id,aktarSira){var g=function(i){var e=document.getElementById(i);return e?e.value:''},ok=function(i){var e=document.getElementById(i);return !!(e&&e.checked)};
 // değişmeyen malzeme satırı yeniden ayrıştırılmaz: m/b/ad aynen kalır
 var es=aktarSira!=null?TR.ui.aktar.L[aktarSira].r:TR.al(id),eski=((es&&es.mz)||[]).slice(),mzOku=function(s){var i=eski.findIndex(function(z){return TR.satirYaz(z).trim()==s.trim()});return i<0?TR.malzeme(s):eski.splice(i,1)[0]};
 var r=TR.temizle({ad:g('trAd'),kisi:g('trKs'),kcal:g('trKc'),ogun:Object.keys(TR.OGUN).filter(function(k){return ok('trO_'+k)}).join(''),mz:g('trMz').split('\n').map(mzOku).filter(Boolean),yap:g('trYp'),plan:ok('trPl')});
 if(!r){toast('Tarif adını yaz');return}
 if(aktarSira!=null){var x=TR.ui.aktar.L[aktarSira];x.r=r;x.var=TR.ayniAd(r.ad);OA.dlgKapat();ORV.yenile();return}
 var a=OA.st();a.tarifler=a.tarifler||[];var i=a.tarifler.findIndex(function(z){return z.id==id});if(i>=0){r.id=id;a.tarifler[i]=r}else{r.id=uid();a.tarifler.push(r)}TR.ui.id=r.id;OA.dlgKapat();MM.bitir()};
TR.sil=function(ids){var a=OA.st(),sil=[];TR.liste().forEach(function(r,i){if(ids.indexOf(r.id)>=0)sil.push([i,r])});if(!sil.length)return;a.tarifler=TR.liste().filter(function(r){return ids.indexOf(r.id)<0});TR.ui.id='';
 MM.geriAl(sil.length+' tarif kaldırıldı',function(){var L=OA.st().tarifler=OA.st().tarifler||[];sil.forEach(function(x){if(!L.some(function(r){return r.id==x[1].id}))L.splice(Math.min(x[0],L.length),0,x[1])})});MM.bitir()};

// ---------- İçe aktarma ----------
TR.ayniAd=function(ad){var k=MM.kucuk(ad),r=TR.liste().filter(function(x){return MM.kucuk(x.ad)==k})[0];return r?r.id:''};
TR.ogunOku=function(s){s=MM.kucuk(s);return(/kahvaltı/.test(s)?'k':'')+(/öğle/.test(s)?'o':'')+(/(^|\s|,)ara/.test(s)?'s':'')+(/akşam/.test(s)?'a':'')};
TR.csvSatir=function(s,ay){var L=[],c='',q=false;for(var i=0;i<s.length;i++){var h=s[i];if(q){if(h=='"'){if(s[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==ay){L.push(c);c=''}else c+=h}L.push(c);return L.map(function(x){return x.trim()})};
/** Metin ya da CSV → [{r}|{ham}] */
TR.oku=function(metin){metin=String(metin||'').replace(/^\uFEFF/,'').replace(/\r/g,'').slice(0,200000);var ilk=MM.kucuk(metin.split('\n')[0]||''),L=[];
 if(/^"?tarif"?\s*[;,]\s*"?malzeme/.test(ilk)){var ay=ilk.indexOf(';')>=0?';':',',B=TR.csvSatir(ilk,ay),M={},S0=[];
  var al=function(c,ad){var i=B.indexOf(ad);return i>=0?(c[i]||''):''};
  metin.split('\n').slice(1).forEach(function(s){if(!s.trim())return;var c=TR.csvSatir(s,ay),ad=al(c,'tarif');if(!ad){L.push({ham:s});return}var k=MM.kucuk(ad),o=M[k];if(!o){o=M[k]={ad:ad,mz:[]};S0.push(o)}
   var mz=al(c,'malzeme');if(mz){var m=al(c,'miktar'),b=al(c,'birim');o.mz.push(m?{ad:mz,m:m,b:b}:{ad:mz})}if(al(c,'kişi'))o.kisi=al(c,'kişi');if(al(c,'öğün'))o.ogun=TR.ogunOku(al(c,'öğün'));if(al(c,'yapılış'))o.yap=al(c,'yapılış')});
  S0.forEach(function(o){var r=TR.temizle(o);L.push(r&&r.mz.length&&o.ad.length<=60?{r:r}:{ham:o.ad})})}
 else metin.split(/\n[ \t]*\n/).forEach(function(blok){var S1=blok.split('\n').map(function(x){return x.trim()}).filter(Boolean);if(!S1.length)return;var o={ad:S1[0],mz:[]},q;
  for(var i=1;i<S1.length;i++){var s=S1[i];if(q=/^(kaç kişilik|öğün|kalori|yapılışı)\s*:\s*/i.exec(MM.kucuk(s))){var v=s.slice(q[0].length);if(q[1]=='kaç kişilik')o.kisi=parseInt(v,10);else if(q[1]=='öğün')o.ogun=TR.ogunOku(v);else if(q[1]=='kalori')o.kcal=parseInt(v,10);else{o.yap=[v].concat(S1.slice(i+1)).filter(Boolean).join('\n');break}}else{var z=TR.malzeme(s);if(z)o.mz.push(z)}}
  var r=TR.temizle(o);L.push(r&&r.mz.length&&o.ad.length<=60&&o.ad.indexOf(':')<0?{r:r}:{ham:o.ad})});
 var gor={};return L.slice(0,100).map(function(x){if(!x.r)return x;var k=MM.kucuk(x.r.ad);x.var=TR.ayniAd(x.r.ad);x.ikinci=!!gor[k];gor[k]=1;x.guncelle=false;return x})};
TR.aktarAc=function(){TR.ui.aktar={metin:'',L:[]};TR.ui.sec=null;ORV.yenile()};
TR.aktarKapat=function(){TR.ui.aktar=null;ORV.yenile()};
TR.aktarOku=function(v){var A=TR.ui.aktar;if(!A)return;A.metin=v;A.L=TR.oku(v);var e=document.getElementById('trOn');if(e)e.innerHTML=TR.onizH()};
TR.dosya=function(inp){var f=inp.files&&inp.files[0];if(!f)return;if(f.size>200000){toast('Dosya çok büyük (en çok 200 KB)');return}var o=new FileReader();
 o.onload=function(){var t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(o.result)}catch(e){t=new TextDecoder('windows-1254').decode(o.result)}if(TR.ui.aktar){TR.ui.aktar.metin=t;TR.ui.aktar.L=TR.oku(t);ORV.yenile()}};o.readAsArrayBuffer(f)};
TR.aktarSay=function(){return TR.ui.aktar.L.filter(function(x){return x.r&&!x.ikinci&&(!x.var||x.guncelle)}).length};
TR.aktarSec=function(i,g){TR.ui.aktar.L[i].guncelle=!!g;var e=document.getElementById('trOn');if(e)e.innerHTML=TR.onizH()};
TR.aktarCikar=function(i){TR.ui.aktar.L.splice(i,1);var e=document.getElementById('trOn');if(e)e.innerHTML=TR.onizH()};
TR.bilgi=function(r){return[(r.kisi||'—')+' kişilik',r.ogun?r.ogun.split('').map(function(k){return TR.OGUN[k]}).join(', '):'Öğün —',r.mz.length+' malzeme',(r.kcal||'—')+' kcal'].join(' · ')};
TR.onizH=function(){var A=TR.ui.aktar,n=TR.aktarSay(),iyi=A.L.filter(function(x){return x.r}).length;
 var kart=A.L.map(function(x,i){var cikar='<button type="button" class="mm-uc" onclick="TR.aktarCikar('+i+')" aria-label="Çıkar">×</button>';
  if(!x.r)return OA.kart(OA.hd('',esc(x.ham),OA.kp('Anlaşılmadı','n')+cikar),'<span class="oa-sub">Malzemesi okunamadı; metni düzelt.</span>');
  var r=x.r,sec=x.var&&!x.ikinci?'<div class="oa-tabs">'+[[0,'Atla'],[1,'Güncelle']].map(function(s){return '<button type="button" class="mp-tab'+(x.guncelle==!!s[0]?' on':'')+'" aria-pressed="'+(x.guncelle==!!s[0])+'" onclick="TR.aktarSec('+i+','+s[0]+')">'+s[1]+'</button>'}).join('')+'</div>':'';
  return OA.kart(OA.hd('',esc(r.ad),OA.kp(x.ikinci?'Aynı ad iki kez':x.var?'Aynı ad var':'Yeni',x.var||x.ikinci?'o':'g')+cikar),'<span class="oa-sub">'+esc(TR.bilgi(r))+(r.yap?' · Yapılışı var':'')+'</span><ul class="tr-ml">'+r.mz.map(function(z){return '<li>'+esc(z.ad)+(z.m?' · '+esc(TR.miktar(z,1)):'')+'</li>'}).join('')+'</ul>'+sec+'<button type="button" class="oa-btn ghost sm" style="align-self:flex-start" onclick="TR.duzDlg(\'\','+i+')">Düzelt</button>')}).join('');
 return '<div class="mm-ust"><b>'+iyi+' tarif bulundu, '+(A.L.length-iyi)+' anlaşılmadı</b></div>'+kart+'<div class="mm-ust" style="justify-content:flex-end"><button type="button" class="oa-btn ghost sm" onclick="TR.aktarKapat()">Vazgeç</button><button type="button" class="oa-btn sm"'+(n?'':' disabled')+' onclick="TR.aktar()">'+n+' tarifi içe aktar</button></div>'};
TR.aktar=function(){var A=TR.ui.aktar;if(!A)return 0;var a=OA.st(),n=0,yeni={},eski=[];a.tarifler=a.tarifler||[];
 A.L.forEach(function(x){if(!x.r||x.ikinci)return;var r=Object.assign({},x.r),i=x.var?a.tarifler.findIndex(function(z){return z.id==x.var}):-1;
  if(x.var){if(!x.guncelle||i<0)return;eski.push(a.tarifler[i]);r.id=x.var;r.plan=a.tarifler[i].plan;a.tarifler[i]=r}else{if(a.tarifler.length>=300)return;r.id=uid();yeni[r.id]=1;a.tarifler.push(r)}n++});
 TR.ui.aktar=null;if(!n){ORV.yenile();return 0}
 MM.geriAl(n+' tarif içe aktarıldı',function(){var s=OA.st();s.tarifler=(s.tarifler||[]).filter(function(r){return !yeni[r.id]});eski.forEach(function(r){var i=s.tarifler.findIndex(function(z){return z.id==r.id});if(i>=0)s.tarifler[i]=r})});MM.bitir();return n};

// ---------- Sayfa ----------
TR.listeH=function(){var U=TR.ui,q=MM.kucuk(U.ara),L=TR.liste().filter(function(r){return !q||MM.kucuk(r.ad).indexOf(q)>=0}).slice().sort(function(a,b){return a.ad.localeCompare(b.ad,'tr')});
 if(!L.length)return OA.bos('liste',TR.liste().length?'Eşleşen tarif yok':'Henüz tarif yok',TR.liste().length?'':'Metin, .txt ya da .csv ile içe aktar ya da elle ekle.',110);
 return OA.kart('',L.map(function(r){var on=U.sec?!!U.sec[r.id]:U.id==r.id;return '<div class="mm-s'+(on?' on':'')+'"><button type="button" class="mm-tik" onclick="TR.tikla(\''+jq(r.id)+'\')" aria-pressed="'+on+'">'+(U.sec?'<span class="mm-ck y">'+ORV.svg('tik',12,3.4)+'</span>':'')+'<span class="mm-ic"><span class="mm-ad">'+esc(r.ad)+'</span><small>'+esc(TR.bilgi(r))+'</small></span></button></div>'}).join(''))};
TR.ara=function(v){TR.ui.ara=v;var e=document.getElementById('trL');if(e)e.innerHTML=TR.listeH()};
TR.tikla=function(id){var U=TR.ui;if(U.sec){if(U.sec[id])delete U.sec[id];else U.sec[id]=1}else{U.id=id;U.kisi=0}ORV.yenile()};
TR.secTog=function(){TR.ui.sec=TR.ui.sec?null:{};ORV.yenile()};
TR.secSil=function(){var I=Object.keys(TR.ui.sec||{});if(!I.length){toast('Önce tarif seç');return}TR.ui.sec=null;TR.sil(I)};
TR.kisiGit=function(n){var r=TR.al(TR.ui.id);if(!r||!r.kisi)return;TR.ui.kisi=Math.max(1,Math.min(50,(TR.ui.kisi||r.kisi)+n));ORV.yenile()};
TR.planTog=function(id){var r=TR.al(id);if(!r)return;r.plan=r.plan===false;MM.bitir()};
TR.detayH=function(){var r=TR.al(TR.ui.id);if(!r)return OA.bos('liste','Tarif seç','Soldaki listeden bir tarife dokun.',160);
 var kisi=TR.ui.kisi||r.kisi||0,k=r.kisi&&kisi?kisi/r.kisi:1,id=jq(r.id);
 return '<div class="mm-ust"><b class="tr-b">'+esc(r.ad)+'</b><span style="flex:1"></span><button type="button" class="oa-btn ghost sm" onclick="TR.duzDlg(\''+id+'\')">Düzenle</button><button type="button" class="oa-btn ghost sm" onclick="TR.sil([\''+id+'\'])">Sil</button></div><span class="oa-sub">'+esc(TR.bilgi(r))+'</span>'+
  OA.kart(OA.hd('','Malzemeler','<span class="oa-sub">'+r.mz.length+' adet</span>'),r.mz.map(function(z){return '<div class="tr-mz"><span>'+esc(z.ad)+'</span><span class="oa-sub">'+esc(TR.miktar(z,k)||'—')+'</span></div>'}).join('')||'<span class="oa-sub">Malzeme yazılmadı</span>')+
  (r.kisi?'<div class="mm-ust"><span>Kaç kişi için</span><span style="flex:1"></span><button type="button" class="oa-btn ghost sm" onclick="TR.kisiGit(-1)" aria-label="Bir kişi azalt">−</button><b>'+kisi+'</b><button type="button" class="oa-btn ghost sm" onclick="TR.kisiGit(1)" aria-label="Bir kişi artır">+</button></div>':'')+
  '<button type="button" class="oa-btn sm"'+(r.mz.length?'':' disabled')+' onclick="TR.marketeDlg(\'t:'+id+'\','+(kisi||0)+')">Malzemeleri markete ekle</button><button type="button" class="oa-btn ghost sm" onclick="TR.menuDlg(\'t:'+id+'\')">Menüye koy</button>'+
  OA.kart('','<div class="mm-ust"><span>Planlayıcı önerilerine kat'+(r.ogun?'':' <small class="oa-sub">(öğün seçilince katılır)</small>')+'</span><span style="flex:1"></span><button type="button" class="mm-cip'+(r.plan!==false?' on':'')+'" aria-pressed="'+(r.plan!==false)+'" onclick="TR.planTog(\''+id+'\')">'+(r.plan!==false?'Açık':'Kapalı')+'</button></div>')+
  OA.kart(OA.hd('','Yapılışı'),'<span class="ym-pre">'+(r.yap?esc(r.yap):'—')+'</span>')};
TR.sayfa=function(){var U=TR.ui,A=U.aktar;
 if(A)return '<div class="mm-yan"><div class="mm-sut"><div class="mm-ust"><b>Tarif içe aktar</b><span style="flex:1"></span><button type="button" class="oa-btn ghost sm" onclick="TR.aktarKapat()">Kapat</button></div><label class="mm-hap">Dosya seç (.txt, .csv) <input type="file" accept=".txt,.csv,text/plain,text/csv" onchange="TR.dosya(this)" aria-label="Tarif dosyası"></label>'+
  '<textarea class="oa-in mm-ta" id="trTa" aria-label="Tarif metni" placeholder="Tarif adı&#10;Malzeme miktar&#10;Kaç kişilik: …&#10;Öğün: …&#10;Yapılışı: …&#10;&#10;Tarif adı …" oninput="TR.aktarOku(this.value)">'+esc(A.metin)+'</textarea></div><div class="mm-sut" id="trOn">'+TR.onizH()+'</div></div>';
 return '<div class="mm-yan mm-tarifler"><div class="mm-sut"><div class="mm-ust"><input class="oa-in" style="flex:1" placeholder="Tarif ara" aria-label="Tarif ara" value="'+esc(U.ara)+'" oninput="TR.ara(this.value)"><button type="button" class="oa-btn ghost sm" onclick="TR.secTog()">'+(U.sec?'Bitti':'Seç')+'</button></div><div id="trL">'+TR.listeH()+'</div>'+
  '<div class="mm-ust">'+(U.sec?'<button type="button" class="oa-btn sm" onclick="TR.secSil()">Seçilenleri kaldır ('+Object.keys(U.sec).length+')</button>':'<button type="button" class="oa-btn sm" onclick="TR.aktarAc()">Tarif içe aktar</button><button type="button" class="oa-btn ghost sm" onclick="TR.duzDlg(\'\')">Elle yeni tarif</button>')+'</div></div><div class="mm-sut">'+TR.detayH()+'</div></div>'};
