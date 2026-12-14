// Orvane 0.9.45 · Aile Bütçesi › "Döküm içe aktar": banka dökümü PDF'i (Yapı Kredi / Ziraat Hesap Hareketleri) önizlemeyle içe aktarılır.
// PDF bu bilgisayarda okunur (main.js dokum:* → bordro-oku.js, pdfjs-dist); ağ ve yapay zekâ yok. Ayrıştırma/sınıflama: orv-dokum-oku.js (BDO).
// Kurallar (kullanıcı onayı, kararlar/butce.md › Banka dökümü içe aktarma):
//  • İç transfer (Ayarlar › Veri ve yedek › iç transfer listesi) ve gelen para (gelir bordrodan gelir) kaydedilmez.
//  • Banka ücreti/BSMV, başka kişiye FAST, ATM, fatura ve diğer harcamalar gider olarak önerilir; her satırın sınıfı değiştirilebilir.
//  • İçinde bulunulan ay: kullanıcı işaretlemedikçe hiçbir şey eklenmez.
//  • Geçmiş ay (ay devrinden önce, BKD.DEVIR): net 0 — ayın program kaydı "Kayıt dışı harcama" = gelir − bilinen gider; eski değer nota yazılır.
//  • Aynı hareket ikinci kez eklenmez (kimlik = tarih + tutar + açıklama); silinmiş banka kaydı geri gelmez (BKK).
//  • Kullanıcının girdiği kayıtlar değiştirilmez; yazmadan önce Veriler\Yedekler'e yedek alınır.
var BD=window.BD||{};window.BD=BD;
(function(){
var r2=function(n){return Math.round((+n||0)*100)/100},ayK=function(t){return String(t||'').slice(0,7)},
 tl=function(n){return (r2(n)).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})},
 E=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})},
 AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],
 ayAd=function(ay){return AY[+ay.slice(5,7)-1]+' '+ay.slice(0,4)},
 gunAd=function(t){return t.slice(8,10)+'.'+t.slice(5,7)+'.'+t.slice(0,4)},
 yenile=function(){try{ORV.yenile()}catch(e){}},
 buAy=function(){return typeof GG!='undefined'&&GG.buAy?GG.buAy():OA.bugunKey().slice(0,7)},
 devir=function(){return typeof BKD!='undefined'&&BKD.DEVIR?BKD.DEVIR:'0000-00'};
BD.ui=BD.ui||{on:null,er:'',ok:'',okunuyor:false,kuyruk:[]};
BD.KALEM=['Banka ücreti','Havale','Nakit çekim','Fatura','Market','Kira','Ev','Çocuk','Sağlık','Ulaşım','Dışarıda yemek','Diğer'];
BD.ayar=function(){return fnS().ayar};
// İç transfer listesi: hiç kaydedilmemişse kişisel olmayan varsayılanlar
BD.liste=function(){var a=BD.ayar();return Array.isArray(a.icTransfer)?a.icTransfer.slice():BDO.VARSAYILAN.slice()};
BD.hafiza=function(){var a=BD.ayar();if(!a.dokumKalem||typeof a.dokumKalem!='object')a.dokumKalem={};return a.dokumKalem};
BD.kisiselYok=function(){return !BD.liste().some(function(d){return BDO.VARSAYILAN.indexOf(d)<0})};

// ---- Okuma (düğme ve sürükle-bırak) ----
BD.api=function(){return typeof API!='undefined'&&API&&API.dokum?API.dokum:null};
BD.sec=function(){var A=BD.api();if(!A){BD.ui.er='Bu özellik yalnız masaüstü uygulamasında çalışır';yenile();return}
 BD.ui.er='';BD.ui.ok='';BD.ui.okunuyor=true;yenile();
 return A.sec(BD.ayar().dokumYol||'').then(function(r){if(r&&r.klasor){BD.ayar().dokumYol=r.klasor;save()}BD.okunan(r)},BD.okunmadi)};
BD.okunmadi=function(e){BD.ui.okunuyor=false;BD.ui.er='Dosya okunamadı: '+(e&&e.message||e);yenile();BD.siradaki()};
BD.ctx=function(){return {bugunAy:buAy(),kayitlar:fnS().kayit,silindi:typeof BKK!='undefined'&&BKK.silindi?BKK.silindi:null,liste:BD.liste(),hafiza:BD.hafiza()}};
BD.okunan=function(r){BD.ui.okunuyor=false;if(!r){yenile();BD.siradaki();return}
 if(r.hata){BD.ui.er='Okunamadı ('+r.ad+'): '+r.hata;yenile();BD.siradaki();return}
 var a=BDO.ayristir(r.satirlar);
 if(!a.hareketler.length){BD.ui.er='Dosyada hesap hareketi bulunamadı ('+r.ad+'). Bankanın "Hesap Hareketleri" PDF dökümünü dene.';yenile();BD.siradaki();return}
 BD.ui.on={ad:r.ad||'döküm',banka:a.banka,rows:BDO.plan(a.hareketler,BD.ctx())};BD.ui.er='';yenile()};
BD.UZ=/\.pdf$/i;
BD.birak=function(L){L=Array.prototype.slice.call(L||[]);var ok=L.filter(function(f){return BD.UZ.test(f.name||'')}),red=L.filter(function(f){return !BD.UZ.test(f.name||'')});
 BD.ui.er=red.length?'Desteklenmeyen dosya: '+red.map(function(f){return f.name}).join(', ')+' · yalnız PDF banka dökümü':'';
 if(!ok.length){yenile();return 0}if(!BD.api()){BD.ui.er='Bu özellik yalnız masaüstü uygulamasında çalışır';yenile();return 0}
 BD.ui.kuyruk=(BD.ui.kuyruk||[]).concat(ok);if(!BD.ui.on&&!BD.ui.okunuyor){BD.ui.ok='';BD.siradaki()}else yenile();return ok.length};
BD.siradaki=function(){var K=BD.ui.kuyruk||[];if(!K.length||BD.ui.on||BD.ui.okunuyor)return;var f=K.shift();BD.ui.okunuyor=true;yenile();
 f.arrayBuffer().then(function(b){BD.api().veri({ad:f.name,veri:b}).then(BD.okunan,BD.okunmadi)},BD.okunmadi)};
BD.surukleKur=function(){if(BD._sk||typeof document=='undefined')return;BD._sk=1;var n=0,dosyali=function(e){var t=e.dataTransfer&&e.dataTransfer.types;return !!t&&Array.prototype.indexOf.call(t,'Files')>=0},
  aktif=function(e){return typeof pg!='undefined'&&pg=='butce'&&dosyali(e)},
  kat=function(ac){var k=document.getElementById('bdBirak');if(ac&&!k){k=document.createElement('div');k.id='bdBirak';k.className='br-birak';k.setAttribute('role','status');k.innerHTML='<div class="br-birak-ic"><b>Banka dökümünü buraya bırak</b><span class="oa-sub">Yapı Kredi / Ziraat “Hesap Hareketleri” PDF · bu bilgisayarda okunur, hiçbir yere gönderilmez</span></div>';document.body.appendChild(k)}if(!ac&&k)k.remove()};
 document.addEventListener('dragenter',function(e){if(!aktif(e))return;e.preventDefault();n++;kat(true)});
 document.addEventListener('dragover',function(e){if(!aktif(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy'});
 document.addEventListener('dragleave',function(e){if(!aktif(e))return;n=Math.max(0,n-1);if(!n)kat(false)});
 document.addEventListener('drop',function(e){if(!aktif(e))return;e.preventDefault();n=0;kat(false);BD.birak(e.dataTransfer.files)})};
BD.surukleKur();

// ---- Önizleme düzenleme ----
BD.row=function(i){var o=BD.ui.on;return o&&o.rows[+i]};
// v: 'ic' | 'gelir' | 'k:<Kalem>'
BD.sinifSec=function(i,v){var r=BD.row(i);if(!r)return;var es=r.sinif+'|'+r.kalem;
 if(v=='ic'||v=='gelir'){r.sinif=v;r.kalem='';r.ekle=false}
 else if(v.indexOf('k:')==0){var k=v.slice(2);r.sinif='gider';r.kalem=k;if(k=='Fatura'){var f=BDO.fatura(r.aciklama);if(f)r.not=f.not}if(!r.not)r.not=r.aciklama.slice(0,140);
  if(es.indexOf('gider|')!=0)r.ekle=BDO.varsayilanEkle(r);var an=BDO.anahtar(r.aciklama);if(an)BD.hafiza()[an]=k}
 r.neden='Senin seçimin';yenile()};
BD.tik=function(i,v){var r=BD.row(i);if(!r||!BDO.eklenebilir(r))return;r.ekle=!!v;yenile()};
BD.ayTik=function(ay,v){var o=BD.ui.on;if(!o)return;o.rows.forEach(function(r){if(r.ay==ay&&BDO.eklenebilir(r))r.ekle=!!v});yenile()};
BD.vazgec=function(){BD.ui.on=null;BD.ui.er='';yenile();BD.siradaki()};

// Ayın tahmini: gelir, bilinen gider, program kayıt dışı harcaması (şimdi → sonra)
BD.prog=function(k){return k.tur=='gider'&&k.kaynak=='bakiye'&&typeof GG!='undefined'&&GG.kd(k)};
BD.ayDurum=function(ay,ekGider){var K=fnS().kayit.filter(function(k){return k&&k.kim!='sirket'&&ayK(k.tarih)==ay}),g=0,sabit=0,kd=0;
 K.forEach(function(k){var t=+k.tutar||0;if(k.tur=='gelir')g+=t;else if(BD.prog(k))kd+=t;else sabit+=t});
 sabit+=+ekGider||0;return {gelir:r2(g),sabit:r2(sabit),kd:r2(kd),hedef:r2(g-sabit)}};
BD.netSifirAy=function(ay){return ay<buAy()&&ay<devir()};

// Net 0: ayın program kaydı "Kayıt dışı harcama" = gelir − bilinen gider. Yalnız kaynak 'bakiye' olan program kayıtları değişir; eski değer nota yazılır.
BD.netSifir=function(ay){var d=BD.ayDurum(ay),bugun=OA.bugunKey(),iz=gunAd(bugun)+' döküm';
 if(!(d.gelir>0))return {ay:ay,uyari:ayAd(ay)+': gelir kaydı yok, net 0 hesaplanamadı (gelir bordrodan eklenir)'};
 var hedef=d.hedef,uy='';if(hedef<0){uy=ayAd(ay)+': bilinen gider gelirden '+tl(-hedef)+' ₺ fazla; net 0 tutturulamadı';hedef=0}
 if(Math.abs(hedef-d.kd)<0.01)return {ay:ay,once:d.kd,sonra:d.kd,uyari:uy};
 var L=fnS().kayit.filter(function(k){return k&&k.kim!='sirket'&&ayK(k.tarih)==ay&&BD.prog(k)}).sort(function(x,y){return (+y.tutar||0)-(+x.tutar||0)});
 var not=function(k,t){k.eski=(Array.isArray(k.eski)?k.eski:[]).concat([{t:r2(k.tutar),ts:Date.now()}]).slice(-20);k.not=(String(k.not||'')+' · '+iz+': önceki '+tl(k.tutar)+' ₺').replace(/^ · /,'').slice(-200);k.tutar=r2(t)};
 if(!L.length){var son=ay+'-'+String(new Date(+ay.slice(0,4),+ay.slice(5,7),0).getDate()).padStart(2,'0');
  var k=fnKaydet({tur:'gider',kim:'cagla',tutar:String(hedef),kalem:GG.KD,tarih:son,not:'Geçmiş ay net 0 dengesi (gelir − bilinen gider) · '+iz,kaynak:'bakiye'});if(k){k.kd='aile';k.bakEk='gecmis'}
  return {ay:ay,once:0,sonra:hedef,uyari:uy}}
 var fark=r2(hedef-d.kd);
 if(fark>0)not(L[0],(+L[0].tutar||0)+fark);
 else{var kal=-fark,sil=[];L.forEach(function(k){if(kal<=0)return;var t=+k.tutar||0,x=Math.min(t,kal);kal=r2(kal-x);if(r2(t-x)<0.01)sil.push(k.id);else not(k,t-x)});
  if(sil.length){var kalan=L.filter(function(k){return sil.indexOf(k.id)<0})[0];fnS().kayit=fnS().kayit.filter(function(k){return sil.indexOf(k.id)<0});
   if(kalan)kalan.not=(String(kalan.not||'')+' · '+iz+': '+sil.length+' kayıt dışı satırı birleştirildi').slice(-200)}}
 return {ay:ay,once:d.kd,sonra:hedef,uyari:uy}};

// Yaz: yedek alınmış olmalı (BD.onay). Döner: {eklendi, zaten, dengeler}
BD.yaz=function(rows){var K=BDO.kayitlar(rows),once={};fnS().kayit.forEach(function(x){once[x.id]=1});
 var n=K.length?OA.iceUygula({kayit:K}):{k:0,a:0},yeni=fnS().kayit.filter(function(x){return !once[x.id]}),aylar={};
 yeni.forEach(function(x){if(x.kaynak=='banka')aylar[ayK(x.tarih)]=1});
 var D=Object.keys(aylar).sort().filter(BD.netSifirAy).map(BD.netSifir);save();
 return {eklendi:yeni.filter(function(x){return x.kaynak=='banka'}).length,zaten:n&&n.a||0,dengeler:D}};
BD.onay=function(){var o=BD.ui.on;if(!o||BD.ui.yaziliyor)return Promise.resolve(false);var K=BDO.kayitlar(o.rows);if(!K.length){BD.ui.er='Eklenecek kayıt seçilmedi';yenile();return Promise.resolve(false)}
 var A=BD.api();if(!A){BD.ui.er='Bu özellik yalnız masaüstü uygulamasında çalışır';yenile();return Promise.resolve(false)}
 BD.ui.yaziliyor=true;yenile();
 return Promise.resolve(typeof saveNow=='function'?saveNow():null).then(function(){return A.yedek()}).then(function(y){
  if(!y||!y.ok)throw new Error('Yedek alınamadı'+(y&&y.err?': '+y.err:'')+'; hiçbir kayıt eklenmedi');
  var s=BD.yaz(o.rows),dg=s.dengeler.filter(function(x){return x.sonra!=null&&x.once!=x.sonra}).map(function(x){return ayAd(x.ay)+' kayıt dışı harcama '+tl(x.once)+' → '+tl(x.sonra)+' ₺'}),
   uy=s.dengeler.filter(function(x){return x.uyari}).map(function(x){return x.uyari});
  BD.ui.on=null;BD.ui.yaziliyor=false;BD.ui.er=uy.join(' · ');
  BD.ui.ok=o.ad+': '+s.eklendi+' kayıt eklendi'+(s.zaten?' ('+s.zaten+' zaten vardı)':'')+(dg.length?' · '+dg.join(' · '):'')+' · yedek: '+String(y.file||'').split(/[\\/]/).pop();
  yenile();BD.siradaki();return true}).catch(function(e){BD.ui.yaziliyor=false;BD.ui.er=e.message||String(e);yenile();return false})};

// ---- Önizleme ekranı (bordro önizlemesiyle aynı dil) ----
BD.secenek=function(r){var o=r.yon=='giris'?[['ic','İç transfer · kaydedilmez'],['gelir','Gelir · eklenmez (bordrodan)']]:[['ic','İç transfer · kaydedilmez']].concat(BD.KALEM.concat(r.kalem&&BD.KALEM.indexOf(r.kalem)<0?[r.kalem]:[]).map(function(k){return ['k:'+k,k]}));
 var v=r.sinif=='gider'?'k:'+r.kalem:r.sinif;return '<select class="oa-in bd-sel" aria-label="Sınıf" onchange="BD.sinifSec('+r.i+',this.value)">'+o.map(function(x){return '<option value="'+E(x[0])+'"'+(x[0]==v?' selected':'')+'>'+E(x[1])+'</option>'}).join('')+'</select>'};
BD.DURUM={yeni:['',''],var:['Zaten eklendi','n'],silinmis:['Silinmişti · geri gelmez','n'],benzer:['Olası tekrar: aynı tutarda kayıt var','o']};
BD.satir=function(r){var d=BD.DURUM[r.durum]||['',''],ek=BDO.eklenebilir(r);
 return '<tr class="bd-r bd-'+r.sinif+(r.ekle&&ek?' bd-ekle':'')+'"><td><input type="checkbox" aria-label="Ekle"'+(r.ekle&&ek?' checked':'')+(ek?'':' disabled')+' onchange="BD.tik('+r.i+',this.checked)"></td>'+
  '<td class="bd-t">'+E(gunAd(r.tarih))+'</td><td class="bd-a"><b>'+E(r.aciklama)+'</b><span class="oa-sub">'+E(r.neden)+(r.sinif=='gider'&&r.not&&r.not!=r.aciklama.slice(0,140)?' · not: '+E(r.not):'')+(r.belirsiz?' · <span class="bd-uy">yön belirsiz, kontrol et</span>':'')+'</span></td>'+
  '<td class="n '+(r.yon=='giris'?'bd-g':'bd-c')+'">'+(r.yon=='giris'?'+':'−')+tl(r.tutar)+'</td><td class="n oa-sub">'+(r.bakiye==null?'':tl(r.bakiye))+'</td><td>'+BD.secenek(r)+'</td><td>'+(d[0]?'<span class="oa-pill '+d[1]+'">'+E(d[0])+'</span>':'')+'</td></tr>'};
BD.onizleme=function(){var o=BD.ui.on,R=o.rows,bu=buAy(),AYL={};R.forEach(function(r){(AYL[r.ay]=AYL[r.ay]||[]).push(r)});
 var K=BDO.kayitlar(R),top=r2(K.reduce(function(n,k){return n+k.tutar},0)),say=function(f){return R.filter(f).length};
 var ust='<span class="br-ust"><button type="button" class="oa-btn sm ghost" onclick="BD.vazgec()">Vazgeç</button><button type="button" class="oa-btn sm" onclick="BD.onay()"'+(K.length&&!BD.ui.yaziliyor?'':' disabled')+'>'+(BD.ui.yaziliyor?'Yazılıyor…':'Onayla · '+K.length+' kayıt ekle')+'</button></span>';
 var h='<div class="ob-pg br-pg bd-pg" id="obDokum">'+OA.baslik('Döküm önizleme',E(o.ad)+(o.banka?' · '+E(o.banka):'')+' · PDF metninden okundu · '+R.length+' hareket'+((BD.ui.kuyruk||[]).length?' · sırada '+BD.ui.kuyruk.length+' dosya daha':''),ust);
 if(BD.ui.er)h+='<div class="ob-uy" role="alert">'+E(BD.ui.er)+'</div>';
 h+='<div class="ob-ok" role="status">'+K.length+' gider eklenecek ('+tl(top)+' ₺) · '+say(function(r){return r.sinif=='ic'})+' iç transfer ve '+say(function(r){return r.sinif=='gelir'})+' gelen para kaydedilmez'+(say(function(r){return r.durum=='var'})?' · '+say(function(r){return r.durum=='var'})+' hareket zaten eklenmiş':'')+'. Her satırın sınıfını değiştirebilirsin.</div>';
 if(BD.kisiselYok())h+='<div class="ob-uy" role="status">İç transfer listende kendi hesapların ve eşinin adı yok: bu hareketler gider/gelir görünebilir. <button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'ayarlar\',\'dokum\')">Ayarlar › Veri ve yedek › İç transfer</button></div>';
 Object.keys(AYL).sort().forEach(function(ay){var L=AYL[ay],eks=L.filter(function(r){return r.ekle&&BDO.eklenebilir(r)}),ekT=r2(eks.reduce(function(n,r){return n+r.tutar},0)),ns=BD.netSifirAy(ay),
   tip=ay>=bu?'Bu ay · yalnız işaretlediğin eklenir':ns?'Geçmiş ay · net 0: kayıt dışı harcama = gelir − bilinen gider':'Ay devri dönemi · net 0’a eşitlenmez, kalan sonraki aya devreder',bilgi='';
  if(ns&&eks.length){var d=BD.ayDurum(ay,ekT);bilgi=d.gelir>0?(d.hedef<0?'<span class="bd-uy">Bilinen gider gelirden '+tl(-d.hedef)+' ₺ fazla olacak</span>':'Kayıt dışı harcama '+tl(d.kd)+' → '+tl(d.hedef)+' ₺ (gelir '+tl(d.gelir)+' − bilinen gider '+tl(d.sabit)+')'):'<span class="bd-uy">Bu ayda gelir kaydı yok; net 0 hesaplanamaz</span>'}
  h+='<section class="oa-card bd-ay"><div class="bd-ab"><div><div class="br-sb">'+E(ayAd(ay))+' · '+eks.length+' / '+L.length+' satır eklenecek ('+tl(ekT)+' ₺)</div><span class="oa-sub">'+tip+(bilgi?' · '+bilgi:'')+'</span></div><span class="bd-at"><button type="button" class="oa-btn ghost sm" onclick="BD.ayTik(\''+ay+'\',true)">Tümünü işaretle</button><button type="button" class="oa-btn ghost sm" onclick="BD.ayTik(\''+ay+'\',false)">Kaldır</button></span></div>'+
   '<div class="bd-kay"><table class="bd-tb"><thead><tr><th>Ekle</th><th>Tarih</th><th>Açıklama</th><th class="n">Tutar ₺</th><th class="n">Bakiye</th><th>Sınıf</th><th></th></tr></thead><tbody>'+L.map(BD.satir).join('')+'</tbody></table></div></section>'});
 h+='<div class="br-alt"><span class="oa-sub">Dosya yalnız bu bilgisayarda okundu; hiçbir yere gönderilmedi. Gelir eklenmez (gelir bordrodan gelir). Onaylayınca önce Veriler\\Yedekler’e yedek alınır; senin girdiğin kayıtlar değişmez.</span></div>';
 return h+'</div>'};

// ---- Aile Bütçesi sayfasına bağlan ----
(function(){var d=ORV.sayfalar&&ORV.sayfalar.butce;if(!d||d.__bd)return;var eski=d.ciz;d.__bd=1;
 d.ciz=function(){if(BD.ui.on)return BD.onizleme();var h=eski.apply(this,arguments);
  var b='<button type="button" class="oa-btn ghost sm" onclick="BD.sec()"'+(BD.ui.okunuyor?' disabled':'')+'>'+(BD.ui.okunuyor?'Okunuyor…':'Döküm içe aktar')+'</button>';
  h=h.replace('onclick="OA.transferDlg()">Transfer</button>','onclick="OA.transferDlg()">Transfer</button>'+b);
  var m=(BD.ui.er?'<div class="ob-uy" role="alert">'+E(BD.ui.er)+'</div>':'')+(BD.ui.ok?'<div class="ob-ok" role="status">'+E(BD.ui.ok)+'</div>':'');
  return m?h.replace(/(<div class="oa-grid3">)/,m+'$1'):h}})();

// ---- Ayarlar › Veri ve yedek › Kendi hesaplarım / iç transfer ----
BD.ayarKart=function(){var L=BD.liste(),H=Object.keys(BD.hafiza()).length;
 return OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#5fe0f5,#06b6d4)','para'),'Kendi hesaplarım / iç transfer',OA.kp(L.length+' desen','n')),
  '<span class="oa-sub">Aile Bütçesi › Döküm içe aktar bu listedeki ad, hesap ve kart numaralarıyla eşleşen hareketleri iç transfer sayar ve kaydetmez (kendi başka hesapların, eşinin hesapları, kendi kartına yükleme). Her satıra bir desen yaz. Büyük/küçük harf ve Türkçe harf fark etmez; <b>*</b> ya da <b>…</b> araya her şey girebilir demektir (ör. kart no “1234…5678”).</span>'+
  '<textarea id="bdIc" class="oa-in" rows="7" style="width:100%;resize:vertical;font-family:inherit" aria-label="İç transfer desenleri">'+E(L.join('\n'))+'</textarea>'+
  '<div class="ob-satir"><button type="button" class="oa-btn" onclick="BD.ayarKaydet()">Kaydet</button><span class="oa-sub">Kalem hafızası: '+H+' açıklama (önizlemede değiştirdiğin sınıflar sonraki dökümde hatırlanır)</span>'+(H?'<button type="button" class="oa-btn ghost sm" onclick="BD.hafizaSil()">Hafızayı temizle</button>':'')+'</div>',0)};
BD.ayarKaydet=function(v){var t=v!=null?v:(document.getElementById('bdIc')||{}).value;if(t==null)return;var L=[];String(t).split(/\r?\n/).forEach(function(x){x=x.trim();if(x&&L.indexOf(x)<0)L.push(x.slice(0,80))});
 BD.ayar().icTransfer=L.slice(0,200);save();try{toast('İç transfer listesi kaydedildi · '+L.length+' desen')}catch(e){}yenile();return L};
BD.hafizaSil=function(){BD.ayar().dokumKalem={};save();yenile()};
})();

// ---- 0.9.82 · Telefon: döküm içe aktarma ----
// Özete küçük "dokum" alanı (aile.dokum): iç transfer desenleri, devir ayı, mükerrer kimlikleri (+ silinen banka kayıtları), kalem hafızası.
// Telefon dökümü yerelde ayrıştırır (mobil/src/lib/dokum.ts, orv-dokum-oku.js ile aynı kurallar); ham döküm buluta gitmez, yalnız onaylanan gider
// satırları finans_kayit {kaynak:'dokum', bid} olayı olarak gelir. Gelen kayıt masaüstü dökümüyle aynı kimliği ve kaynağı ('banka') alır;
// geçmiş ay net 0'a masaüstü hesaplar (BD.netSifir). Ardışık olaylar için tek seferde (gecikmeli) çalışır.
(function(){
var ayK=function(t){return String(t||'').slice(0,7)},devir=function(){return typeof BKD!='undefined'&&BKD.DEVIR?BKD.DEVIR:'0000-00'};
if(typeof bulutOzet=='function'){var _bdOz=bulutOzet;bulutOzet=function(){var oz=_bdOz();try{
 var f=fnS(),K=(f.kayit||[]).filter(function(x){return x&&x.kim!='sirket'&&(x.kaynak=='banka'||/^bd[0-9a-z]+(_\d+)?$/.test(String(x.id||'')))}).map(function(x){return x.id}).slice(-1500),
  S=(Array.isArray(f.silinen)?f.silinen:[]).filter(function(x){return /^bd[0-9a-z]+(_\d+)?$/.test(String(x))}).slice(-1500),H=BD.hafiza(),hz={};
 Object.keys(H).slice(0,300).forEach(function(k){hz[k]=H[k]});
 if(oz.aile)oz.aile.dokum={ic:BD.liste().slice(0,200),devir:devir(),kim:K,sil:S,hafiza:hz}}catch(e){if(window.console)console.warn('[dokum] özet',e)}return oz}}
var bek={},zm=null;
BD.telNet=function(){var A=Object.keys(bek).sort();bek={};zm=null;var n=0;A.forEach(function(ay){try{if(BD.netSifirAy(ay)){BD.netSifir(ay);n++}}catch(e){if(window.console)console.warn('[dokum] net 0',e)}});if(n)save();return n};
if(typeof bulutUygula=='function'){var _bdBu=bulutUygula;bulutUygula=function(e){
 var v=e&&e.tur=='finans_kayit'&&e.veri;
 if(!v||v.kaynak!='dokum'||!/^bd[0-9a-z]+(_\d+)?$/.test(String(v.bid||'')))return _bdBu(e);
 // yalnız gider; kullanıcının kayıtları ve silinmiş banka kayıtları değişmez (fnKaydet aynı kimliği ve silinmişi zaten reddeder)
 if(v.tur!='gider')return;
 var k=fnKaydet({tur:'gider',kim:'cagla',tutar:v.tutar,kalem:v.kalem,tarih:v.tarih,not:v.not,kaynak:'banka'},String(v.bid));
 if(k){bek[ayK(k.tarih)]=1;clearTimeout(zm);zm=setTimeout(BD.telNet,4000)}}}
})();
