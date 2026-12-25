// Orvane 0.9.42 · Ayarlar › Veri ve yedek › PDF çıktıları: programdaki tüm PDF'ler tek yerde.
// Sayfadaki düğmelerin işlevlerini çağırır (expPdf/expPdfVeri, GG.pdf/GG.pdfVeri); kopya rapor kodu yoktur.
// PDF'ler yalnız bu bilgisayara kaydedilir; hiçbir yere gönderilmez. Sayfalardaki PDF düğmeleri yerinde kalır.
var PDFC=(function(){
var P={ui:{sec:{},son:null,calisiyor:false}};
function e(s){return typeof esc=='function'?esc(s):String(s==null?'':s)}
function yenile(){if(typeof ORV!='undefined'&&ORV.yenile&&typeof area!='undefined'&&area=='orv'&&typeof pg!='undefined'&&pg=='ayarlar')ORV.yenile()}
function bildir(m){if(typeof toast=='function')toast(m)}
P.LISTE=[
 {id:'is',ad:'İş raporu',acik:'Kayıtlar, gün özetleri ve proje toplamları · gelir/ücret bilgisi içermez · telefondaki Aylık İş Günü Raporu’nun masaüstü karşılığı',yer:'Ayarlar › Veri ve yedek › Excel ve PDF olarak aktar',
  hazir:function(){return typeof expPdfVeri=='function'&&typeof expRangeAy=='function'},
  donemler:function(){var ms=typeof monthsWithData=='function'?monthsWithData():[];if(!ms.length){var t=pk(TODAY);ms=[t.getFullYear()+'-'+(t.getMonth()+1)]}return ms.map(function(m){var a=m.split('-');return[m,AY[+a[1]-1]+' '+a[0]]})},
  al:function(v){expPdf(expRangeAy(v))},veri:function(v){return expPdfVeri(expRangeAy(v))}},
 {id:'butce',ad:'Ay sonu bütçe raporu',acik:'Gelir, gider, kalemler, kim ne harcadı ve kayıt dışı harcama · telefondaki Aylık Bütçe Raporu’nun masaüstü karşılığı',yer:'Ailem › Aylık Bütçe',
  hazir:function(){return typeof GG!='undefined'&&typeof GG.pdfVeri=='function'},
  donemler:function(){var m={},bu=GG.buAy();m[bu]=1;m[GG.ay()]=1;GG.kayitlar().forEach(function(k){var a=String(k.tarih||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(a)&&a<=bu)m[a]=1});return Object.keys(m).sort().reverse().map(function(a){return[a,GG.ayAd(a)]})},
  varsay:function(){return GG.ay()},
  al:function(v){GG.pdf(v)},veri:function(v){return GG.pdfVeri(v)}}
];
// Telefondaki PDF'ler (mobil/src/lib/pdf.ts): üçünün de masaüstü karşılığı var (İş raporu, Ay sonu bütçe raporu, Aylık İlaç Takibi).
// Karşılığı olmayan telefon PDF'i çıkarsa buraya [ad, yer] olarak eklenir; listede "Telefonda" etiketiyle görünür.
P.TEL=[];

// ---------- Aylık İlaç Takibi (0.9.42): telefondaki ilacHtml'in masaüstü verisiyle (OA.st(): ilac, ilacAl, seker, sekerSaat) hali ----------
var GUN=86400000;
function p2(n){return String(n).padStart(2,'0')}
function tamA(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function gecerli(t,d){return t=='haftaici'?d.getDay()%6!==0:t=='haftasonu'?d.getDay()%6===0:true}
function kalanStok(i){if(i.stok==null||i.stok==='')return null;return Math.max(0,+i.stok-(i.stokTs?Math.floor((Date.now()-i.stokTs)/GUN):0))}
function donemAd(s){var h=parseInt(s,10);return isNaN(h)?'':h<11?'Sabah':h<16?'Öğlen':'Akşam'}
function css(A,A2){return '@page{size:A4;margin:0}body{margin:0;background:#fff}'+
 '.pg{width:595px;min-height:842px;box-sizing:border-box;padding:34px 40px 40px;margin:0 auto;background:#fff;color:#1d1d22;font-family:"Segoe UI",system-ui,sans-serif;font-size:9.5px;line-height:1.35;display:flex;flex-direction:column;gap:12px}'+
 '.ust{display:flex;align-items:flex-start;gap:12px;padding-bottom:12px;border-bottom:2px solid '+A+'}'+
 '.logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(160deg,'+A2+','+A+');color:#fff;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex:none}'+
 '.ust h1{margin:0;font-size:19px}.ust .alt{color:#6b6b73;font-size:10px}'+
 '.sag{margin-left:auto;text-align:right;color:#6b6b73;font-size:9px;display:flex;flex-direction:column;gap:2px}.sag b{color:#1d1d22;font-size:13px}'+
 '.kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.kpi div{border:1px solid #e6e6ea;border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}'+
 '.kpi span{color:#6b6b73;font-size:8.5px;text-transform:uppercase;letter-spacing:.06em}.kpi b{font-size:15px}.kpi i{font-style:normal;color:#6b6b73;font-size:8.5px}'+
 'h2{margin:0;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#6b6b73}table{width:100%;border-collapse:collapse}tr{page-break-inside:avoid}'+
 'th{text-align:left;font-size:8px;text-transform:uppercase;letter-spacing:.06em;color:#6b6b73;font-weight:600;padding:0 6px 4px;border-bottom:1px solid #d9d9de}'+
 'td{padding:1.8px 6px;border-bottom:1px solid #f0f0f2;vertical-align:middle}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}'+
 '.bar{height:6px;border-radius:3px;background:#f0f0f2;overflow:hidden}.bar i{display:block;height:100%;border-radius:3px}'+
 '.alt2{display:flex;gap:16px}.blok{display:flex;flex-direction:column;gap:6px}.not{border:1px dashed #d0d0d6;border-radius:8px;padding:8px 10px;color:#6b6b73}'+
 '.ayak{margin-top:auto;display:flex;justify-content:space-between;color:#9a9aa2;font-size:8px;border-top:1px solid #ececf0;padding-top:6px}'+
 '.uyari{display:flex;gap:8px;align-items:center;background:#fff4ea;border:1px solid #ffd7bf;color:#8a3b14;border-radius:8px;padding:6px 10px}'+
 '.lej{display:flex;gap:12px;flex-wrap:wrap;color:#6b6b73;font-size:8.5px}'}
function sayfa(baslik,alt,ay,ic){var A='#ff5b37',A2='#ffb020',son=new Date(ay.getFullYear(),ay.getMonth()+1,0),n=new Date(),ayAd=AY[ay.getMonth()]+' '+ay.getFullYear();
 return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>'+e(baslik)+' · '+ayAd+'</title><style>'+css(A,A2)+'</style></head><body><div class="pg"><div class="ust"><span class="logo">O</span><div><h1>'+e(baslik)+'</h1><div class="alt">'+e(alt)+'</div></div>'+
 '<div class="sag"><b>'+ayAd+'</b><span>1–'+son.getDate()+' '+ayAd+'</span><span>Oluşturma: '+n.toLocaleDateString('tr-TR')+' · '+p2(n.getHours())+':'+p2(n.getMinutes())+'</span></div></div>'+ic+
 '<div class="ayak"><span>Orvane · kişisel kayıtlardan otomatik oluşturuldu</span><span>'+ayAd+'</span></div></div></body></html>'}
function kpi(L){return '<div class="kpi">'+L.map(function(k){return '<div><span>'+k[0]+'</span><b>'+k[1]+'</b>'+k.slice(2).map(function(x){return '<i>'+x+'</i>'}).join('')+'</div>'}).join('')+'</div>'}
P.ilacAylar=function(){var a=OA.st(),m={},b=OA.bugunKey().slice(0,7);m[b]=1;Object.keys(a.ilacAl||{}).concat(Object.keys(a.seker||{})).forEach(function(k){var y=k.slice(0,7);if(/^\d{4}-\d{2}$/.test(y)&&y<=b)m[y]=1});return Object.keys(m).sort().reverse()};
P.ilacHtml=function(ayK){var A='#ff5b37',a=OA.st(),ay=new Date(+ayK.slice(0,4),+ayK.slice(5,7)-1,1),b0=new Date();b0.setHours(0,0,0,0);
 var gl=[],N=new Date(ay.getFullYear(),ay.getMonth()+1,0).getDate();for(var g=1;g<=N;g++)gl.push(new Date(ay.getFullYear(),ay.getMonth(),g));
 var ilac=(a.ilac||[]).slice().sort(function(x,y){return String(x.saat||'').localeCompare(String(y.saat||''))}),al=a.ilacAl||{},seker=a.seker||{},sekerSaat=a.sekerSaat||{};
 var bas='<th style="width:72px">İlaç</th>';gl.forEach(function(d){bas+='<th style="padding:0 0 4px;text-align:center;font-size:7px;'+(d.getTime()===b0.getTime()?'color:'+A:'')+'">'+d.getDate()+'</th>'});bas+='<th class="n" style="width:40px">Uyum</th>';
 var izg='',alinan=0,gereken=0,kac=[],hafta=[[0,0],[0,0],[0,0],[0,0],[0,0]],satirlar=[];
 function kutu(bg,r,y){return '<span style="display:block;height:13px;border-radius:3px;background:'+bg+';color:'+r+';font-size:8px;font-weight:700;text-align:center;line-height:13px">'+y+'</span>'}
 ilac.forEach(function(m){var r='<tr><td style="padding:4px 6px;line-height:1.15"><b>'+e(m.ad)+'</b><br><span style="color:#8a8a92;font-size:7px">'+e(m.saat)+'</span></td>',ok=0,ger=0,ekl=m.eklendi?new Date(m.eklendi).setHours(0,0,0,0):0;
  gl.forEach(function(d){var h='',w=Math.min(4,Math.floor((d.getDate()-1)/7));
   if(d>b0||d.getTime()<ekl||!gecerli(m.tekrar,d))h=kutu('#f3f3f5','#f3f3f5','');
   else{ger++;hafta[w][1]++;if(al[tamA(d)+'|'+m.id]){ok++;hafta[w][0]++;h=kutu('#dff5e4','#1f7a35','✓')}else h=kutu('#fde4df','#c0392b','×')}
   r+='<td style="padding:2px 1px;border:0">'+h+'</td>'});
  alinan+=ok;gereken+=ger;kac.push([m.ad,ger-ok]);satirlar.push([m.id,ok,ger]);
  izg+=r+'<td class="n"><b>'+(ger?'%'+Math.round(ok/ger*100):'—')+'</b></td></tr>'});
 if(!ilac.length)izg='<tr><td colspan="'+(N+2)+'" style="color:#9a9aa2;padding:8px 6px">Kayıtlı ilaç yok. Ailem › İlaç Planı’ndan eklenir.</td></tr>';
 // Şeker çizelgesi
 var SK=gl.map(function(d){var v=seker[tamA(d)];return v==null||v===''?null:+v}),SKx=SK.filter(function(v){return v!=null});
 var ort=SKx.length?Math.round(SKx.reduce(function(x,y){return x+y},0)/SKx.length):0,dis=SK.map(function(v,i){return v!=null&&(v>130||v<80)?i+1:0}).filter(Boolean);
 var ust=Math.max.apply(null,[150].concat(SKx.map(function(v){return Math.ceil(v/10)*10+10}))),alt=Math.min.apply(null,[70].concat(SKx.map(function(v){return Math.floor(v/10)*10-10})));
 var SW=515,SH=92,sy=function(v){return 8+(ust-v)/(ust-alt)*SH},sx=function(d){return 30+(d-1)*(SW-42)/(N-1)};
 var sk='<svg width="'+SW+'" height="'+(SH+26)+'" viewBox="0 0 '+SW+' '+(SH+26)+'"><rect x="30" y="'+sy(130)+'" width="'+(SW-42)+'" height="'+(sy(80)-sy(130))+'" fill="#e9f8ee"/>';
 [80,100,130,ust].forEach(function(v){var h=v===80||v===130;sk+='<line x1="30" x2="'+(SW-12)+'" y1="'+sy(v)+'" y2="'+sy(v)+'" stroke="'+(h?'#9fd9b0':'#f0f0f2')+'" '+(h?'stroke-dasharray="3 3"':'')+'/><text x="24" y="'+(sy(v)+2.5)+'" font-size="7" text-anchor="end" fill="#9a9aa2">'+v+'</text>'});
 var yol='',ac=false;SK.forEach(function(v,i){if(v==null){ac=false;return}yol+=(ac?'L':'M')+sx(i+1).toFixed(1)+' '+sy(v).toFixed(1)+' ';ac=true});
 if(yol)sk+='<path d="'+yol+'" fill="none" stroke="#e11d48" stroke-width="1.6" stroke-linejoin="round"/>';
 SK.forEach(function(v,i){var x=sx(i+1);if(v==null)return;var d=v>130||v<80;sk+='<circle cx="'+x+'" cy="'+sy(v)+'" r="'+(d?3.2:2.3)+'" fill="'+(d?'#f59e0b':'#e11d48')+'" stroke="#fff" stroke-width="1"/><text x="'+x+'" y="'+(sy(v)-5)+'" font-size="6.5" text-anchor="middle" fill="'+(d?'#b45309':'#55555c')+'" font-weight="'+(d?700:400)+'">'+v+'</text>'});
 gl.forEach(function(d){sk+='<text x="'+sx(d.getDate())+'" y="'+(SH+22)+'" font-size="6.5" text-anchor="middle" fill="'+(d.getTime()===b0.getTime()?A:d>b0?'#c8c8ce':'#9a9aa2')+'">'+d.getDate()+'</text>'});
 sk+='</svg>';
 var olcum=gl.filter(function(d){var v=seker[tamA(d)];return v!=null&&v!==''}).map(function(d){var k=tamA(d),v=+seker[k],dd=v>130||v<80;
  return '<span style="display:inline-flex;gap:5px;align-items:baseline;padding:3px 7px;border-radius:5px;background:'+(dd?'#fff4e0':'#f6f6f8')+';font-size:8px"><b style="color:#1d1d22">'+d.getDate()+' '+AY[d.getMonth()].slice(0,3)+'</b><span style="color:#6b6b73">'+(sekerSaat[k]?'saat '+e(sekerSaat[k]):'saat —')+'</span><b style="color:'+(dd?'#b45309':'#e11d48')+'">'+v+'</b></span>'}).join('');
 var enCok=kac.filter(function(x){return x[1]>0}).sort(function(x,y){return y[1]-x[1]})[0];
 var stoklu=ilac.map(function(m){return{m:m,k:kalanStok(m)}}),azalan=stoklu.filter(function(x){return x.k!=null&&x.k<=7});
 var bitis=function(k){return k==null?'—':new Date(Date.now()+k*GUN).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})};
 var AYA=AY[ay.getMonth()];
 return sayfa('Aylık İlaç Takibi','Günlük işaretler · açlık şekeri · uyum · stok',ay,
  kpi([['Uyum',gereken?'%'+Math.round(alinan/gereken*100):'—',alinan+' / '+gereken+' doz'],['Kaçırılan',(gereken-alinan)+' doz',enCok?'en çok '+e(enCok[0])+' ('+enCok[1]+')':'yok'],['Açlık şekeri ort.',SKx.length?ort+' mg/dL':'—',SKx.length+' ölçüm'+(dis.length?' · '+dis.length+' gün hedef dışı':'')],['Stok uyarısı',String(azalan.length),azalan.length?azalan.map(function(x){return e(x.m.ad)+' · '+x.k+' gün'}).join(', '):'yok']])+
  '<div class="blok"><h2>Gün gün işaretler · '+AYA+'</h2><table style="table-layout:fixed"><tr>'+bas+'</tr>'+izg+'</table>'+
  '<div class="lej"><span><b style="color:#1f7a35">✓</b> alındı</span><span><b style="color:#c0392b">×</b> kaçırıldı</span><span>gri: gelmedi ya da o gün alınmıyor</span></div></div>'+
  '<div class="blok" style="gap:4px"><h2>Şeker takip çizelgesi · sabah açlık · <span style="text-transform:none">mg/dL</span></h2>'+sk+
  '<div class="lej"><span><span style="display:inline-block;width:14px;height:7px;background:#e9f8ee;border:1px dashed #9fd9b0;vertical-align:-1px"></span> hedef aralık 80–130</span>'+(SKx.length?'<span>Ort. <b style="color:#1d1d22">'+ort+'</b></span><span>En düşük <b style="color:#1d1d22">'+Math.min.apply(null,SKx)+'</b> · en yüksek <b style="color:#b45309">'+Math.max.apply(null,SKx)+'</b></span>':'<span>Bu ay ölçüm yok</span>')+(dis.length?'<span><b style="color:#b45309">●</b> hedef dışı: '+dis.join(', ')+' '+AYA+'</span>':'')+'</div>'+
  (olcum?'<div style="font-size:8.5px;font-weight:700;color:#55555c;margin-top:2px">Ölçüm kayıtları · gün · yazıldığı saat · mg/dL</div><div style="display:flex;flex-wrap:wrap;gap:4px">'+olcum+'</div>':'')+'</div>'+
  '<div class="alt2"><div class="blok" style="flex:1.3"><h2>İlaç listesi ve stok</h2><table><tr><th>İlaç</th><th>Doz · zaman · saat</th><th class="n">Alınan</th><th class="n">Stok</th><th class="n">Tahmini bitiş</th></tr>'+
  stoklu.map(function(x){var m=x.m,k=x.k,s=satirlar.filter(function(y){return y[0]===m.id})[0];return '<tr><td><b>'+e(m.ad)+'</b></td><td>'+e([m.miktar,donemAd(m.saat),m.actok==='ac'?'Aç':m.actok==='tok'?'Tok':'',m.saat].filter(Boolean).join(' · '))+'</td><td class="n">'+(s?s[1]+' / '+s[2]:'—')+'</td><td class="n" style="'+(k!=null&&k<=7?'color:'+A+';font-weight:700':'')+'">'+(k==null?'—':k+' gün')+'</td><td class="n">'+bitis(k)+'</td></tr>'}).join('')+'</table></div>'+
  '<div class="blok" style="flex:1"><h2>Haftalık uyum</h2>'+(hafta.map(function(h,i){return h[1]?'<div style="display:flex;align-items:center;gap:8px"><span style="width:44px">'+(i+1)+'. hafta</span><div class="bar" style="flex:1"><i style="width:'+Math.round(h[0]/h[1]*100)+'%;background:#3ecf5a"></i></div><b style="width:40px;text-align:right">'+h[0]+' / '+h[1]+'</b></div>':''}).join('')||'<span style="color:#9a9aa2">—</span>')+'</div></div>'+
  (azalan.length?'<div class="uyari"><b>Stok</b><span>'+azalan.map(function(x){return e(x.m.ad)+' yaklaşık '+x.k+' gün sonra ('+bitis(x.k)+') bitiyor'}).join('; ')+'.</span></div>':'')+
  '<div class="not" style="height:40px"><b style="color:#1d1d22">Notlar</b> · doktor ya da eczacı görüşmesi için boş alan</div>'+
  '<div style="color:#9a9aa2;font-size:8px">Bu belge kişisel takip içindir; tıbbi değerlendirme yerine geçmez.</div>')};
P.ilacVeri=function(ay){return{name:'Orvane aylık ilaç takibi '+ay+'.pdf',html:P.ilacHtml(ay)}};
P.ilacPdf=function(ay){if(typeof API=='undefined'||!API||!API.exp||!API.exp.pdf){bildir('PDF bu ortamda kullanılamıyor');return}
 API.exp.pdf(P.ilacVeri(ay)).then(function(r){if(r&&r.ok)bildir('PDF kaydedildi');else if(r&&r.err)bildir('PDF hatası: '+r.err)},function(er){bildir('PDF hatası: '+(er&&er.message||er))})};
P.LISTE.push({id:'ilac',ad:'Aylık İlaç Takibi',acik:'İlaç işaretleri, uyum, açlık şekeri çizelgesi ve stok · telefondaki raporla aynı düzen',yer:'Ailem › Sağlık',
 hazir:function(){return typeof OA!='undefined'&&typeof OA.st=='function'},
 donemler:function(){return P.ilacAylar().map(function(a){return[a,AY[+a.slice(5,7)-1]+' '+a.slice(0,4)]})},
 al:function(v){P.ilacPdf(v)},veri:function(v){return P.ilacVeri(v)}});
P.hazirlar=function(){return P.LISTE.filter(function(x){try{return x.hazir()}catch(er){return false}})};
P.donem=function(x){var L=[];try{L=x.donemler()}catch(er){}var v=P.ui.sec[x.id];if(v&&L.some(function(d){return d[0]==v}))return v;var d0=x.varsay?x.varsay():'';return d0&&L.some(function(d){return d[0]==d0})?d0:(L[0]||[''])[0]};
P.sec=function(id,v){P.ui.sec[id]=v};
P.bul=function(id){return P.LISTE.filter(function(x){return x.id==id})[0]};
P.al=function(id){var x=P.bul(id);if(!x||!x.hazir()){bildir('PDF bu ortamda kullanılamıyor');return}try{x.al(P.donem(x))}catch(er){bildir('PDF hatası: '+er.message)}};
// Hepsini al: her PDF'in seçili dönemi; biri hazırlanamazsa diğerleri sürer, sonunda alınamayanlar gösterilir
P.hepsi=function(){if(P.ui.calisiyor)return;if(typeof API=='undefined'||!API||!API.exp||!API.exp.pdfKlasor){bildir('PDF bu ortamda kullanılamıyor');return}
 var files=[],hata=[];P.LISTE.forEach(function(x){try{if(!x.hazir())throw new Error('bu ortamda yok');var d=x.veri(P.donem(x));files.push({ad:x.ad,name:d.name,html:d.html})}catch(er){hata.push({ad:x.ad,err:er.message})}});
 P.ui.calisiyor=true;P.ui.son=null;yenile();
 var bit=function(r){P.ui.calisiyor=false;var s=r&&r.ok?r.sonuc||[]:[];P.ui.son={dir:r&&r.dir||'',ok:s.filter(function(y){return y.ok}).map(function(y){return y.ad}),hata:hata.concat(s.filter(function(y){return !y.ok})).concat(r&&r.ok?[]:[{ad:'Klasör',err:r&&r.err||'bilinmeyen hata'}])};yenile();
  bildir(P.ui.son.ok.length+' PDF kaydedildi'+(P.ui.son.hata.length?' · '+P.ui.son.hata.length+' PDF alınamadı':''))};
 return API.exp.pdfKlasor({files:files}).then(bit,function(er){bit({ok:false,err:er&&er.message||String(er)})})};
P.klasorAc=function(){if(P.ui.son&&P.ui.son.dir&&typeof API!='undefined'&&API&&API.openPath)API.openPath(P.ui.son.dir)};
P.kart=function(gec){var L=P.LISTE,c=P.ui.calisiyor,s=P.ui.son;
 var satir=L.map(function(x){var ok=false,D=[];try{ok=x.hazir();D=ok?x.donemler():[]}catch(er){ok=false}var v=ok?P.donem(x):'';
  return '<div class="ob-ay" data-pdf="'+x.id+'"><div><b>'+e(x.ad)+'</b><span class="oa-sub">'+e(x.acik)+' · sayfada: '+e(x.yer)+'</span></div>'+
   (ok?'<select class="oa-in" style="width:auto;min-width:130px" aria-label="'+e(x.ad)+' dönemi" onchange="PDFC.sec(\''+jq(x.id)+'\',this.value)">'+D.map(function(d){return '<option value="'+e(d[0])+'"'+(d[0]==v?' selected':'')+'>'+e(d[1])+'</option>'}).join('')+'</select><button type="button" class="oa-btn ghost sm" onclick="PDFC.al(\''+jq(x.id)+'\')">PDF al</button>':OA.kp('Kullanılamıyor','n'))+'</div>'}).join('');
 var tel=P.TEL.map(function(x){return '<div class="ob-ay" data-pdf-tel="1"><div><b>'+e(x[0])+'</b><span class="oa-sub">'+e(x[1])+' · masaüstünden üretilmez</span></div>'+OA.kp('Telefonda','n')+'</div>'}).join('');
 var sonuc=s?'<div class="ob-ay" id="pdfcSonuc" role="status"><div><b>'+(s.ok.length?s.ok.length+' PDF kaydedildi':'PDF kaydedilemedi')+'</b><span class="oa-sub">'+e(s.dir||'')+'</span>'+(s.hata.length?'<span class="oa-sub">Alınamayanlar: '+s.hata.map(function(h){return e(h.ad)+' ('+e(h.err)+')'}).join(', ')+'</span>':'')+'</div>'+(s.dir&&s.ok.length?'<button type="button" class="oa-btn ghost sm" onclick="PDFC.klasorAc()">Klasörü aç</button>':'')+'</div>':'';
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#fca5a5,#dc2626)','indir'),'PDF çıktıları',OA.kp(L.length+' PDF','n')+'<button type="button" class="oa-btn sm" id="pdfcHepsi"'+(c?' disabled':'')+' onclick="PDFC.hepsi()">'+(c?'Alınıyor…':'Hepsini al')+'</button>'),
  '<span class="oa-sub">Her PDF sayfadaki düğmeyle aynı içeriği verir. “Hepsini al” seçili dönemlerle hepsini Belgeler\\Orin\\PDF Çıktıları\\&lt;yyyy-aa-gg&gt; klasörüne kaydeder; yalnız bu bilgisayarda kalır.</span>'+sonuc+'<div class="ob-liste">'+satir+tel+'</div>',gec||0)};
return P})();
