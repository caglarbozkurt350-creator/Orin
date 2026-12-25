// ========================================================================
// Orvane 0.9.29 · Cep harçlığı düzenleme (orv-butce-koruma.js'ten sonra yüklenir). Kullanıcı onayı 2026-12-06.
//  1. Aylık harçlık tutarı kişi başı (c: Çağlar, e: Kübra) ay ay: S.orvA.cep.aylik[k] = [{ay:'YYYY-AA', t, ts, kim, eski?}].
//     Bir tutar girildiği aydan itibaren geçerlidir; geçmiş ayın tutarı değiştirilemez.
//     Bakiye modunda program her ay BİR KEZ tutarı Aile Bütçesinden cebe aktarır (program kaydı, S.orvA.cep.uyg[k+ay] = aktarılan).
//     Bu ayın tutarı sonradan değişirse yalnız fark aktarılır. Aile Bütçesi toplamı ve aylık gelir değişmez.
//  2. Cep harcama / gelir / kayıt dışı harcama kaydı düzeltilir (eski değer nota yazılır) ya da onayla silinir.
//     Silinen kayıt S.orvA.cepCop'a gider (kalıcı silinmez) ve geri alınabilir. Bakiye GG.guncelle / GG.silKayit / BKR.isle ile güncellenir.
//  3. Bakiye düzelt: düşük → Kayıt dışı harcama (OA.bakBildir); yüksek → gelir yazılmaz, fark Aile → cep aktarımı (BKK.cepFark).
//  4. Aktar: Aile → cep (OA.cepIste) ve cep → Aile (yeni). Tek "transfer" kaydı; Aile Bütçesi toplamı ve gelir değişmez.
//  5. Telefon olayları: Çağlar (orvane_olay) cep_tutar, cep_duzelt, cep_sil, cep_geri, cep_bakiye, cep_aktar;
//     eş (orvane_aile_olay) es_cep_*. Herkes yalnız kendi cebini değiştirir. Supabase tür kısıtı: supabase/0929-cep.sql.
//     Telefona OAI.ortak().cepX gider: {ay, c:{bak,bek,aylik,plan,h,sil}, e:{…}, eKapali}.
// Hiçbir eski özellik silinmez; işlevler sarmalanır. Program kendiliğinden kayıt silmez.
// ========================================================================
var OC=window.OC||{};
(function(){
var r2=function(n){return Math.round((+n||0)*100)/100};
var ayK=function(t){return String(t||'').slice(0,7)};
var bugun=function(){return OA.bugunKey()};
var buAy=function(){return bugun().slice(0,7)};
var BK={c:'cagla',e:'kubra'},AD={c:'Çağlar',e:'Kübra'};
var AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var ayAd=function(ay){var p=String(ay||'').split('-');return p.length==2?AYU[+p[1]-1]+' '+p[0]:String(ay||'')};
var ayEk=function(ay,d){var y=+ay.slice(0,4),m=+ay.slice(5,7)-1+d;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+String(m+1).padStart(2,'0')};
var tl=function(n){return OA.tl?OA.tl(n):String(n)};
var tl2=function(n){return (r2(n)).toLocaleString('tr-TR',{maximumFractionDigits:2})+' ₺'};
var e_=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s)};
var kaydet=function(){try{OA.kaydet()}catch(e){}};
var tutarOku=function(x){if(typeof GG!='undefined'&&GG.tutarOku)return GG.tutarOku(x);var t=r2(+String(x==null?'':x).replace(',','.')||0);return t>0?t:0};
// Telefondan gelen tutar (0 da olabilir): 1.900 · 1.900,50 · 1900.5
var tutar0=function(x){if(typeof x=='number')return r2(x);var s=String(x==null?'':x).trim();if(s==='')return NaN;if(/^0+([.,]0+)?$/.test(s))return 0;var t=tutarOku(s);return t>0?t:NaN};
var tarihOk=function(t){return /^\d{4}-\d{2}-\d{2}$/.test(t||'')&&!isNaN(new Date(t+'T12:00'))};
var gunAd=function(t){return OA.gunKisa?OA.gunKisa(t):t};
var izVar=function(id){return typeof BKK!='undefined'&&BKK.izVar?BKK.izVar(id):false};
var izEkle=function(id){if(typeof BKK!='undefined'&&BKK.izEkle)BKK.izEkle(id)};

// ---------- Durum ----------
OC.st=function(){var a=OA.st();if(!a.cep)a.cep={c:30,e:20};if(!a.cep.aylik||typeof a.cep.aylik!='object')a.cep.aylik={};
 ['c','e'].forEach(function(k){if(!Array.isArray(a.cep.aylik[k]))a.cep.aylik[k]=[]});if(!a.cep.uyg||typeof a.cep.uyg!='object')a.cep.uyg={};
 if(!Array.isArray(a.cepCop))a.cepCop=[];if(!Array.isArray(a.hareket))a.hareket=[];return a};
// Kübra'nın cep harçlığı kapalıysa (oran 0) harcamaları Aile Bütçesinden düşer; aylık tutar uygulanmaz
OC.kapali=function(k){var a=OA.st();return k=='e'&&a.cep&&a.cep.e===0};

// ---------- 1) Aylık tutar ----------
OC.aylik=function(k,ay){var v=null;OC.st().cep.aylik[k].forEach(function(x){if(x.ay<=ay&&(!v||x.ay>=v.ay))v=x});return v?v.t:null};
OC.plan=function(k){var ay=buAy();return OC.st().cep.aylik[k].filter(function(x){return x.ay>ay}).map(function(x){return{ay:x.ay,t:x.t}})};
// Döner {ok, aktar:[…]} | {hata}. zaten: bu ayın harçlığı cebe zaten eklendi (ilk girişte aktarma yapılmaz)
OC.aylikKaydet=function(k,ay,t,kim,zaten){if(!BK[k])return{hata:'Kişi tanınmadı'};
 if(!/^\d{4}-\d{2}$/.test(ay||''))return{hata:'Ayı seç'};if(ay<buAy())return{hata:'Geçmiş ayın tutarı değiştirilemez'};
 t=r2(t);if(!isFinite(t)||t<0||t>1e7)return{hata:'Tutarı yaz'};
 var a=OC.st(),L=a.cep.aylik[k],x=L.filter(function(y){return y.ay==ay})[0],now=Date.now();
 if(x){if(r2(x.t)==t)return{ok:true,aktar:[]};x.eski=(x.eski||[]).concat([{t:x.t,ts:x.ts,kim:x.kim}]).slice(-20);x.t=t;x.ts=now;x.kim=kim||'masaüstünden'}
 else L.push({ay:ay,t:t,ts:now,kim:kim||'masaüstünden'});
 L.sort(function(p,q){return p.ay<q.ay?-1:1});
 if(ay==buAy()&&zaten&&a.cep.uyg[k+ay]==null)a.cep.uyg[k+ay]=t;
 var s=OC.aylikIsle();kaydet();return{ok:true,aktar:s}};
// Bu ayın aylık harçlığını (ya da tutar değiştiyse farkını) bir kez aktarır. Yalnız bakiye modunda.
OC.aylikIsle=function(){var a=OC.st(),ay=buAy(),L=[];if(a.cep.mod!='bakiye')return L;
 ['c','e'].forEach(function(k){var t=OC.aylik(k,ay);if(t==null||OC.kapali(k))return;var key=k+ay,u=a.cep.uyg[key],d=r2(t-(u==null?0:u));
  if(Math.abs(d)<0.005){if(u==null)a.cep.uyg[key]=t;return}
  var yaz=(u==null?'Aylık cep harçlığı · ':'Aylık harçlık değişti · ')+ayAd(ay)+' · program kaydı',r;
  if(d>0)r=OC.aktar(k,'cep',d,yaz,null,ay);
  else{var B=a.bak&&a.bak[BK[k]],m=B?Math.min(-d,Math.max(0,r2(B.t))):0;r=m>0?OC.aktar(k,'aile',m,yaz,null,ay):{ok:true,t:0};if(r.ok&&m<-d-0.005)r.eksik=r2(-d-m)}
  a.cep.uyg[key]=t;if(r&&r.ok&&r.t)L.push({k:k,d:d>0?r.t:-r.t,eksik:r.eksik||0})});
 if(L.length)kaydet();return L};

// ---------- 4) Aktarım ----------
// yon 'cep': Aile Bütçesi → cep; 'aile': cep → Aile Bütçesi. Döner {ok,t} | {hata}
OC.aktar=function(k,yon,t,kim,olay,aylikAy){if(!BK[k])return{hata:'Kişi tanınmadı'};t=r2(t);if(!(t>0)||t>1e7)return{hata:'Tutarı yaz'};
 var a=OC.st(),bk=BK[k],now=Date.now(),h;
 if(yon=='cep'){var n0=a.hareket.length,b=OA.cepIste(k,t,kim||'masaüstünden',null);if(!b)return{hata:'Aktarılamadı'};h=a.hareket[a.hareket.length-1];if(a.hareket.length<n0)h=null}
 else{var B=a.bak&&a.bak[bk];if(!B)return{hata:AD[k]+' cep bakiyesi bildirilmemiş'};if(B.t<t-0.005)return{hata:'Cepte '+tl2(B.t)+' var; daha fazlası aktarılamaz'};
  B.t=r2(B.t-t);B.ts=now;h={id:uid(),tur:'transfer',ad:AD[k]+' cebi → Aile Bütçesi',alt:'bugün · '+(kim||'masaüstünden')+' · gelir/gider değil',tutar:t,ts:now};a.hareket.push(h);
  if(a.hareket.length>200)a.hareket.splice(0,a.hareket.length-200)}
 if(h&&h.tur=='transfer'){h.cep=k;h.yon=yon;if(aylikAy)h.aylik=aylikAy}
 kaydet();return{ok:true,t:t,b:a.bak[bk]}};

// ---------- 2) Kayıtlar: düzelt / sil / geri al ----------
OC.sahip=function(r){if(!r||r.kim=='sirket')return null;if(r.hk=='c'||r.hk=='e')return r.hk;if(r.kd=='cagla'||r.bakEk=='cagla'&&r.kaynak=='bakiye')return 'c';if(r.kd=='kubra'||r.bakEk=='kubra'&&r.kaynak=='bakiye')return 'e';return null};
var ESKI=/\s*\[(eski|düzeltildi)[^\]]*\]/g;
OC.aciklama=function(r){var n=String(r.not||'').replace(ESKI,'').trim();return n||String(r.kalem||'')};
OC.kayitlar=function(k,ay){return (typeof fnS=='function'?fnS().kayit:[]).filter(function(r){return OC.sahip(r)==k&&(!ay||ayK(r.tarih)==ay)})};
OC.duzelt=function(id,o,kim,k){var r=typeof GG!='undefined'?GG.bul(id):null;if(!r||!OC.sahip(r))return{hata:'Kayıt bulunamadı'};if(k&&OC.sahip(r)!=k)return{hata:'Yalnız kendi cebinin kaydı düzeltilir'};
 if(GG.kilit&&GG.kilit(r))return{hata:'Bordro kaydı buradan düzeltilmez'};
 var t=o.tutar==null?+r.tutar:tutarOku(o.tutar);if(!t)return{hata:'Tutarı yaz'};var tarih=o.tarih&&tarihOk(o.tarih)?o.tarih:r.tarih;
 var yeniAc=o.not==null?OC.aciklama(r):String(o.not).replace(/[\[\]]/g,'').trim().slice(0,120);
 if(r2(t)==r2(r.tutar)&&tarih==r.tarih&&yeniAc==OC.aciklama(r))return{ok:true,ayni:true};
 var izler=(String(r.not||'').match(ESKI)||[]).map(function(s){return s.trim()}),simdi=new Date(),gs=String(simdi.getDate()).padStart(2,'0')+'.'+String(simdi.getMonth()+1).padStart(2,'0');
 izler.push('[eski: '+tl2(r.tutar)+(tarih!=r.tarih?', '+r.tarih:'')+(yeniAc!=OC.aciklama(r)?', “'+OC.aciklama(r).slice(0,30)+'”':'')+' · '+gs+' '+(kim||'masaüstünden')+']');
 var not=((yeniAc&&yeniAc!=r.kalem?yeniAc:'')+' '+izler.join(' ')).trim().slice(0,200);
 var y=GG.guncelle(id,{tutar:String(t),tarih:tarih,not:not});if(!y)return{hata:'Kaydedilemedi'};kaydet();return{ok:true,r:y}};
OC.sil=function(id,kim,k){var r=typeof GG!='undefined'?GG.bul(id):null;if(!r||!OC.sahip(r))return{hata:'Kayıt bulunamadı'};if(k&&OC.sahip(r)!=k)return{hata:'Yalnız kendi cebinin kaydı silinir'};
 var c=JSON.parse(JSON.stringify(r)),sk=OC.sahip(r);if(!GG.silKayit(id))return{hata:'Silinemedi'};
 var a=OC.st();a.cepCop.push({id:'cc'+uid(),k:sk,r:c,ts:Date.now(),kim:kim||'masaüstünden'});kaydet();return{ok:true}};
OC.geriAl=function(cid,kim,k){var a=OC.st(),c=a.cepCop.filter(function(x){return x.id==cid})[0];if(!c)return{hata:'Silinen kayıt bulunamadı'};if(k&&c.k!=k)return{hata:'Yalnız kendi cebinin kaydı geri alınır'};
 if(GG.bul(c.r.id)){a.cepCop=a.cepCop.filter(function(x){return x.id!=cid});kaydet();return{ok:true,zaten:true}}
 var r=JSON.parse(JSON.stringify(c.r)),kd=GG.kdHer&&GG.kdHer(r);if(!kd){delete r.bakDus;if(r.bakEk!='duzeltme')delete r.bakEk}
 fnS().kayit.push(r);if(typeof BKK!='undefined'&&BKK.silinen){var L=BKK.silinen(),i=L.indexOf(String(r.id));if(i>=0)L.splice(i,1)}
 if(!kd&&typeof BKR!='undefined'&&BKR.isle)BKR.isle(r);a.cepCop=a.cepCop.filter(function(x){return x.id!=cid});kaydet();return{ok:true,r:r}};

// ---------- 3) Bakiye düzelt ----------
OC.bakiye=function(k,t,kim){if(!BK[k])return{hata:'Kişi tanınmadı'};t=r2(t);if(!isFinite(t)||t<0||t>1e8)return{hata:'Tutarı yaz'};var bk=BK[k],bek=OA.bakBeklenen(bk);
 if(bek!=null&&t>bek+0.005&&typeof BKK!='undefined'&&BKK.cepFark){var r=BKK.cepFark(bk,t);if(r)return{ok:true,aktar:r.fark}}
 var s=OA.bakBildir(bk,t,kim||'uygulamadan');kaydet();return{ok:true,kd:s&&s.kayit&&s.fark<0?-s.fark:0}};

// ---------- Liste (masaüstü ve telefon) ----------
var LEGACY={c:/→\s*Çağlar cep/,e:/→\s*Kübra cep/};
OC.liste=function(k,ay){var L=[],a=OC.st();
 OC.kayitlar(k,ay).forEach(function(r){var kd=GG.kdHer&&GG.kdHer(r);L.push({id:r.id,tarih:r.tarih,tur:kd?'kd':r.tur=='gelir'?'gelir':'harcama',ad:OC.aciklama(r),tutar:+r.tutar||0,ts:r.ts||0,duzen:!(GG.kilit&&GG.kilit(r)),duzeltildi:ESKI.test(r.not||'')});ESKI.lastIndex=0});
 a.hareket.forEach(function(h){if(h.tur!='transfer')return;if(!(h.cep==k||(!h.cep&&LEGACY[k].test(h.ad||''))))return;var d=new Date(h.ts||0),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  if(ay&&ayK(t)!=ay)return;L.push({id:h.id,tarih:t,tur:h.aylik?'aylik':'aktarim',ad:h.ad,tutar:+h.tutar||0,ts:h.ts||0,duzen:false,yon:h.yon||'cep'})});
 L.sort(function(x,y){return x.tarih<y.tarih?1:x.tarih>y.tarih?-1:(y.ts||0)-(x.ts||0)});return L};
OC.silinenler=function(k){return OC.st().cepCop.filter(function(c){return !k||c.k==k}).slice().reverse()};

// ---------- Telefona giden özet ----------
OC.ozet=function(){var a=OC.st(),ay=buAy(),son=(function(){var d=new Date(Date.now()-45*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})(),o={ay:ay,eKapali:OC.kapali('e')?1:0};
 ['c','e'].forEach(function(k){var B=a.bak&&a.bak[BK[k]],bek=null;try{bek=OA.bakBeklenen(BK[k])}catch(e){}
  o[k]={bak:B?r2(B.t):null,bek:bek==null?null:r2(bek),aylik:OC.aylik(k,ay),plan:OC.plan(k).map(function(x){return[x.ay,x.t]}),
   h:OC.liste(k).filter(function(x){return !son||x.tarih>=son}).slice(0,40).map(function(x){return[x.id,x.tarih,x.tur,String(x.ad||'').slice(0,40),r2(x.tutar),x.duzen?1:0]}),
   sil:OC.silinenler(k).slice(0,15).map(function(c){return[c.id,c.r.tarih,OC.aciklama(c.r).slice(0,40),r2(c.r.tutar)]})}});
 return o};
if(typeof OAI!='undefined'&&OAI.ortak){var _oz=OAI.ortak;OAI.ortak=function(){var o=_oz.apply(this,arguments);try{o.cepX=OC.ozet()}catch(e){if(window.console)console.warn('[cep] özet',e)}return o}}

// ---------- 5) Telefon olayları ----------
OC.OLAY={cep_tutar:'c',cep_duzelt:'c',cep_sil:'c',cep_geri:'c',cep_bakiye:'c',cep_aktar:'c',es_cep_tutar:'e',es_cep_duzelt:'e',es_cep_sil:'e',es_cep_geri:'e',es_cep_bakiye:'e',es_cep_aktar:'e'};
OC.olay=function(e){var k=OC.OLAY[e&&e.tur];if(!k||!e.id)return false;var iz='co'+e.id;if(izVar(iz))return false;var v=e.veri||{},tur=e.tur.replace(/^es_/,''),kim=AD[k]+' telefondan',r={hata:'tanınmadı'};
 try{if(tur=='cep_tutar')r=OC.aylikKaydet(k,v.ay,tutar0(v.tutar),kim,!!v.zaten);
  else if(tur=='cep_duzelt')r=OC.duzelt(v.id,{tutar:v.tutar,tarih:v.tarih,not:v.not},kim,k);
  else if(tur=='cep_sil')r=OC.sil(v.id,kim,k);
  else if(tur=='cep_geri')r=OC.geriAl(v.id,kim,k);
  else if(tur=='cep_bakiye')r=OC.bakiye(k,tutar0(v.tutar),kim);
  else if(tur=='cep_aktar')r=OC.aktar(k,v.yon=='aile'?'aile':'cep',tutarOku(v.tutar),kim,null)}catch(x){r={hata:x.message}}
 izEkle(iz);
 if(r.hata){if(typeof BKK!='undefined'&&BKK.not)BKK.not('cn'+e.id,AD[k]+' telefonundan gelen cep işlemi uygulanmadı',r.hata,0);if(window.console)console.warn('[cep]',e.tur,r.hata)}
 kaydet();try{if(typeof ORV!='undefined'&&ORV.yenile)ORV.yenile()}catch(x){}return !r.hata};
if(typeof bulutUygula=='function'){var _bu=bulutUygula;bulutUygula=function(e){if(e&&OC.OLAY[e.tur]=='c')return OC.olay(e);return _bu.apply(this,arguments)}}
if(typeof OAI!='undefined'&&OAI.uygula){Object.keys(OC.OLAY).forEach(function(t){if(OC.OLAY[t]=='e')OAI.ES_TUR[t]=1});
 var _uy=OAI.uygula;OAI.uygula=function(e,kaynak){if(e&&OC.OLAY[e.tur]){if(kaynak=='es'?OC.OLAY[e.tur]!='e':OC.OLAY[e.tur]!='c')return false;return OC.olay(e)}return _uy.apply(this,arguments)}}

// ---------- Masaüstü ekranı (tasarım: Claude Design · Cep harçlığı 0.9.29) ----------
OC.ui={k:'c',ay:null,sil:false};
var KUTU='border-radius:20px;padding:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);display:flex;flex-direction:column;gap:6px';
var HAP={harcama:['harcama','rgba(255,173,107,.18)','#ffcf9e'],gelir:['gelir','rgba(107,229,133,.16)','#a7f3b5'],kd:['kayıt dışı','rgba(252,165,165,.16)','#fecaca'],aktarim:['aktarım','rgba(127,232,248,.16)','#a8f0fb'],aylik:['aylık','rgba(196,176,255,.18)','#d9ccff']};
function ov(html,gen){var o=document.getElementById('ov');if(!o)return;o.innerHTML='<div class="dl" style="max-width:'+(gen?'min(980px,94vw)':'440px')+';width:'+(gen?'980px':'440px')+';max-height:90vh;overflow:auto"><div class="oa-dlg" style="max-width:none;width:auto">'+html+'</div></div>';o.style.display='flex';setTimeout(function(){var e=o.querySelector('input');if(e&&!gen)e.focus()},30)}
function kapat(){if(typeof cfNo=='function')cfNo()}
function yenile(){try{ORV.yenile()}catch(e){}}
function ayListe(){var a=OC.st(),ay=buAy(),S={};S[ay]=1;OC.kayitlar('c').concat(OC.kayitlar('e')).forEach(function(r){if(r.tarih)S[ayK(r.tarih)]=1});for(var i=1;i<6;i++)S[ayEk(ay,-i)]=1;return Object.keys(S).sort().reverse().slice(0,24)}
OC.ac=function(k,ay){OC.ui.k=BK[k]?k:OC.ui.k;OC.ui.ay=ay||OC.ui.ay||buAy();OC.panel()};
OC.panel=function(){var k=OC.ui.k,ay=OC.ui.ay||buAy(),a=OC.st(),B=a.bak&&a.bak[BK[k]],L=OC.liste(k,ay),har=OC.kayitlar(k,buAy()).filter(function(r){return r.tur=='gider'}).reduce(function(s,r){return s+(+r.tutar||0)},0);
 var sekme=['c','e'].map(function(x){return '<button type="button" role="tab" aria-selected="'+(x==k)+'" class="oa-btn'+(x==k?'':' ghost')+' sm" onclick="OC.ac(\''+x+'\')">'+(window.ORV&&ORV.avatar?ORV.avatar(x=='c'?'cagla':'kubra',20):'')+AD[x]+'</button>'}).join('');
 var t0=OC.aylik(k,buAy()),gecerli=a.cep.aylik[k].filter(function(x){return x.ay<=buAy()}).slice(-1)[0],tg=a.cep.aylik[k].slice().reverse().slice(0,5);
 var h='<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap"><div><span class="oa-sub">Ailem › Bütçe › Cep harçlığı</span><h3 style="font-size:20px;margin-top:2px">Cep Harçlığı · '+AD[k]+'</h3></div><div role="tablist" aria-label="Kişi" style="display:flex;gap:6px">'+sekme+'</div></div>';
 if(OC.kapali(k))h+='<div class="oa-uy"><span>Kübra’nın cep harçlığı kapalı (%0): harcamaları Aile Bütçesinden düşer, aylık tutar uygulanmaz.</span></div>';
 h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">'+
  '<section style="'+KUTU+'"><span class="oa-sub">Cep bakiyesi</span><b style="font-size:26px">'+(B?tl2(B.t):'—')+'</b><span class="oa-sub">'+(B?'Son bildirim · '+(OA.tarihSaat?OA.tarihSaat(B.bts||B.ts):''):'Bakiye bildirilmedi')+' · bu ay harcanan '+tl2(har)+'</span>'+
   '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><button type="button" class="oa-btn ghost sm" onclick="OC.bakDlg(\''+k+'\')">Bakiye düzelt</button><button type="button" class="oa-btn ghost sm" onclick="OC.aktarDlg(\''+k+'\')">Aktar ⇄ Aile Bütçesi</button></div></section>'+
  '<section style="'+KUTU+'"><span class="oa-sub">Aylık harçlık · '+ayAd(buAy())+'</span><b style="font-size:26px">'+(t0==null?'—':tl2(t0))+'</b><span class="oa-sub">'+(a.cep.mod=='bakiye'?'Ayın ilk açılışında Aile Bütçesinden cebe bir kez aktarılır. Aile Bütçesi toplamı ve gelir değişmez.':'Yüzde modunda harçlık bu tutardır (aktarım yapılmaz).')+'</span><button type="button" class="oa-btn sm" style="align-self:flex-start;margin-top:4px" onclick="OC.tutarDlg(\''+k+'\')">Tutarı değiştir</button></section>'+
  '<section style="'+KUTU+'"><span class="oa-sub">Tutar geçmişi</span>'+tg.map(function(x){return '<div style="display:flex;justify-content:space-between;font-size:13px"><span>'+e_(ayAd(x.ay))+'’dan itibaren'+(x===gecerli?' · bu ay geçerli':x.ay<buAy()?' · geçmiş':'')+'</span><b>'+tl2(x.t)+'</b></div>'}).join('')+
   (a.cep.aylik[k].length?'':'<span class="oa-sub">Tutar girilmemiş.</span>')+'<span class="oa-sub" style="font-size:11.5px">Geçmiş ayların tutarı değiştirilemez.</span></section></div>';
 var sat=L.length?L.map(function(x){var p=HAP[x.tur]||HAP.harcama,isr=x.tur=='gelir'||(x.tur!='harcama'&&x.tur!='kd'&&x.yon!='aile')?'+':'−';
  return '<tr style="border-top:1px solid rgba(255,255,255,.08)"><td style="padding:8px;color:var(--yazi3);white-space:nowrap">'+e_(gunAd(x.tarih))+'</td><td style="padding:8px"><span style="font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:'+p[1]+';color:'+p[2]+'">'+p[0]+'</span></td><td style="padding:8px">'+e_(x.ad)+(x.duzeltildi?' <span class="oa-sub">· düzeltildi</span>':'')+'</td><td style="padding:8px;text-align:right;font-weight:700;white-space:nowrap">'+isr+tl2(x.tutar)+'</td><td style="padding:8px;text-align:right;white-space:nowrap">'+
   (x.duzen?'<button type="button" class="oa-btn ghost sm" aria-label="Düzelt" onclick="OC.duzeltDlg(\''+e_(x.id)+'\')">Düzelt</button> <button type="button" class="oa-btn ghost sm" style="color:var(--g-kotu)" aria-label="Sil" onclick="OC.silOnay(\''+e_(x.id)+'\')">Sil</button>':'<span class="oa-sub">'+(x.tur=='aylik'?'Program kaydı · tutarı değiştir':'Aktarım · ters aktarımla düzeltilir')+'</span>')+'</td></tr>'}).join(''):'<tr><td colspan="5" style="padding:14px 8px" class="oa-sub">Bu ay cep hareketi yok.</td></tr>';
 var aylar=ayListe().map(function(x){return '<option value="'+x+'"'+(x==ay?' selected':'')+'>'+ayAd(x)+'</option>'}).join('');
 h+='<section style="'+KUTU+';gap:10px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><b style="font-size:15px">Cep hareketleri</b><span style="display:flex;gap:8px;align-items:center"><label class="oa-sub" style="display:flex;gap:6px;align-items:center">Ay <select class="oa-in" style="height:34px" onchange="OC.ac(OC.ui.k,this.value)">'+aylar+'</select></label><button type="button" class="oa-btn sm" onclick="OC.harcamaDlg(\''+k+'\')">+ Harcama</button></span></div>'+
  '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px;min-width:620px"><thead><tr style="text-align:left;color:var(--yazi3);font-size:12px"><th style="padding:6px 8px">Tarih</th><th style="padding:6px 8px">Tür</th><th style="padding:6px 8px">Açıklama</th><th style="padding:6px 8px;text-align:right">Tutar</th><th style="padding:6px 8px;text-align:right">İşlem</th></tr></thead><tbody>'+sat+'</tbody></table></div>';
 var S=OC.silinenler(k);
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);flex-wrap:wrap"><span class="oa-sub">Silinenler ('+S.length+'). Geri alınca bakiye de eski haline döner. Kalıcı silinmez.</span><button type="button" class="oa-btn ghost sm" onclick="OC.ui.sil=!OC.ui.sil;OC.panel()">'+(OC.ui.sil?'Gizle':'Silinenleri göster')+'</button></div>';
 if(OC.ui.sil)h+=S.length?S.map(function(c){return '<div class="oa-row"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:13px">'+e_(OC.aciklama(c.r))+' · '+tl2(c.r.tutar)+'</b><span class="oa-sub">'+e_(gunAd(c.r.tarih))+' · silindi '+(OA.tarihSaat?OA.tarihSaat(c.ts):'')+' · '+e_(c.kim||'')+'</span></span><button type="button" class="oa-btn ghost sm" onclick="OC.geriAlUi(\''+jq(c.id)+'\')">Geri al</button></div>'}).join(''):'<span class="oa-sub">Silinen kayıt yok.</span>';
 h+='</section><ul class="oa-lis" style="font-size:12.5px"><li>Harcama/gelir düzeltilince ya da silinince cep ve Aile Bütçesi bakiyesi farkı kadar güncellenir; eski değer nota yazılır.</li><li>Program kendiliğinden kayıt silmez; silme onay ister ve geri alınabilir.</li><li>Bakiye düşük bildirilirse fark “Kayıt dışı harcama” olur; yüksekse gelir yazılmaz, istersen Aile Bütçesinden aktarım olarak eklenir.</li><li>Aktarım iki tarafta tek kayıttır; Aile Bütçesi toplamı ve aylık gelir değişmez.</li></ul>'+
  '<div class="acts"><button type="button" class="oa-btn ghost" onclick="OC.kapat()">Kapat</button></div>';
 ov(h,true)};
OC.kapat=function(){kapat();yenile()};
function geri(){OC.panel()}
function alan(id){var e=document.getElementById(id);return e?e.value:''}
OC.tutarDlg=function(k){var ay=buAy(),a=OC.st(),ops=[0,1,2,3,4,5].map(function(i){var x=ayEk(ay,i);return '<option value="'+x+'">'+ayAd(x)+(i?'':' (bu ay)')+'</option>'}).join(''),ilk=a.cep.uyg[k+ay]==null&&a.cep.mod=='bakiye';
 ov('<h3>Aylık harçlık · '+AD[k]+'</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="oa-zl">Yeni tutar (₺)<input class="oa-in" id="ocT" inputmode="decimal" placeholder="ör. 5.000"></label><label class="oa-zl">Geçerli olduğu ay<select class="oa-in" id="ocA" onchange="var z=document.getElementById(\'ocZw\');if(z)z.style.display=this.value==\''+ay+'\'?\'\':\'none\'">'+ops+'</select></label></div>'+
  (ilk?'<label id="ocZw" style="display:flex;gap:8px;align-items:flex-start;font-size:12.5px"><input type="checkbox" id="ocZ" style="margin-top:2px">Bu ayın harçlığı cebe zaten eklendi (şimdi aktarma)</label>':'')+
  (OC.kapali(k)?'<span class="oa-sub" style="color:var(--g-kotu)">Kübra’nın cep harçlığı kapalı (%0); tutar kaydedilir ama aktarılmaz.</span>':'')+
  '<span class="oa-sub">Seçilen aydan itibaren geçerli; geçmiş aylar değişmez. Bu ay seçilirse önceki tutarla fark hemen cebe ya da Aile Bütçesine aktarılır. Gelir artmaz.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OC.panel()">Vazgeç</button><button type="button" class="oa-btn" onclick="OC.tutarKaydet(\''+k+'\')">Kaydet</button></div>')};
OC.tutarKaydet=function(k){var v=alan('ocT'),t=typeof OA.okuTL=='function'?OA.okuTL(v):+v,z=document.getElementById('ocZ');if(v===''||!isFinite(t)){toast('Tutarı yaz');return}
 var r=OC.aylikKaydet(k,alan('ocA'),t,'masaüstünden',z&&z.checked);if(r.hata){toast(r.hata);return}
 toast('Aylık harçlık kaydedildi'+(r.aktar&&r.aktar.length?' · '+r.aktar.map(function(x){return (x.d>0?'cebe ':'Aile Bütçesine ')+tl2(Math.abs(x.d))+' aktarıldı'}).join(', '):''));geri()};
OC.aktarDlg=function(k){var B=OC.st().bak[BK[k]];ov('<h3>Aktar · '+AD[k]+' cebi ⇄ Aile Bütçesi</h3><div role="radiogroup" aria-label="Yön" style="display:flex;gap:8px"><label class="oa-zl" style="flex-direction:row;align-items:center;gap:8px;flex:1"><input type="radio" name="ocY" value="cep" checked>Aile Bütçesi → cep</label><label class="oa-zl" style="flex-direction:row;align-items:center;gap:8px;flex:1"><input type="radio" name="ocY" value="aile">Cep → Aile Bütçesi</label></div>'+
 '<label class="oa-zl">Tutar (₺)<input class="oa-in" id="ocT" inputmode="decimal" placeholder="ör. 1.000"></label><span class="oa-sub">Tek “aktarım” kaydı yazılır. Cep bakiyesi değişir; Aile Bütçesi toplamı (iki cep dahil) ve aylık gelir değişmez. Cepte olandan'+(B?' ('+tl2(B.t)+')':'')+' fazlası geri aktarılamaz.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OC.panel()">Vazgeç</button><button type="button" class="oa-btn" onclick="OC.aktarKaydet(\''+k+'\')">Aktar</button></div>')};
OC.aktarKaydet=function(k){var y=document.querySelector('input[name=ocY]:checked'),t=OA.okuTL?OA.okuTL(alan('ocT')):tutarOku(alan('ocT'));var r=OC.aktar(k,y?y.value:'cep',t,'masaüstünden');if(r.hata){toast(r.hata);return}toast('Aktarıldı: '+tl2(r.t)+' · Aile Bütçesi toplamı değişmedi');geri()};
OC.bakDlg=function(k){if(OA.bakDlg)OA.bakDlg(BK[k])};
OC.harcamaDlg=function(k){if(OA.harcamaEkle)OA.harcamaEkle(k)};
OC.duzeltDlg=function(id){var r=GG.bul(id);if(!r)return;var kd=GG.kdHer&&GG.kdHer(r);
 ov('<h3>'+(kd?'Kayıt dışı harcamayı düzelt':r.tur=='gelir'?'Cep gelirini düzelt':'Cep harcamasını düzelt')+'</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="oa-zl">Tutar (₺)<input class="oa-in" id="ocT" inputmode="decimal" value="'+String(r.tutar).replace('.',',')+'"></label><label class="oa-zl">Tarih<input class="oa-in" id="ocD" type="date" value="'+e_(r.tarih)+'"></label></div>'+
 '<label class="oa-zl">Açıklama<input class="oa-in" id="ocN" value="'+e_(OC.aciklama(r)==r.kalem?'':OC.aciklama(r))+'" placeholder="'+e_(r.kalem)+'"></label><span class="oa-sub">Eski tutar notta kalır. '+(kd?'Kayıt dışı harcama bildirilen bakiyeden gelir; düzeltmek bakiyeyi değiştirmez, ayın giderini düzeltir.':'Fark kadar cep ve Aile Bütçesi bakiyesi güncellenir.')+'</span>'+
 '<div class="acts" style="justify-content:space-between"><button type="button" class="oa-btn ghost" style="color:var(--g-kotu)" onclick="OC.silOnay(\''+e_(id)+'\')">Sil…</button><span style="display:flex;gap:8px"><button type="button" class="oa-btn ghost" onclick="OC.panel()">Vazgeç</button><button type="button" class="oa-btn" onclick="OC.duzeltKaydet(\''+e_(id)+'\')">Kaydet</button></span></div>')};
OC.duzeltKaydet=function(id){var t=OA.okuTL?OA.okuTL(alan('ocT')):tutarOku(alan('ocT'));if(!(t>0)){toast('Tutarı yaz');return}var r=OC.duzelt(id,{tutar:String(t),tarih:alan('ocD'),not:alan('ocN')},'masaüstünden');if(r.hata){toast(r.hata);return}toast(r.ayni?'Değişiklik yok':'Kayıt düzeltildi · eski değer notta');geri()};
OC.silOnay=function(id){var r=GG.bul(id);if(!r)return;ov('<h3>Kayıt silinsin mi?</h3><span>'+e_(OC.aciklama(r))+' · '+tl2(r.tutar)+' · '+e_(gunAd(r.tarih))+'</span><span class="oa-sub">'+(GG.kdHer&&GG.kdHer(r)?'Kayıt dışı harcama silinir; bildirilen bakiye değişmez.':'Bakiye geri '+(r.tur=='gelir'?'düşer':'eklenir')+'.')+' Silinenler’den geri alınabilir.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OC.panel()">Vazgeç</button><button type="button" class="oa-btn" style="background:#ef4444;color:#fff" onclick="OC.silKaydet(\''+e_(id)+'\')">Sil</button></div>')};
OC.silKaydet=function(id){var r=OC.sil(id,'masaüstünden');if(r.hata){toast(r.hata);return}toast('Silindi · Silinenler’den geri alınabilir');geri()};
OC.geriAlUi=function(cid){var r=OC.geriAl(cid,'masaüstünden');if(r.hata){toast(r.hata);return}toast(r.zaten?'Kayıt zaten yerinde':'Geri alındı · bakiye güncellendi');geri()};

// Ay başında (ve uygulama açıkken ay değişince) aylık harçlık bir kez aktarılır. Denemede (smoke) çalışmaz.
OC.zamanla=function(){if(INFO.telefon)return; /* 0.9.127 */ var L=OC.aylikIsle();if(L.length){try{toast('Aylık cep harçlığı aktarıldı: '+L.map(function(x){return AD[x.k]+' '+tl2(Math.abs(x.d))}).join(', '))}catch(e){}yenile()}};
if(typeof INFO!='undefined'&&INFO&&!INFO.smoke){setTimeout(OC.zamanla,3500);setInterval(OC.zamanla,36e5)}
})();
