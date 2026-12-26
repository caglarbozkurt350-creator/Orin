// Orvane 0.9.152 · Belgeler › Fatura kaydı önerisi. Dosya bu bilgisayarda okunur (fatura-oku.js); okunamayan alan boş kalır.
// Onaysız kayıt yok, toplu kaydet yok. Kayıt FT.ekle ile (Finans › Tasarruf › Faturalar) açılır.
(function(){
var F={};BEL.fatura=F;
function A(){return window.api&&window.api.belge}
function ciz(){try{ORV.yenile()}catch(e){}}
function q(){return BEL.ui.fq}
function su(){var x=q();return x&&x.liste[x.i]}
function dg(etiket,tik,sinif,ek){return '<button type="button" class="oa-btn sm'+(sinif?' '+sinif:'')+'" onclick="'+tik+'"'+(ek||'')+'>'+etiket+'</button>'}
var RESIM=/\.(jpe?g|png|bmp|webp)$/i;

// ---- PDF sayfalarını çizme (pdfjs; yerel). Taranmış PDF'in okunması ve önizleme için.
F.pdfCiz=function(veri,adet,olcek){return import(INFO.pdfjs+'pdf.mjs').then(function(P){
 P.GlobalWorkerOptions.workerSrc=INFO.pdfjs+'pdf.worker.mjs';
 var gorev=P.getDocument({data:new Uint8Array(veri),isEvalSupported:false,useSystemFonts:false});
 return gorev.promise.then(function(doc){var out=[],n=Math.min(adet||1,doc.numPages),p=Promise.resolve();
  for(var i=1;i<=n;i++)(function(i){p=p.then(function(){return doc.getPage(i)}).then(function(pg_){var v0=pg_.getViewport({scale:1}),s=Math.min(olcek||2,3200/Math.max(v0.width,v0.height)),v=pg_.getViewport({scale:s}),c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
    return pg_.render({canvasContext:x,viewport:v,intent:'print'}).promise.then(function(){out.push(c)})})})(i);
  return p.then(function(){return gorev.destroy()}).then(function(){return out})})})};
function png(c){return new Promise(function(coz){c.toBlob(function(b){b.arrayBuffer().then(coz)},'image/png')})}

F.basla=function(dosyalar){if(!dosyalar||!dosyalar.length)return Promise.resolve();BEL.ui.fq={liste:dosyalar.map(function(x){return {klasor:x.klasor,ad:x.ad}}),i:0};BEL.ui.gor='fatura';
 if(window.ORV&&ORV.git&&!document.querySelector('.bl'))ORV.git('belgeler');return oku()};
function oku(){var s=su();if(!s)return Promise.resolve();s.hal='oku';s.bag=null;s.alan={};s.deger=null;s.onizle='';ciz();var a=A();
 var bitti=function(r){if(su()!==s)return;if(!r||!r.ok){s.err=(r&&r.err)||'Dosya okunamadı';r={alanlar:{}}}s.alan=r.alanlar||{};s.kucuk=r.kucuk;s.hal=Object.keys(s.alan).length?'form':'okunamadi';ciz()};
 onizle(s);
 return a.faturaOku({klasor:s.klasor,ad:s.ad}).then(function(r){
  if(!r||!r.ok||!r.tarama)return r;
  return a.veri({klasor:s.klasor,ad:s.ad}).then(function(d){if(!d||!d.ok)return d;return F.pdfCiz(d.veri,2,2.5).then(function(cs){return Promise.all(cs.map(png))}).then(function(B){return a.faturaOku({klasor:s.klasor,ad:s.ad,sayfalar:B})})})
 }).then(bitti,function(e){bitti({ok:false,err:e&&e.message})})}
function onizle(s){var a=A();if(RESIM.test(s.ad)){a.icerik({klasor:s.klasor}).then(function(r){var x=r&&r.ok&&r.dosyalar.filter(function(d){return d.ad==s.ad})[0];if(x){s.onizle='file:///'+encodeURI(x.yol.replace(/\\/g,'/')).replace(/#/g,'%23').replace(/\?/g,'%3F');if(su()===s)ciz()}})}
 else if(/\.pdf$/i.test(s.ad)){a.veri({klasor:s.klasor,ad:s.ad}).then(function(d){if(!d||!d.ok)return;return F.pdfCiz(d.veri,1,1.4).then(function(c){if(c[0]){s.onizle=c[0].toDataURL('image/png');if(su()===s)ciz()}})}).catch(function(){})}}

var ID={tur:'ftTur',donem:'ftDonem',kurum:'ftKurum',tutar:'ftTutar',ilkTarih:'ftIlkT',sonTarih:'ftSonT',ilkSayac:'ftIlkS',sonSayac:'ftSonS',sonOdeme:'ftSonO'};
function deger(s){if(s.deger)return s.deger;var o={tur:'',donem:'',kurum:'',tutar:'',ilkTarih:'',sonTarih:'',ilkSayac:'',sonSayac:'',sonOdeme:'',kanal:'',kanalDiger:'',onceki:'',destek:'',durum:'bekliyor',odemeTarih:'',not:''};
 Object.keys(s.alan).forEach(function(k){var v=s.alan[k];o[k]=typeof v=='number'?String(v).replace('.',','):v});return o}
function eksik(o){return !o.tur?'Fatura türü boş.':!o.donem?'Dönem boş.':!String(o.tutar).trim()?'Tutar boş.':''}
function etiket(s,k){if(s.elle)return '';return s.alan[k]!=null?'<em class="ok">Dosyadan okundu</em>':'<em class="uy">Okunamadı</em>'}
function alan(s,o,k,baslik,tip,ek){var bos=!s.elle&&s.alan[k]==null;
 return '<label class="oa-zl"><span>'+baslik+etiket(s,k)+'</span><input class="oa-in'+(bos?' bos':'')+'" id="'+ID[k]+'" type="'+tip+'" value="'+esc(o[k])+'"'+(bos?' placeholder="Boş · elle yaz"':'')+(ek||'')+'></label>'}
function form(s){var o=deger(s),say=FT.sayac(o.tur),n=q().liste.length,ek=eksik(o);
 var turOpt='<option value="">'+(s.alan.tur?'—':'Boş · seç')+'</option>'+FT.TUR.map(function(t){return '<option value="'+t[0]+'"'+(t[0]==o.tur?' selected':'')+'>'+t[1]+'</option>'}).join('');
 var aday=FT.giderAdaylari();
 return '<div class="ft-fm" id="ftFm"><p class="bl-uy"><b>Okunamayan alanlar boş ve işaretli.</b> Program tahmin yazmaz. Onaylamadan kayıt açılmaz.</p>'+
 (aday.length?'<label class="oa-zl">Giderden al (isteğe bağlı)<select class="oa-in" id="ftGa" onchange="BEL.fatura.giderden(this.value)"><option value="">— seç —</option>'+aday.map(function(k){return '<option value="'+esc(k.id)+'"'+(s.bag&&s.bag.id==k.id?' selected':'')+'>'+esc(String(k.tarih||'')+' · '+(k.kalem||'Gider')+' · '+k.tutar)+'</option>'}).join('')+'</select></label>':'')+
 '<div class="ft-g2"><label class="oa-zl"><span>Fatura türü *'+etiket(s,'tur')+'</span><select class="oa-in'+(!s.elle&&!s.alan.tur?' bos':'')+'" id="ftTur" onchange="FT.turDegis()">'+turOpt+'</select></label>'+alan(s,o,'donem','Dönem (ay) *','month')+'</div>'+
 '<div class="ft-g2">'+alan(s,o,'kurum','Kurum / abonelik adı','text',' maxlength="60"')+alan(s,o,'tutar','Fatura tutarı (₺) *','text',' inputmode="decimal"')+'</div>'+
 '<div class="ft-g2 ft-sy"'+(say?'':' hidden')+'>'+alan(s,o,'ilkTarih','İlk okuma tarihi','date')+alan(s,o,'sonTarih','Son okuma tarihi','date')+'</div>'+
 '<div class="ft-g2 ft-sy"'+(say?'':' hidden')+'>'+alan(s,o,'ilkSayac','İlk sayaç <i id="ftBr1">('+esc(FT.birim(o.tur))+')</i>','text',' inputmode="decimal"')+alan(s,o,'sonSayac','Son sayaç <i id="ftBr2">('+esc(FT.birim(o.tur))+')</i>','text',' inputmode="decimal"')+'</div>'+
 FT.ekAlanlar(o.tur,o)+
 '<div class="ft-g2">'+alan(s,o,'sonOdeme','Son ödeme tarihi','date')+'<label class="oa-zl">Faturanın geldiği yer<select class="oa-in" id="ftKanal" onchange="FT.kanalDegis()"><option value="">—</option>'+FT.KANAL.map(function(k){return '<option value="'+k[0]+'"'+(k[0]==o.kanal?' selected':'')+'>'+k[1]+'</option>'}).join('')+'</select></label></div>'+
 '<label class="oa-zl" id="ftKdW"'+(o.kanal=='diger'?'':' hidden')+'>Gelen yer (elle)<input class="oa-in" id="ftKd" maxlength="40" value="'+esc(o.kanalDiger)+'"></label>'+
 '<div class="ft-g2"><label class="oa-zl">Önceki aydan kalan (₺, alacaksa eksi)<input class="oa-in" id="ftOnc" inputmode="decimal" value="'+esc(o.onceki)+'"></label><label class="oa-zl" data-alan="destek"'+(FT.alanVar(o.tur,'destek')?'':' hidden')+'>Devlet desteği (₺)<input class="oa-in" id="ftDes" inputmode="decimal" value="'+esc(o.destek)+'"></label></div>'+
 '<div class="ft-g2"><label class="oa-zl">Durum<select class="oa-in" id="ftDur" onchange="FT.durDegis()"><option value="bekliyor"'+(o.durum!='odendi'?' selected':'')+'>Bekliyor</option><option value="odendi"'+(o.durum=='odendi'?' selected':'')+'>Ödendi</option></select></label><label class="oa-zl">Not<input class="oa-in" id="ftNot" maxlength="300" value="'+esc(o.not)+'"></label></div>'+
 '<label class="oa-zl" id="ftOdW"'+(o.durum=='odendi'?'':' hidden')+'>Ödeme tarihi<input class="oa-in" id="ftOdT" type="date" value="'+esc(o.odemeTarih)+'"></label>'+
 '<span id="ftEr" class="ft-er" role="alert"></span></div><div class="bl-ra bl-son">'+dg('Yalnız dosyayı sakla','BEL.fatura.sakla()','ghost')+(n>1?dg('Kalanları sonra yap','BEL.fatura.bitir()','ghost'):'')+'<span class="oa-sub" id="blEksik">'+ek+'</span>'+dg('Vazgeç','BEL.fatura.bitir()','ghost')+dg(n>1&&q().i<n-1?'Onayla, sonrakine geç':'Onayla ve kaydet','BEL.fatura.onayla()','',' id="blOnay"'+(ek?' disabled':''))+'</div><p class="oa-sub">Kayıt: Finans › Tasarruf › Faturalar</p>'}
// "Giderden al": bağ yalnız bu öneri satırında tutulur
F.giderden=function(gid){var s=su();if(!s)return;var o=FT.giderdenDoldur(gid);s.bag=o?o.bag:null;F.yaz()};
// Yazılan değerler sayfa yeniden çizilse de kalır
F.yaz=function(){var s=su();if(!s||s.hal!='form'||!document.getElementById('ftFm'))return;s.deger=FT.formOku();var e=eksik(s.deger),b=document.getElementById('blOnay'),m=document.getElementById('blEksik');if(b)b.disabled=!!e;if(m)m.textContent=e};
['input','change'].forEach(function(t){document.addEventListener(t,function(e){if(e.target.closest&&e.target.closest('.bl #ftFm'))F.yaz()})});

F.ciz=function(){var s=su(),x=q();if(!s)return '';var n=x.liste.length;
 var h='<header class="bl-bas"><div class="bl-geri">'+dg('‹ Belgeler','BEL.fatura.bitir()','ghost')+'<h1>'+(s.hal=='sonuc'?(s.kayit?'Kaydedildi':'Dosya saklandı'):'Fatura kaydı önerisi')+'</h1><span class="bl-et ok">Bu bilgisayarda okunur · ağa gitmez</span></div>'+(n>1?'<span class="bl-et">Fatura '+(x.i+1)+' / '+n+' · sırayla</span>':'')+'</header>';
 var sol='<div class="bl-c bl-on"><header><div><b>'+esc(s.ad)+'</b><span>Belgeler › '+esc(s.klasor)+' · kopya</span></div>'+dg('Aç','BEL.ac(\''+esc(s.klasor.replace(/'/g,"\\'"))+'\',\''+esc(s.ad.replace(/'/g,"\\'"))+'\')','ghost')+'</header>'+(s.onizle?'<img alt="Fatura görüntüsü" src="'+esc(s.onizle)+'">':'<p class="oa-sub">Fatura görüntüsü / ilk sayfa</p>')+(s.kucuk?'<p class="bl-uy">Görsel küçük: daha yakın ya da büyük çek.</p>':'')+'<p class="oa-sub">Okunan değerleri görüntüyle karşılaştır.</p></div>';
 var sag;
 if(s.hal=='oku')sag='<p class="oa-sub" role="status">Okunuyor… (bu bilgisayarda; bir dakikayı bulabilir)</p><div class="bl-ra">'+dg('Yalnız dosyayı sakla','BEL.fatura.sakla()','ghost')+'</div>';
 else if(s.hal=='okunamadi')sag='<h3>Dosya okunamadı</h3><p class="bl-uy">'+esc(s.err||'Taranmış PDF ya da bulanık resim. Alanları elle yazabilirsin.')+'</p><div class="bl-ra">'+dg('Yalnız dosyayı sakla','BEL.fatura.sakla()')+dg('Elle doldur (tüm alanlar)','BEL.fatura.elle()','ghost')+'</div>';
 else if(s.hal=='ayni'){var f=FT.bul(s.ayniId)||{};sag='<h3>Bu fatura kayıtlı olabilir</h3><p class="bl-uy">Aynı tür, dönem ve kurum için kayıt var.</p><div class="bl-c"><b>'+esc(FT.turAd(f.tur))+' · '+esc(f.donem||'')+'</b><span>'+esc(f.kurum||'—')+' · '+esc(String(f.tutar).replace('.',','))+' ₺ · '+(f.durum=='odendi'?'Ödendi':'Bekliyor')+'</span></div><div class="bl-ra">'+dg('Var olan kaydı aç','FT.dlg(\''+esc(s.ayniId)+'\')','ghost')+dg('Yalnız dosyayı sakla','BEL.fatura.sakla()')+dg('Yine de yeni kayıt aç','BEL.fatura.onayla(true)','ghost')+dg('Forma dön','BEL.fatura.don()','ghost')+'</div>'}
 else if(s.hal=='sonuc')sag=(s.kayit?'<p class="bl-ok">Finans › Tasarruf › Faturalar\'a eklendi. Dosya kayda bağlı.</p><div class="bl-ra">'+dg('Kaydı aç','FT.dlg(\''+esc(s.kayit)+'\')','ghost')+'</div>':'<p class="bl-ok">Dosya Belgeler › '+esc(s.klasor)+' klasöründe. Kayıt açılmadı.</p>')+'<div class="bl-ra">'+dg('Bitti','BEL.fatura.bitir()')+'</div>';
 else sag=form(s);
 return h+'<div class="bl-ft">'+sol+'<div class="bl-c">'+sag+'</div></div>'};
F.elle=function(){var s=su();if(!s)return;s.elle=true;s.hal='form';ciz()};
F.don=function(){var s=su();if(!s)return;s.hal='form';ciz()};
F.bitir=function(){BEL.ui.fq=null;BEL.ui.gor='ana';ciz()};
function sonraki(){var x=q(),s=su();if(x.i<x.liste.length-1){x.i++;return oku()}s.hal='sonuc';ciz();return Promise.resolve()}
// Geri al: kayıt kaldırılır (gider kaydı varsa yerinde kalır), kopya Çöp Kutusu'na gider
function geriAl(s,id){if(id){var r=FT.sil(id);if(r&&r.giderKaldi)toast('Fatura kaydı kaldırıldı · gider kaydı yerinde duruyor')}
 BEL.fatura.bitir();var a=A();var c=BEL.ui.veri&&BEL.ui.veri.klasorler.filter(function(k){return k.cop})[0];if(!c)return;a.tasi({kaynak:s.klasor,hedef:c.ad,ad:s.ad}).then(function(r){if(r&&r.ok)BEL.bagla(s.klasor,s.ad,c.ad,r.ad);BEL.yukle(ciz)})}
F.sakla=function(){var s=su();if(!s)return Promise.resolve();s.kayit='';var p=sonraki();ORV.hap('Dosya saklandı · kayıt yok',function(){geriAl(s,'')});return p};
F.onayla=function(yine){var s=su();if(!s)return Promise.resolve();if(s.hal=='form')F.yaz();var o=s.deger||deger(s);if(eksik(o))return Promise.resolve();
 var c=FT.temizle(o),d=FT.dogrula(c);if(d.hata){var e=document.getElementById('ftEr');if(e)e.textContent=d.hata;return Promise.resolve()}
 if(!yine){var es=FT.eslesen({id:'',tur:c.tur,kurum:c.kurum},c.donem);if(es){s.ayniId=es.id;s.hal='ayni';ciz();return Promise.resolve()}}
 var g={};Object.keys(o).forEach(function(k){g[k]=o[k]});g.dosya={klasor:s.klasor,ad:s.ad};g.bag=s.bag||null;
 var r=FT.ekle(g);if(r.hata){toast(r.hata);return Promise.resolve()}FT.d=null;var f=r.fatura;s.kayit=f.id;var p=sonraki();
 ORV.hap('Fatura kaydı eklendi'+(r.uyari&&r.uyari.length?' · uyarı: '+r.uyari.join(' · '):''),function(){geriAl(s,f.id)});
 if(r.soru)FT.bagSor(f.id,r.soru,true);else if(f.durum!='odendi'&&!f.bag){var B=FT.benzerler(f);if(B.length)FT.bagSor(f.id,B)}
 return p};
})();
