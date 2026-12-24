// ========================================================================
// Orvane 0.9.51 · Ailem › Sağlık › Kilo ve Bant. Tasarım: Claude Design "Kilo ve Bant" (ana sekme onayı 2026-12-10).
//  Veri (S.orvA):
//   kilo      {"YYYY-AA-GG|cagla|kubra": {kg, s, ts}}         tartı; aynı gün yeniden yazılırsa üzerine
//   kiloHedef {cagla|kubra: {hedef (kg ya da null), paylas (0|1)}}  paylas: eş kilomu görsün (varsayılan kapalı)
//   bant      {"YYYY-AA-GG|kim": {dk, km, adim, ok, s}}       yürüyüş bandı; ok = "yapıldı"
//   bantHedef {kim: {dk, km, adim}}                            0 = o ölçü hedef değil
//  Olaylar (iki telefon): kilo_yaz {k,kim,kg,s} · kilo_sil {k,kim} · kilo_hedef {kim,hedef,paylas} · bant_hedef {kim,dk,km,adim} · bant_yaz {k,kim,dk,km,adim,ok,s}.
//   Çağlar'ın telefonu kim:'cagla', eşin telefonu kim:'kubra' yazar (kim zorla çevrilir). Supabase tür kısıtı: supabase/0951-kilo-bant.sql.
//  Gizlilik: eşin özetine Çağlar'ın kilosu ve hedefi yalnız paylas açıksa gider; bandından yalnız "yapıldı" işareti gider (dk/km/adım gitmez).
//   Çağlar'ın telefonuna da eşin kilosu yalnız eş paylaşıyorsa gider. Masaüstü iki sütunu da gösterir.
//  Bant adımı Spor'daki günlük adıma eklenmez (çift sayım yok). Program hiçbir tartıyı düzeltmez; satır yalnız kişinin silmesiyle kalkar.
// Hiçbir eski özellik silinmez; bulutUygula, OAI.uygula, bulutOzet, OAI.esOzet sarmalanır.
// ========================================================================
var KB=window.KB||{};
(function(){
var KISI=['cagla','kubra'],AD={cagla:'Çağlar',kubra:'Kübra'};
var r2=function(n){return Math.round((+n||0)*100)/100};
var e_=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var bugun=function(){return OA.bugunKey()};
var tarihOk=function(t){if(!/^\d{4}-\d{2}-\d{2}$/.test(t||''))return false;var d=new Date(t+'T12:00');return !isNaN(d)&&d.toISOString().slice(0,10)==t};
var sayi=function(x){if(typeof x=='number')return x;var v=parseFloat(String(x==null?'':x).trim().replace(/\s/g,'').replace(',','.'));return isFinite(v)?v:NaN};
var f2=function(n){return (+n).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})};
var isr=function(n){return (n>0?'+':n<0?'−':'')+f2(Math.abs(n))};
var gunAd=function(t){return t.slice(8,10)+'.'+t.slice(5,7)+'.'+t.slice(0,4)};
var gunK=function(o){var d=new Date(bugun()+'T12:00');d.setDate(d.getDate()-o);return OT9.pad(d)};
var saatS=function(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
var kaydet=function(){try{OA.kaydet()}catch(e){}};
var yenile=function(){try{ORV.yenile()}catch(e){}};
var tst=function(m){try{toast(m)}catch(e){}};
var sinir=function(x,en,ond){var v=sayi(x);if(!isFinite(v)||v<0)v=0;v=Math.min(en,v);return ond?r2(v):Math.round(v)};

KB.st=function(){var a=OA.st();a.kilo=a.kilo||{};a.kiloHedef=a.kiloHedef||{};a.bant=a.bant||{};a.bantHedef=a.bantHedef||{};return a};
KB.kisiOk=function(k){return KISI.indexOf(k)>=0};

// ---------- Kayıt işlemleri (masaüstü ve telefon olayları aynı yolu kullanır) ----------
KB.kiloYaz=function(kim,k,kg,s){if(!KB.kisiOk(kim))return{hata:'Kişi geçersiz'};if(!tarihOk(k))return{hata:'Tarih geçersiz'};if(k>bugun())return{hata:'İleri tarihe tartı yazılmaz'};
 var v=sayi(kg);if(!isFinite(v)||v<30||v>300)return{hata:'Kilo 30–300 kg arasında olmalı'};var a=KB.st();a.kilo[k+'|'+kim]={kg:r2(v),s:/^\d{2}:\d{2}$/.test(s||'')?s:'',ts:Date.now()};kaydet();return{ok:true}};
KB.kiloSil=function(kim,k){var a=KB.st(),key=k+'|'+kim;if(!a.kilo[key])return{hata:'Tartı bulunamadı'};delete a.kilo[key];kaydet();return{ok:true}};
KB.hedefYaz=function(kim,hedef,paylas){if(!KB.kisiOk(kim))return{hata:'Kişi geçersiz'};var a=KB.st(),o=a.kiloHedef[kim]||{hedef:null,paylas:0};
 if(hedef!==undefined){var h=hedef===null||hedef===''?null:sayi(hedef);if(h!==null&&(!isFinite(h)||h<30||h>300))return{hata:'Hedef 30–300 kg arasında olmalı'};o.hedef=h===null?null:r2(h)}
 if(paylas!==undefined)o.paylas=paylas?1:0;a.kiloHedef[kim]=o;kaydet();return{ok:true}};
KB.bantHedefYaz=function(kim,v){if(!KB.kisiOk(kim))return{hata:'Kişi geçersiz'};v=v||{};KB.st().bantHedef[kim]={dk:sinir(v.dk,600),km:sinir(v.km,100,1),adim:sinir(v.adim,100000)};kaydet();return{ok:true}};
KB.bantYaz=function(kim,k,v){if(!KB.kisiOk(kim))return{hata:'Kişi geçersiz'};if(!tarihOk(k)||k>bugun())return{hata:'Tarih geçersiz'};v=v||{};
 var a=KB.st(),key=k+'|'+kim,o={dk:sinir(v.dk,600),km:sinir(v.km,100,1),adim:sinir(v.adim,100000),ok:v.ok?1:0,s:/^\d{2}:\d{2}$/.test(v.s||'')?v.s:''};
 if(!o.dk&&!o.km&&!o.adim&&!o.ok)delete a.bant[key];else a.bant[key]=o;kaydet();return{ok:true}};

// ---------- Hesap ----------
KB.satirlar=function(kim,kilo){var a=kilo||KB.st().kilo,L=[];Object.keys(a).forEach(function(key){var p=key.split('|');if(p[1]==kim&&a[key]&&isFinite(+a[key].kg))L.push({k:p[0],kg:+a[key].kg})});
 return L.sort(function(x,y){return x.k<y.k?-1:x.k>y.k?1:0})};
KB.hesap=function(kim){var a=KB.st(),L=KB.satirlar(kim),hd=(a.kiloHedef[kim]||{}).hedef,hedef=hd==null||!isFinite(+hd)?null:+hd,bas=L[0];
 var sat=L.map(function(x,i){var g=i?r2(x.kg-L[i-1].kg):null;return{k:x.k,kg:x.kg,g:g,t:r2(x.kg-bas.kg),kal:hedef==null?null:r2(x.kg-hedef),d:i==0?'b':g<0?'y':g>0?'k':'n'}});
 var son=sat[sat.length-1]||null,ilr=null;if(son&&hedef!=null&&bas.kg!=hedef)ilr=Math.max(0,Math.min(100,(bas.kg-son.kg)/(bas.kg-hedef)*100));
 return{sat:sat,son:son,bas:bas||null,hedef:hedef,ilr:ilr==null?null:Math.round(ilr*10)/10}};
// 0.9.65 · tek ortak özet: iki temada da aynı sayılar. Tek tartıda "verilen" yok ("—"); eksi sıfır (−0,00) yazılmaz.
KB.ozet=function(kim){var H=KB.hesap(kim),s=H.son,n=H.sat.length;return{H:H,n:n,guncel:s?s.kg:null,verilen:s&&n>1?(r2(-s.t)||0):null,kalan:s&&H.hedef!=null?(r2(s.kg-H.hedef)||0):null,ilr:H.ilr}};
KB.seri=function(kim,bant){var b=bant||KB.st().bant,n=0;for(var o=0;o<400;o++){var x=b[gunK(o)+'|'+kim];if(x&&x.ok)n++;else if(o>0)break}return n};

// ---------- Telefon özeti ----------
// es=true: eşin özeti. Eşin her şeyi; Çağlar'ın kilosu/hedefi yalnız paylas ise, bandından yalnız ok. es=false: Çağlar'ın özeti; eşin kilosu yalnız eş paylaşıyorsa.
KB.tel=function(es){var a=KB.st(),ben=es?'kubra':'cagla',diger=es?'cagla':'kubra',dp=!!(a.kiloHedef[diger]||{}).paylas,sin=gunK(62),kilo={},bant={},kh={},bh={};
 Object.keys(a.kilo).forEach(function(key){var kim=key.split('|')[1];if(kim==ben||(kim==diger&&dp))kilo[key]={kg:+a.kilo[key].kg}});
 Object.keys(a.bant).forEach(function(key){var p=key.split('|'),x=a.bant[key];if(p[0]<sin)return;if(p[1]==ben)bant[key]={dk:x.dk||0,km:x.km||0,adim:x.adim||0,ok:x.ok?1:0};else if(p[1]==diger&&x.ok)bant[key]={dk:0,km:0,adim:0,ok:1}});
 var bk=a.kiloHedef[ben]||{};kh[ben]={hedef:bk.hedef==null?null:+bk.hedef,paylas:bk.paylas?1:0};kh[diger]=dp?{hedef:a.kiloHedef[diger].hedef==null?null:+a.kiloHedef[diger].hedef,paylas:1}:{hedef:null,paylas:0};
 if(a.bantHedef[ben])bh[ben]=a.bantHedef[ben];
 return{kilo:kilo,kiloHedef:kh,bant:bant,bantHedef:bh}};
var ekle=function(al,es){var T=KB.tel(es);al.kilo=T.kilo;al.kiloHedef=T.kiloHedef;al.bant=T.bant;al.bantHedef=T.bantHedef};
if(typeof bulutOzet=='function'){var _bo=bulutOzet;bulutOzet=function(){var oz=_bo.apply(this,arguments);try{oz.aile=oz.aile||(typeof OT9!='undefined'?OT9.aile():{});ekle(oz.aile,false)}catch(e){if(window.console)console.warn('[kilo] özet',e)}return oz}}
if(typeof OAI!='undefined'&&OAI.esOzet){var _be=OAI.esOzet;OAI.esOzet=function(){var o=_be.apply(this,arguments);try{if(o&&o.aile)ekle(o.aile,true)}catch(e){}return o}}

// ---------- Telefon olayları ----------
KB.OLAY={kilo_yaz:1,kilo_sil:1,kilo_hedef:1,bant_hedef:1,bant_yaz:1};
KB.olay=function(e,kaynak){var v=e&&e.veri||{},kim=kaynak=='es'?'kubra':'cagla',r;if(!e||!KB.OLAY[e.tur])return false;
 if(e.tur=='kilo_yaz')r=KB.kiloYaz(kim,v.k,v.kg,v.s);
 else if(e.tur=='kilo_sil')r=KB.kiloSil(kim,v.k);
 else if(e.tur=='kilo_hedef')r=KB.hedefYaz(kim,v.hedef==null||v.hedef===0?null:v.hedef,v.paylas);
 else if(e.tur=='bant_hedef')r=KB.bantHedefYaz(kim,v);
 else r=KB.bantYaz(kim,v.k,v);
 if(r.hata){if(window.console)console.warn('[kilo]',e.tur,r.hata);return false}
 try{if(ORV.aktif&&ORV.aktif()=='saglik')KB.tazele()}catch(x){}return true};
// Telefondan kilo/bant gelince yalnız kilo bölümü yeniden çizilir; yazılmakta olan (kaydedilmemiş) girişler korunur
KB.tazele=function(){var s=document.getElementById('sg-kilo');if(!s){yenile();return}
 var yazilan=[].filter.call(s.querySelectorAll('input'),function(e){return e.id&&(e.type=='checkbox'?e.checked!=e.defaultChecked:e.value!=e.defaultValue)}).map(function(e){return[e.id,e.value,e.checked]}),odak=document.activeElement&&s.contains(document.activeElement)?document.activeElement.id:'';
 s.innerHTML=KB.bolum();yazilan.forEach(function(x){var e=document.getElementById(x[0]);if(e){e.value=x[1];e.checked=x[2]}});var o=odak&&document.getElementById(odak);if(o)o.focus()};
if(typeof bulutUygula=='function'){var _bu=bulutUygula;bulutUygula=function(e){if(e&&KB.OLAY[e.tur])return KB.olay(e,'ben');return _bu.apply(this,arguments)}}
if(typeof OAI!='undefined'&&OAI.uygula){Object.keys(KB.OLAY).forEach(function(t){OAI.ES_TUR[t]=1});var _uy=OAI.uygula;OAI.uygula=function(e,kaynak){if(e&&KB.OLAY[e.tur])return KB.olay(e,kaynak=='es'?'es':'ben');return _uy.apply(this,arguments)}}

// ---------- Menü: Ailem › Sağlık sayfasının bölümü (Ctrl K ve sesli komut bulsun; ayrı sayfa değil) ----------
(function(){if(typeof ORV=='undefined'||!ORV.altKat)return;var k=ORV.altKat('saglik');if(!k||k.alt.some(function(a){return a.id=='kilo'}))return;
 var i=-1;k.alt.forEach(function(a,j){if(a.id=='ilac')i=j});var o={id:'kilo',ad:'Kilo ve Bant',kisa:'Kilo ve Bant',renk:'#7dd3fc',ust:'saglik',bolum:1};if(i<0)k.alt.push(o);else k.alt.splice(i+1,0,o)})();

// ---------- Masaüstü ekranı ----------
var RENK={cagla:'#38bdf8',kubra:'#ff5b37'},KOYU={cagla:'#035a8c',kubra:'#a8341a'};
KB.grafik=function(kim,H){var sat=H.sat,W=560,Y=210,L=44,R=14,T=16,B=26;
 if(!sat.length)return '<div class="kb-bos">İlk tartıyı yazınca çizgi burada başlar.</div>';
 var vals=sat.map(function(x){return x.kg}).concat(H.hedef!=null?[H.hedef]:[]),lo=Math.min.apply(null,vals),hi=Math.max.apply(null,vals);if(hi-lo<2){lo-=1;hi+=1}lo=Math.floor(lo-.5);hi=Math.ceil(hi+.5);
 var n=sat.length,x=function(i){return L+(n<2?(W-L-R)/2:i*(W-L-R)/(n-1))},y=function(v){return T+(hi-v)*(Y-T-B)/(hi-lo)},o='',ad=Math.max(1,Math.ceil((hi-lo)/5));
 for(var v=lo;v<=hi;v+=ad)o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" class="kb-iz"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end" class="kb-et">'+v+'</text>';
 if(H.hedef!=null)o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(H.hedef)+'" y2="'+y(H.hedef)+'" stroke="'+RENK[kim]+'" stroke-dasharray="6 5" stroke-width="1.5"/><text x="'+(W-R)+'" y="'+(y(H.hedef)-6)+'" text-anchor="end" fill="'+RENK[kim]+'" font-weight="700" font-size="12">'+f2(H.hedef)+'</text>';
 for(var i=1;i<n;i++)o+='<line x1="'+x(i-1)+'" y1="'+y(sat[i-1].kg)+'" x2="'+x(i)+'" y2="'+y(sat[i].kg)+'" stroke="'+(sat[i].kg>sat[i-1].kg?'#e0443a':'#3ecf5a')+'" stroke-width="2.5" stroke-linecap="round"/>';
 var her=Math.max(1,Math.ceil(n/8));
 sat.forEach(function(s,i){o+='<circle cx="'+x(i)+'" cy="'+y(s.kg)+'" r="5" fill="'+(i==0?RENK[kim]:s.d=='k'?'#e0443a':'#3ecf5a')+'"/>';
  if(i%her==0||i==n-1)o+='<text x="'+x(i)+'" y="'+(Y-6)+'" text-anchor="middle" class="kb-et">'+s.k.slice(8,10)+'.'+s.k.slice(5,7)+'</text><text x="'+x(i)+'" y="'+(y(s.kg)-10)+'" text-anchor="middle" class="kb-et2">'+f2(s.kg)+'</text>'});
 return '<svg class="kb-svg" viewBox="0 0 '+W+' '+Y+'" role="img" aria-label="'+AD[kim]+' kilo grafiği: '+sat.map(function(s){return gunAd(s.k)+' '+f2(s.kg)}).join(', ')+'">'+o+'</svg>'};
KB.sutun=function(kim){var a=KB.st(),H=KB.hesap(kim),s=H.son,kh=a.kiloHedef[kim]||{},bh=a.bantHedef[kim]||{dk:0,km:0,adim:0},b=a.bant[bugun()+'|'+kim]||{dk:0,km:0,adim:0,ok:0},kal=s&&H.hedef!=null?r2(s.kg-H.hedef):null;
 var DUR={b:'başlangıç',y:'azalış',k:'artış',n:'değişmedi'};
 var tablo=H.sat.length?H.sat.slice().reverse().map(function(x){return '<tr><td>'+gunAd(x.k)+'</td><td>'+f2(x.kg)+'</td><td class="'+(x.g<0?'kb-y':x.g>0?'kb-k':'')+'">'+(x.g==null?'Başlangıç':isr(x.g))+'</td><td>'+isr(x.t)+'</td><td>'+(x.kal==null?'—':f2(x.kal))+'</td><td><span class="kb-dot '+x.d+'" role="img" aria-label="'+DUR[x.d]+'"></span></td>'+
  '<td><button type="button" class="kb-x" aria-label="'+gunAd(x.k)+' tartısını sil" onclick="KB.silOnay(\''+kim+'\',\''+x.k+'\')">×</button></td></tr>'}).join('')
  :'<tr><td colspan="7" class="oa-sub kb-orta">Henüz tartı yok</td></tr>';
 var hafta=[6,5,4,3,2,1,0].map(function(o){var k=gunK(o),x=a.bant[k+'|'+kim],d=new Date(k+'T12:00');return '<div class="'+(o==0?'bg':'')+'"><i class="'+(x&&x.ok?'ok':'')+'" title="'+gunAd(k)+'"></i>'+['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][d.getDay()]+'</div>'}).join('');
 var hm=[bh.dk?bh.dk+' dk':'',bh.km?f2(bh.km)+' km':'',bh.adim?(+bh.adim).toLocaleString('tr-TR')+' adım':''].filter(Boolean).join(' · ')||'hedef yok';
 return '<div class="kb-sut" style="--p:'+RENK[kim]+';--pk:'+KOYU[kim]+'">'+
  '<section class="kb-kart"><div class="kb-kh"><span class="kb-chip">'+(window.ORV&&ORV.avatar?ORV.avatar(kim,22):'')+AD[kim]+'</span><span class="kb-hd">Hedef: '+(H.hedef!=null?f2(H.hedef)+' kg':'—')+'</span></div>'+
  '<div class="kb-form"><label class="oa-zl">Hedef kilo<input class="oa-in" id="kbH_'+kim+'" inputmode="decimal" placeholder="kg" value="'+(H.hedef!=null?String(H.hedef).replace('.',','):'')+'"></label>'+
  (kim=='cagla'?'<label class="kb-cb"><input type="checkbox" id="kbP_'+kim+'"'+(kh.paylas?' checked':'')+'> Eşim kilomu görsün</label>':'<span class="oa-sub kb-cb">'+(kh.paylas?'Kübra kilosunu paylaşıyor':'Kübra kilosunu paylaşmıyor (yalnız masaüstünde görünür)')+'</span>')+
  '<button type="button" class="kb-btn2" onclick="KB.hedefUi(\''+kim+'\')">Hedefi kaydet</button></div></section>'+
  '<div class="kb-oz"><section><span class="oa-sub">Güncel kilo</span><b>'+(s?f2(s.kg):'—')+'</b><span class="oa-sub">kg</span></section>'+
  '<section><span class="oa-sub">Toplam verilen</span><b class="'+(s&&H.sat.length>1&&s.t<0?'kb-y':s&&H.sat.length>1&&s.t>0?'kb-k':'')+'">'+(KB.ozet(kim).verilen==null?'—':f2(KB.ozet(kim).verilen))+'</b><span class="oa-sub">kg</span></section>'+
  '<section><span class="oa-sub">Hedefe kalan</span><b>'+(kal==null?'—':f2(kal))+'</b><span class="oa-sub">kg</span></section>'+
  '<section><span class="oa-sub">Hedef ilerlemesi</span><b>'+(H.ilr==null?'—':'%'+H.ilr.toLocaleString('tr-TR'))+'</b><div class="kb-cub" role="progressbar" aria-label="Hedef ilerlemesi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+(H.ilr||0)+'"><i style="width:'+(H.ilr||0)+'%"></i></div></section></div>'+
  '<section class="kb-kart"><div class="kb-kh"><h3>Kilo grafiği</h3><span class="oa-sub" style="margin-left:auto">yeşil azalış · kırmızı artış · kesikli hedef</span></div>'+KB.grafik(kim,H)+
  '<div class="kb-form"><label class="oa-zl">Tarih<input class="oa-in" type="date" id="kbD_'+kim+'" value="'+bugun()+'" max="'+bugun()+'"></label><label class="oa-zl">Kilo<input class="oa-in" id="kbK_'+kim+'" inputmode="decimal" placeholder="kg"></label><button type="button" class="kb-btn" onclick="KB.kiloUi(\''+kim+'\')">Tartıyı yaz</button></div></section>'+
  '<section class="kb-kart kb-tw"><table><caption class="kb-gizli">'+AD[kim]+' tartıları</caption><thead><tr><th scope="col">Tarih</th><th scope="col">Kilo (kg)</th><th scope="col">Günlük değişim</th><th scope="col">Toplam değişim</th><th scope="col">Hedefe kalan</th><th scope="col">Durum</th><th scope="col"><span class="kb-gizli">Sil</span></th></tr></thead><tbody>'+tablo+'</tbody></table></section>'+
  '<section class="kb-kart"><div class="kb-kh"><h3>Yürüyüş bandı · bugün</h3><span class="kb-hd">'+e_(hm)+'</span></div>'+
  '<div class="kb-uc"><label class="oa-zl">Günlük hedef dk<input class="oa-in" id="kbHd_'+kim+'" inputmode="numeric" value="'+(bh.dk||'')+'"></label><label class="oa-zl">Hedef km<input class="oa-in" id="kbHk_'+kim+'" inputmode="decimal" value="'+(bh.km?String(bh.km).replace('.',','):'')+'"></label><label class="oa-zl">Hedef adım<input class="oa-in" id="kbHa_'+kim+'" inputmode="numeric" value="'+(bh.adim||'')+'"></label></div>'+
  '<button type="button" class="kb-btn2" onclick="KB.bantHedefUi(\''+kim+'\')">Bant hedefini kaydet</button>'+
  '<div class="kb-uc"><label class="oa-zl">Bugün dk<input class="oa-in" id="kbBd_'+kim+'" inputmode="numeric" value="'+(b.dk||'')+'"></label><label class="oa-zl">Bugün km<input class="oa-in" id="kbBk_'+kim+'" inputmode="decimal" value="'+(b.km?String(b.km).replace('.',','):'')+'"></label><label class="oa-zl">Bugün adım<input class="oa-in" id="kbBa_'+kim+'" inputmode="numeric" value="'+(b.adim||'')+'"></label></div>'+
  '<div class="kb-yap"><button type="button" class="kb-btn2" onclick="KB.bantUi(\''+kim+'\')">Bugünü kaydet</button><button type="button" class="'+(b.ok?'kb-btn kb-ok':'kb-btn2')+'" aria-pressed="'+(b.ok?'true':'false')+'" onclick="KB.okUi(\''+kim+'\')">'+(b.ok?'✓ Yapıldı':'Yapıldı olarak işaretle')+'</button><span class="oa-sub">Seri: <b>'+KB.seri(kim)+' gün</b></span></div>'+
  '<div class="kb-hafta" aria-label="Son 7 gün bant">'+hafta+'</div></section></div>'};
KB.sayfa=function(){return '<div class="kb-pg" id="kbKok"><header class="kb-ust"><h2 style="margin:0;font-size:18px">Kilo ve Bant</h2><span class="oa-sub">Bant adımı Spor’daki günlük adıma eklenmez.</span></header>'+
 '<div class="kb-iki">'+KB.sutun('cagla')+KB.sutun('kubra')+'</div><div class="oa-sub kb-dip">Eşin girişi telefondan aile senkronuyla gelir · eş Çağlar’ın kilosunu yalnız “Eşim kilomu görsün” açıksa görür · bant “yapıldı” işareti her zaman görünür</div></div>'};

var alan=function(id){var e=document.getElementById(id);return e?e.value:''};
KB.hedefUi=function(kim){var p=document.getElementById('kbP_'+kim),r=KB.hedefYaz(kim,alan('kbH_'+kim).trim()===''?null:alan('kbH_'+kim),p?p.checked:undefined);if(r.hata){tst(r.hata);return}tst('Hedef kaydedildi');yenile()};
KB.kiloUi=function(kim){var r=KB.kiloYaz(kim,alan('kbD_'+kim),alan('kbK_'+kim),saatS());if(r.hata){tst(r.hata);return}tst('Tartı yazıldı');yenile()};
KB.bantHedefUi=function(kim){var r=KB.bantHedefYaz(kim,{dk:alan('kbHd_'+kim),km:alan('kbHk_'+kim),adim:alan('kbHa_'+kim)});if(r.hata){tst(r.hata);return}tst('Bant hedefi kaydedildi');yenile()};
KB.bantUi=function(kim){var o=KB.st().bant[bugun()+'|'+kim]||{},r=KB.bantYaz(kim,bugun(),{dk:alan('kbBd_'+kim),km:alan('kbBk_'+kim),adim:alan('kbBa_'+kim),ok:o.ok,s:saatS()});if(r.hata){tst(r.hata);return}tst('Bant kaydedildi');yenile()};
KB.okUi=function(kim){var o=KB.st().bant[bugun()+'|'+kim]||{dk:0,km:0,adim:0,ok:0},r=KB.bantYaz(kim,bugun(),{dk:o.dk,km:o.km,adim:o.adim,ok:!o.ok,s:saatS()});if(r.hata){tst(r.hata);return}yenile()};
KB.silOnay=function(kim,k){var x=KB.st().kilo[k+'|'+kim];if(!x)return;OA.dlg('<h3>Tartı silinsin mi?</h3><span>'+AD[kim]+' · '+gunAd(k)+' · '+f2(x.kg)+' kg</span><span class="oa-sub">Silinen tartı geri alınamaz; istersen yeniden yazabilirsin.</span><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" style="background:#e5533d;color:#fff" onclick="KB.silUi(\''+kim+'\',\''+k+'\')">Sil</button></div>')};
KB.silUi=function(kim,k){var r=KB.kiloSil(kim,k);OA.dlgKapat();if(r.hata){tst(r.hata);return}tst('Tartı silindi');yenile()};

// Sağlık sayfasının kilo bölümü (Gece düzenini orv-grafik.js sağlar)
KB.bolum=function(){return window.GRF&&ORV.yd&&ORV.yd()?GRF.kiloGece():KB.sayfa()};
window.KB=KB;
})();
