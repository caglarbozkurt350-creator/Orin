// ========================================================================
// Orvane 0.9.65 · Ortak grafik hesapları + Gece teması düzenleri (Kilo ve Bant, Sağlık + İlaç planı birleşik).
// Tasarım: Claude Design "Yeni arayüz dili" 8., 9., 10. panolar.
//  • GRF: yuvarlak eksen (1·2·5'in katları), aralık süzme (1A/3A/1Y/Tümü), 7 günlük ortalama, "bu hızla hedef tarihi", çizgi grafik.
//    Hesaplar TEK yerde; iki temada da aynı sayılar çıkar (KB.ozet de ortak).
//  • Gece teması (ORV.yd()): Kilo ve Bant küçük grafikli yeni düzen; eski tema düzeni aynen kalır. Eski görünümün tamamı
//    (hedef ayarı, tartı tablosu, yürüyüş bandı, paylaşım kutusu) Gece'de de "Ayrıntılı görünüm" altında durur: hiçbir özellik silinmez.
//  • Gece'de Sağlık ile İlaç planı tek yerde: menüde "İlaç planı", sayfa şeridi İlaç · Sağlık · Kilo ve Bant. Veri ortak (S.orvA), hiçbir şey taşınmaz.
// ========================================================================
var GRF=window.GRF||{};
(function(){
var r2=function(n){return Math.round((+n||0)*100)/100};
var f2=function(n){return (+n).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})};
var gunAd=function(t){return t.slice(8,10)+'.'+t.slice(5,7)+'.'+t.slice(0,4)};
var gn=function(k){return Math.round(Date.parse(k+'T12:00')/864e5)};
var gk=function(n){var d=new Date(n*864e5+43200000);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')};
GRF.f2=f2;

// ---------- Yuvarlak eksen: adım yalnız 1, 2 ya da 5'in 10 katları; en çok `en` aralık ----------
GRF.nice=function(lo,hi,en){en=en||4;if(!isFinite(lo)||!isFinite(hi))return{lo:0,hi:1,step:1,ticks:[0,1]};if(hi<=lo){lo-=1;hi+=1}
 var st=null;for(var e=-3;e<=7&&st==null;e++)[1,2,5].forEach(function(b){var s=b*Math.pow(10,e);if(st==null&&Math.ceil(hi/s-1e-9)-Math.floor(lo/s+1e-9)<=en)st=s});
 var a=Math.floor(lo/st+1e-9)*st,z=Math.ceil(hi/st-1e-9)*st,t=[];for(var v=a;v<=z+st/2;v+=st)t.push(Math.round(v*1e6)/1e6);
 return{lo:t[0],hi:t[t.length-1],step:st,ticks:t}};

// ---------- Aralık süzme ----------
GRF.ARALIK=[['1a','1A',31],['3a','3A',92],['1y','1Y',366],['tumu','Tümü',0]];
GRF.suz=function(sat,a,bugunK){var A=GRF.ARALIK.filter(function(x){return x[0]==a})[0]||GRF.ARALIK[1];if(!A[2])return sat.slice();var kes=gk(gn(bugunK)-A[2]);return sat.filter(function(x){return x.k>=kes})};
// ---------- 7 günlük ortalama (her noktada: o gün dahil son 7 günün ortalaması) ----------
GRF.ort7=function(sat){return sat.map(function(x,i){var t=gn(x.k),s=0,n=0;for(var j=i;j>=0&&gn(sat[j].k)>t-7;j--){s+=sat[j].kg;n++}return{k:x.k,kg:s/n}})};
// ---------- Bu hızla hedefe tahmini tarih: son 42 günün doğrusal eğimi; en az 3 tartı ve 7 gün ----------
GRF.tahmin=function(sat,hedef){if(hedef==null||sat.length<3)return null;var son=sat[sat.length-1],t0=gn(son.k),P=sat.filter(function(x){return gn(x.k)>=t0-42});
 if(P.length<3||t0-gn(P[0].k)<7)return null;if(Math.abs(son.kg-hedef)<.05)return{durum:'ulasti'};
 var n=P.length,mx=0,my=0;P.forEach(function(x){mx+=gn(x.k)-t0;my+=x.kg});mx/=n;my/=n;var sxy=0,sxx=0;P.forEach(function(x){var dx=gn(x.k)-t0-mx;sxy+=dx*(x.kg-my);sxx+=dx*dx});if(!sxx)return null;
 var egim=sxy/sxx;if(!egim||(hedef-son.kg)*egim<=0)return null;var gun=(hedef-son.kg)/egim;if(gun>3650)return null;return{durum:'gidiyor',gun:Math.ceil(gun),tarih:gk(t0+Math.ceil(gun)),egim:egim}};

// ---------- Küçük çizgi grafik (yükseklik 160–200 px; eksen yuvarlak; 7 günlük ortalama çizgisi; hedef kesikli) ----------
// o: {sat:[{k,kg}], hedef, h:180, lo,hi (ortak ölçek için dışarıdan), renk}
GRF.cizgi=function(o){var sat=o.sat;if(sat.length<3)return '<div class="yg-bos" role="status">Eğilim için en az 3 tartı</div>';
 var H=o.h||180,W=560,L=46,R=16,T=14,B=26,vals=sat.map(function(x){return x.kg}).concat(o.hedef!=null?[o.hedef]:[]),lo=o.lo!=null?o.lo:Math.min.apply(null,vals),hi=o.hi!=null?o.hi:Math.max.apply(null,vals),
 nz=GRF.nice(lo,hi,4),t0=gn(sat[0].k),t1=gn(sat[sat.length-1].k),sp=Math.max(1,t1-t0),
 x=function(k){return L+(gn(k)-t0)/sp*(W-L-R)},y=function(v){return T+(nz.hi-v)*(H-T-B)/(nz.hi-nz.lo)},g='';
 nz.ticks.forEach(function(v){g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'" stroke="rgba(255,255,255,.07)"/><text x="'+(L-8)+'" y="'+(y(v)+3.5).toFixed(1)+'" text-anchor="end" fill="#80828a" font-size="10">'+v.toLocaleString('tr-TR')+'</text>'});
 if(o.hedef!=null)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(o.hedef).toFixed(1)+'" y2="'+y(o.hedef).toFixed(1)+'" stroke="#3ecf5a" stroke-dasharray="3 5"/>';
 var ham=sat.map(function(p,i){return (i?'L':'M')+x(p.k).toFixed(1)+' '+y(p.kg).toFixed(1)}).join(' '),ort=GRF.ort7(sat).map(function(p,i){return (i?'L':'M')+x(p.k).toFixed(1)+' '+y(p.kg).toFixed(1)}).join(' ');
 g+='<path d="'+ham+'" fill="none" stroke="#9a9ca3" stroke-width="1.2" stroke-opacity=".7"/><path d="'+ort+'" fill="none" stroke="'+(o.renk||'#4d8dff')+'" stroke-width="2" stroke-linecap="round"/>';
 g+='<text x="'+L+'" y="'+(H-8)+'" fill="#80828a" font-size="10">'+sat[0].k.slice(8,10)+'.'+sat[0].k.slice(5,7)+'</text><text x="'+(W-R)+'" y="'+(H-8)+'" text-anchor="end" fill="#80828a" font-size="10">'+sat[sat.length-1].k.slice(8,10)+'.'+sat[sat.length-1].k.slice(5,7)+'</text>';
 return '<svg class="yg-svg" viewBox="0 0 '+W+' '+H+'" style="height:'+H+'px" role="img" aria-label="'+(o.ad||'')+' kilo grafiği, '+sat.length+' tartı, eksen adımı '+nz.step+'">'+g+'</svg>'};

// ======================= Gece: Kilo ve Bant =======================
GRF.ui={aralik:'3a',ortak:false,hedefDuz:null};
var AD={cagla:'Çağlar',kubra:'Kübra'},RENK={cagla:'#4d8dff',kubra:'#ffb020'};
var bugun=function(){return OA.bugunKey()};
var tst=function(m){try{toast(m)}catch(e){}};
var yen=function(){try{ORV.yenile()}catch(e){}};
GRF.kiloVeri=function(kim){var H=KB.hesap(kim),sat=H.sat.map(function(x){return{k:x.k,kg:x.kg}});return{H:H,sat:sat,gor:GRF.suz(sat,GRF.ui.aralik,bugun())}};
GRF.kisiGece=function(kim,ol){var D=GRF.kiloVeri(kim),Z=KB.ozet(kim),H=D.H,gor=D.gor,tah=GRF.tahmin(D.sat,H.hedef),kh=KB.st().kiloHedef[kim]||{},e_=function(s){return typeof esc=='function'?esc(s):String(s)};
 var rozet=GRF.ui.hedefDuz==kim?'<span class="yg-hd"><input class="oa-in" id="ygH_'+kim+'" inputmode="decimal" aria-label="Hedef kilo" placeholder="kg" value="'+(H.hedef!=null?String(H.hedef).replace('.',','):'')+'">'+(kim=='cagla'?'<label class="yg-cb"><input type="checkbox" id="ygP_'+kim+'"'+(kh.paylas?' checked':'')+'> Eşim kilomu görsün</label>':'')+'<button type="button" class="kb-btn2" onclick="GRF.hedefKaydet(\''+kim+'\')">Kaydet</button><button type="button" class="kb-btn2" onclick="GRF.hedefDuz(null)">Vazgeç</button></span>'
  :'<button type="button" class="yg-rz" onclick="GRF.hedefDuz(\''+kim+'\')" aria-label="Hedef kiloyu düzenle">Hedef '+(H.hedef!=null?f2(H.hedef)+' kg':'belirle')+' ✎</button>';
 var oz='<div class="yg-oz"><span>Güncel <b class="yd-dot">'+(Z.guncel==null?'—':f2(Z.guncel))+'</b></span><span>Verilen <b>'+(Z.verilen==null?'—':f2(Z.verilen))+'</b></span><span>Hedefe kalan <b>'+(Z.kalan==null?'—':f2(Z.kalan))+'</b></span>'+
  '<span class="yg-sag">Bu hızla hedef <b>'+(tah&&tah.durum=='ulasti'?'ulaşıldı':tah&&tah.tarih?gunAd(tah.tarih):'—')+'</b></span></div>';
 var ort=GRF.ort7(gor),det=gor.length>=3?ORV.gsSatir('Başlangıç',f2(gor[0].kg)+' kg')+ORV.gsSatir('En düşük / en yüksek',f2(Math.min.apply(null,gor.map(function(x){return x.kg})))+' / '+f2(Math.max.apply(null,gor.map(function(x){return x.kg}))))+ORV.gsSatir('7 günlük ortalama',f2(ort[ort.length-1].kg)+' kg')+ORV.gsSpark(gor.map(function(x){return x.kg}))+ORV.gsSatir('Son değişim',(gor[gor.length-1].kg-gor[gor.length-2].kg>=0?'+':'−')+f2(Math.abs(gor[gor.length-1].kg-gor[gor.length-2].kg))+' kg · '+gunAd(gor[gor.length-1].k)):'';
 var ar='<div class="yg-ar" role="group" aria-label="Zaman aralığı">'+GRF.ARALIK.map(function(a){return '<button type="button" class="pill'+(GRF.ui.aralik==a[0]?' on':'')+'" aria-pressed="'+(GRF.ui.aralik==a[0])+'" onclick="GRF.aralik(\''+a[0]+'\')">'+a[1]+'</button>'}).join('')+'<span class="yg-lg">— 7 günlük ort. · kesikli hedef</span></div>';
 var gr=GRF.cizgi({sat:gor,hedef:H.hedef,h:180,lo:ol&&ol.lo,hi:ol&&ol.hi,renk:RENK[kim],ad:AD[kim]});
 var yaz='<div class="yg-yaz"><span>Tartıyı yaz</span><input class="oa-in" type="date" id="ygD_'+kim+'" aria-label="Tarih" value="'+bugun()+'" max="'+bugun()+'"><input class="oa-in" id="ygK_'+kim+'" inputmode="decimal" aria-label="Kilo (kg)" placeholder="kg"><button type="button" class="kb-btn" onclick="GRF.kiloYaz(\''+kim+'\')">Kaydet</button></div>';
 var tab=H.sat.length?H.sat.slice().reverse().map(function(x){return '<tr><td>'+gunAd(x.k)+'</td><td>'+f2(x.kg)+'</td><td>'+(x.g==null?'Başlangıç':(x.g>0?'+':x.g<0?'−':'')+f2(Math.abs(x.g)))+'</td><td><button type="button" class="kb-x" aria-label="'+gunAd(x.k)+' tartısını sil" onclick="KB.silOnay(\''+kim+'\',\''+x.k+'\')">×</button></td></tr>'}).join(''):'<tr><td colspan="4" class="oa-sub">Henüz tartı yok</td></tr>';
 return '<section class="yg-kisi" style="--p:'+RENK[kim]+'"><div class="yg-bas"><b>'+ORV.avatar(kim,26)+AD[kim]+'</b>'+rozet+'</div>'+oz+ar+ORV.gs(gr,det,'yg-gs')+yaz+
  '<details class="yg-gec"><summary>Geçmiş · '+H.sat.length+' kayıt</summary><table><thead><tr><th scope="col">Tarih</th><th scope="col">Kilo (kg)</th><th scope="col">Günlük değişim</th><th scope="col"><span class="kb-gizli">Sil</span></th></tr></thead><tbody>'+tab+'</tbody></table></details></section>'};
GRF.kiloGece=function(){var ol=null;if(GRF.ui.ortak){var v=[];['cagla','kubra'].forEach(function(k){var D=GRF.kiloVeri(k);D.gor.forEach(function(x){v.push(x.kg)});if(D.H.hedef!=null)v.push(D.H.hedef)});if(v.length){var nz=GRF.nice(Math.min.apply(null,v),Math.max.apply(null,v),4);ol={lo:nz.lo,hi:nz.hi}}}
 return '<div class="oa-pg kb-pg yg-pg" id="kbKok"><header class="kb-ust"><div><div class="oa-sub">Ailem › İlaç planı ›</div><h1>Kilo ve Bant</h1></div><label class="yg-cb"><input type="checkbox" id="ygO"'+(GRF.ui.ortak?' checked':'')+' onchange="GRF.ortak(this.checked)"> Ortak ölçek (iki kişi aynı adım)</label></header>'+
  '<div class="yg-iki">'+GRF.kisiGece('cagla',ol)+GRF.kisiGece('kubra',ol)+'</div>'+
  '<details class="yg-gec yg-eski"><summary>Ayrıntılı görünüm · hedef ayarları, tartı tablosu, yürüyüş bandı</summary><div class="kb-iki">'+KB.sutun('cagla')+KB.sutun('kubra')+'</div></details>'+
  '<div class="oa-sub kb-dip">Bant adımı Spor’daki günlük adıma eklenmez · eş Çağlar’ın kilosunu yalnız “Eşim kilomu görsün” açıksa görür</div></div>'};
GRF.aralik=function(a){GRF.ui.aralik=a;yen()};GRF.ortak=function(v){GRF.ui.ortak=!!v;yen()};GRF.hedefDuz=function(k){GRF.ui.hedefDuz=k;yen()};
var al=function(id){var e=document.getElementById(id);return e?e.value:''};
GRF.hedefKaydet=function(kim){var p=document.getElementById('ygP_'+kim),h=al('ygH_'+kim).trim(),r=KB.hedefYaz(kim,h===''?null:h,p?p.checked:undefined);if(r.hata){tst(r.hata);return}GRF.ui.hedefDuz=null;tst('Hedef kaydedildi');yen()};
GRF.kiloYaz=function(kim){var d=new Date(),r=KB.kiloYaz(kim,al('ygD_'+kim),al('ygK_'+kim),String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));if(r.hata){tst(r.hata);return}tst('Tartı yazıldı');yen()};
// Kilo sayfası: Gece'de yeni düzen, Mevcut temada eski düzen aynen
(function(){var d=ORV.sayfalar&&ORV.sayfalar.kilo;if(!d||d.__yg)return;var ciz=d.ciz;d.ciz=function(a){return (ORV.yd&&ORV.yd())?GRF.kiloGece():ciz.call(this,a)};d.__yg=1})();

// ======================= Gece: Sağlık + İlaç planı tek yerde =======================
GRF.saglikUygula=function(){var on=!!(ORV.yd&&ORV.yd());if(!ORV.KAT)return;ORV.KAT.forEach(function(k){k.alt.forEach(function(a){if(a.id!='saglik')return;
 if(on){if(!a.__o)a.__o={ad:a.ad,kisa:a.kisa};a.ad='İlaç planı';a.kisa='İlaç planı'}else if(a.__o){a.ad=a.__o.ad;a.kisa=a.__o.kisa;delete a.__o}})})};
(function(){var g0=ORV.grup;if(typeof g0=='function'&&!g0.__yg){ORV.grup=function(id){var L=g0.apply(this,arguments);if(!L||!(ORV.yd&&ORV.yd())||!L.some(function(a){return a.id=='saglik'})||!L.some(function(a){return a.id=='ilac'}))return L;
   var c=function(a,kisa){var o={};Object.keys(a).forEach(function(k){o[k]=a[k]});o.kisa=kisa;o.ad=kisa;return o},il=L.filter(function(a){return a.id=='ilac'})[0],sg=L.filter(function(a){return a.id=='saglik'})[0],ek=L.filter(function(a){return a.id!='ilac'&&a.id!='saglik'});
   return [c(il,'İlaç'),c(sg,'Sağlık')].concat(ek)};ORV.grup.__yg=1}
 var t0=ORV.git;if(typeof t0=='function'&&!t0.__yg){ORV.git=function(id,ar,o){if(id=='saglik'&&ORV.yd&&ORV.yd()&&!(o&&o.tam))id='ilac';return t0.call(this,id,ar,o)};ORV.git.__yg=1}
 var y0=ORV.yol;if(typeof y0=='function'&&!y0.__yg){ORV.yol=function(){var p=y0.apply(this,arguments);if(ORV.aktif&&ORV.aktif()=='saglik'&&ORV.yd&&ORV.yd())p=[p[0],'Sağlık'];return p};ORV.yol.__yg=1} // 0.9.111: Sağlık sayfasında yol 'İlaç planı' demesin
 var u0=ORV.ydUygula;if(typeof u0=='function'&&!u0.__yg){ORV.ydUygula=function(){var x=u0.apply(this,arguments);try{GRF.saglikUygula()}catch(e){}return x};ORV.ydUygula.__yg=1}
 try{GRF.saglikUygula()}catch(e){}})();
window.GRF=GRF;
})();
