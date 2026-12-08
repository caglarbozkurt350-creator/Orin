// Orvane 0.9.42 · Ayarlar › Veri ve yedek › PDF çıktıları: programdaki tüm PDF'ler tek yerde.
// Sayfadaki düğmelerin işlevlerini çağırır (expPdf/expPdfVeri, GG.pdf/GG.pdfVeri); kopya rapor kodu yoktur.
// PDF'ler yalnız bu bilgisayara kaydedilir; hiçbir yere gönderilmez. Sayfalardaki PDF düğmeleri yerinde kalır.
var PDFC=(function(){
var P={ui:{sec:{},son:null,calisiyor:false}};
function e(s){return typeof esc=='function'?esc(s):String(s==null?'':s)}
function yenile(){if(typeof ORV!='undefined'&&ORV.yenile&&typeof area!='undefined'&&area=='orv'&&typeof pg!='undefined'&&pg=='ayarlar')ORV.yenile()}
function bildir(m){if(typeof toast=='function')toast(m)}
P.LISTE=[
 {id:'is',ad:'İş raporu',acik:'Kayıtlar, gün özetleri ve proje toplamları · gelir/ücret bilgisi içermez',yer:'Ayarlar › Veri ve yedek › Excel ve PDF olarak aktar',
  hazir:function(){return typeof expPdfVeri=='function'&&typeof expRangeAy=='function'},
  donemler:function(){var ms=typeof monthsWithData=='function'?monthsWithData():[];if(!ms.length){var t=pk(TODAY);ms=[t.getFullYear()+'-'+(t.getMonth()+1)]}return ms.map(function(m){var a=m.split('-');return[m,AY[+a[1]-1]+' '+a[0]]})},
  al:function(v){expPdf(expRangeAy(v))},veri:function(v){return expPdfVeri(expRangeAy(v))}},
 {id:'butce',ad:'Ay sonu bütçe raporu',acik:'Gelir, gider, kalemler, kim ne harcadı ve kayıt dışı harcama',yer:'Ailem › Aylık Bütçe',
  hazir:function(){return typeof GG!='undefined'&&typeof GG.pdfVeri=='function'},
  donemler:function(){var m={},bu=GG.buAy();m[bu]=1;m[GG.ay()]=1;GG.kayitlar().forEach(function(k){var a=String(k.tarih||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(a)&&a<=bu)m[a]=1});return Object.keys(m).sort().reverse().map(function(a){return[a,GG.ayAd(a)]})},
  varsay:function(){return GG.ay()},
  al:function(v){GG.pdf(v)},veri:function(v){return GG.pdfVeri(v)}}
];
// Telefondaki PDF'ler (Expo yazdırma): masaüstünden üretilmez, listede not olarak durur
P.TEL=[['Aylık İş Günü Raporu','İş Hayatı ekranındaki PDF düğmesi'],['Aylık İlaç Takibi','Bana Özel › İlaçlarım'],['Aylık Bütçe Raporu','Ailem ekranındaki “Bütçe PDF”']];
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
   (ok?'<select class="oa-in" style="width:auto;min-width:130px" aria-label="'+e(x.ad)+' dönemi" onchange="PDFC.sec(\''+x.id+'\',this.value)">'+D.map(function(d){return '<option value="'+e(d[0])+'"'+(d[0]==v?' selected':'')+'>'+e(d[1])+'</option>'}).join('')+'</select><button type="button" class="oa-btn ghost sm" onclick="PDFC.al(\''+x.id+'\')">PDF al</button>':OA.kp('Kullanılamıyor','n'))+'</div>'}).join('');
 var tel=P.TEL.map(function(x){return '<div class="ob-ay" data-pdf-tel="1"><div><b>'+e(x[0])+'</b><span class="oa-sub">'+e(x[1])+' · masaüstünden üretilmez</span></div>'+OA.kp('Telefonda','n')+'</div>'}).join('');
 var sonuc=s?'<div class="ob-ay" id="pdfcSonuc" role="status"><div><b>'+(s.ok.length?s.ok.length+' PDF kaydedildi':'PDF kaydedilemedi')+'</b><span class="oa-sub">'+e(s.dir||'')+'</span>'+(s.hata.length?'<span class="oa-sub">Alınamayanlar: '+s.hata.map(function(h){return e(h.ad)+' ('+e(h.err)+')'}).join(', ')+'</span>':'')+'</div>'+(s.dir&&s.ok.length?'<button type="button" class="oa-btn ghost sm" onclick="PDFC.klasorAc()">Klasörü aç</button>':'')+'</div>':'';
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#fca5a5,#dc2626)','indir'),'PDF çıktıları',OA.kp(L.length+' PDF','n')+'<button type="button" class="oa-btn sm" id="pdfcHepsi"'+(c?' disabled':'')+' onclick="PDFC.hepsi()">'+(c?'Alınıyor…':'Hepsini al')+'</button>'),
  '<span class="oa-sub">Her PDF sayfadaki düğmeyle aynı içeriği verir. “Hepsini al” seçili dönemlerle hepsini Belgeler\\Orin\\PDF Çıktıları\\&lt;yyyy-aa-gg&gt; klasörüne kaydeder; yalnız bu bilgisayarda kalır.</span>'+sonuc+'<div class="ob-liste">'+satir+tel+'</div>',gec||0)};
return P})();
