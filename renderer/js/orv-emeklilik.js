// Orvane 0.9.75 · İş Günleri › Emeklilik (pano 15). e-Devlet "Çalışma Hayatım › 4A Emeklilik Bilgileri" değerlerini kullanıcı girer; kart kalanı hesaplar.
// Kanun BURADA hesaplanmaz, koda hiçbir değer gömülü değildir. Veri yalnız S.emeklilik (durum.json, bu bilgisayar): buluta, telefona ve eşe gitmez (bulutOzet bunu içermez).
// S.emeklilik = {dogum:'YYYY-MM-DD', basl:'YYYY-MM-DD', prim:sayı, bilgi:'YYYY-MM-DD', kos:[{yas:sayı, gun:sayı}]}  (hepsi boş olabilir)
(function(){
var EMK=window.EMK={};
function d0(x){var d=new Date(x.getFullYear(),x.getMonth(),x.getDate());return d}
EMK.tar=function(s){if(!s||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(s))return null;var a=s.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]);return isNaN(d)||d.getMonth()!=+a[1]-1?null:d};
EMK.anah=function(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}; // uygulamanın gün anahtarı (dolgusuz)
EMK.gos=function(d){return d?('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear():'—'};
function gunFark(a,b){return Math.round((d0(b)-d0(a))/864e5)}
// iki tarih arası yıl/ay/gün (a<=b); negatifse 0
EMK.ymd=function(a,b){a=d0(a);b=d0(b);if(b<=a)return {y:0,m:0,d:0};var y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
 if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return {y:y,m:m,d:d}};
EMK.ymdYaz=function(r){return r.y+' yıl '+r.m+' ay '+r.d+' gün'};
EMK.yasTarihi=function(dogum,yas){if(!dogum||!(+yas>0))return null;var t=new Date(dogum.getFullYear()+(+yas),dogum.getMonth(),dogum.getDate());return t};
// bilgi tarihinden (hariç) bugüne (dahil) kayıt girilmiş, izin/rapor olmayan gün sayısı. dep: {E:{gün:[kayıt]}, izin:function(anahtar)->bool}
EMK.calisilan=function(bilgi,bugun,dep){dep=dep||{E:window.E,izin:function(k){return !!(window.IZL&&IZL[typ(k)])}};var n=0,t=d0(bilgi);t.setDate(t.getDate()+1);var son=d0(bugun);
 while(t<=son){var k=EMK.anah(t),e=dep.E[k];if(e&&e.length&&!dep.izin(k))n++;t.setDate(t.getDate()+1)}return n};
// ileriye: kalan iş günü dolana dek; sayılan gün = izin olmayan, beklenen mesaisi olan gün. dep.say(d)->bool
EMK.ileriTarih=function(bugun,kalan,say){if(!(kalan>0))return null;var t=d0(bugun),n=0,sinir=366*25;for(var i=0;i<sinir;i++){t.setDate(t.getDate()+1);if(say(t)){n++;if(n>=kalan)return t}}return null};
EMK.veri=function(){var v=window.S&&S.emeklilik;return v&&typeof v=='object'?v:{}};
// bütün hesap: dönüş {bos, tahmin, kos:[{yas,gun,yasT,kalanYas,yasYuz,kalanGun,gunYuz,gunT,hak,tamam}]}
EMK.hesap=function(v,bugun,dep){v=v||{};dep=dep||{};var dg=EMK.tar(v.dogum),bi=EMK.tar(v.bilgi),prim=v.prim===''||v.prim==null?null:+v.prim,ks=(v.kos||[]).filter(function(k){return +k.yas>0||+k.gun>0});
 var r={bos:!(dg&&prim!=null&&bi&&ks.length),tahmin:null,kos:[]};if(prim!=null&&bi){r.tahmin=prim+EMK.calisilan(bi,bugun,dep.E?{E:dep.E,izin:dep.izin||function(){return false}}:undefined)}
 var say=dep.gunSay||function(t){var k=EMK.anah(t);if(window.IZL&&IZL[typ(k)])return false;return (window.lim?lim(k):0)>0};
 ks.forEach(function(k){var o={yas:+k.yas||0,gun:+k.gun||0,yasT:null,kalanYas:null,yasYuz:null,kalanGun:null,gunYuz:null,gunT:null,hak:null,tamam:false};
  if(dg&&o.yas>0){o.yasT=EMK.yasTarihi(dg,o.yas);var tam=gunFark(dg,o.yasT);o.kalanYas=EMK.ymd(bugun,o.yasT);o.yasYuz=Math.max(0,Math.min(100,Math.round(gunFark(dg,bugun)/tam*100)))}
  if(r.tahmin!=null&&o.gun>0){o.kalanGun=Math.max(0,o.gun-r.tahmin);o.gunYuz=Math.max(0,Math.min(100,Math.round(r.tahmin/o.gun*100)));o.gunT=o.kalanGun>0?EMK.ileriTarih(bugun,o.kalanGun,say):d0(bugun)}
  var a=o.yasT&&o.yasT>d0(bugun)?o.yasT:(o.yasT?d0(bugun):null),b=o.gunT;
  if((o.yas>0&&!o.yasT)||(o.gun>0&&!b)){o.hak=null}else if(a&&b){o.hak=a>b?a:b}else o.hak=a||b;
  o.tamam=!!(o.hak&&o.hak<=d0(bugun));r.kos.push(o)});
 return r};
// ---- sayfa
function ja(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
// 0.9.77: tarih kutusu yazarken (yılın ilk rakamında) change tetikler; kaydet sayfayı yeniden çizip odağı alır ve 0002 gibi yarım yıl kaydolurdu. Tarih: odaktan çıkınca/Enter ile kaydet.
EMK.uyari='';
EMK.tarihGecerli=function(v){if(v==null||v==='')return true;var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));if(!m)return false;var y=+m[1];return y>=1900&&y<=new Date().getFullYear()};
function alan(et,id,tip,deger,ek){var olay=tip=='date'?'onblur="EMK.kaydet()" onkeydown="if(event.key==\'Enter\')this.blur()"':'onchange="EMK.kaydet()"';return '<label class="em-a">'+et+'<input id="'+id+'" type="'+tip+'" value="'+ja(deger)+'" '+(ek||'')+' '+olay+'></label>'}
function yuz(n,etiket,deger){return '<div class="em-y"><div class="em-yu"><span>'+etiket+'</span><span>'+deger+' · %'+n+'</span></div><div class="em-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+n+'" aria-label="'+etiket+'"><i style="width:'+n+'%"></i></div></div>'}
EMK.ciz=function(){var v=EMK.veri(),bugun=d0(new Date()),h=EMK.hesap(v,bugun),ks=v.kos||[],i;
 var tabs=window.OA&&OA.sekmeler?OA.sekmeler([['gunluk','Günlük'],['ozet','Özet'],['projeler','Projeler'],['gorseller','Görseller'],['izinler','İzinler'],['emeklilik','Emeklilik']],'emeklilik','OB.isGit'):'';
 var s='<section class="em" aria-label="Emeklilik"><header class="em-bas"><div><div class="gn-yol">İş Günleri › Emeklilik</div><h1>Emeklilik</h1></div>'+tabs+'<span class="em-yerel">Yalnız bu bilgisayarda · buluta, telefona, eşe gitmez</span></header>';
 s+='<p class="em-not"><b>e-Devlet\'ten gir.</b> Çalışma Hayatım › 4A Emeklilik Bilgileri\'nde gördüğün değerleri yaz; kanun burada hesaplanmaz. Resmî değer her zaman e-Devlet\'tir.</p>';
 s+='<div class="em-g">'+alan('Tescil / hizmet başlangıç','emBasl','date',v.basl||'')+alan('Doğum tarihi','emDogum','date',v.dogum||'')+alan('Prim gün sayısı','emPrim','number',v.prim==null?'':v.prim,'min="0" step="1" placeholder="gün"')+alan('e-Devlet bilgi tarihi','emBilgi','date',v.bilgi||'')+'</div>';
 if(EMK.uyari){s+='<p class="em-uyari" role="alert">'+ja(EMK.uyari)+'</p>';EMK.uyari=''}
 s+='<div class="em-kh">Emeklilik koşulları <small>e-Devlet\'in gösterdiği; her biri yaş ve prim günü</small></div>';
 for(i=0;i<ks.length;i++)s+='<div class="em-k"><label class="em-a em-ky">Yaş<input id="emYas'+i+'" type="number" min="0" step="1" value="'+ja(ks[i].yas)+'" placeholder="yaş" onchange="EMK.kaydet()"></label><label class="em-a em-kg">Prim günü<input id="emGun'+i+'" type="number" min="0" step="1" value="'+ja(ks[i].gun)+'" placeholder="gün" onchange="EMK.kaydet()"></label><button type="button" class="em-sil" onclick="EMK.sil('+i+')">Sil</button></div>';
 s+='<button type="button" class="em-ekle" onclick="EMK.ekle()">+ Koşul ekle</button>';
 if(h.bos){s+='<div class="em-bos" role="status"><b>e-Devlet\'ten gir.</b> Doğum tarihi, prim gün sayısı, bilgi tarihi ve en az bir koşul girilince kalan yaş ve prim günü burada hesaplanır.</div>'}
 else{s+='<div class="em-t"><span>Tahmini bugünkü prim günü</span><b>'+h.tahmin+' gün <small>tahmini</small></b></div><p class="em-yo">Tahmin = girilen gün + bilgi tarihinden bugüne İş günleri kayıtlarındaki çalışılan günler. İzin ve rapor günleri sayılmaz. Hak kazanma tarihi, kalan prim günü için sonraki iş günleri (izin ve tatil hariç) sayılarak tahmin edilir.</p>';
  h.kos.forEach(function(o,n){s+='<div class="em-c"><div class="em-ch"><b>Koşul '+(n+1)+' · '+(o.yas||'—')+' yaş ve '+(o.gun||'—')+' gün</b><span>'+(o.tamam?'Koşul doldu (tahmini)':'Tahmini hak kazanma: <b>'+EMK.gos(o.hak)+'</b>')+'</span></div><div class="em-cg">'+(o.kalanYas?yuz(o.yasYuz,'Kalan yaş',o.yasT<=bugun?'doldu':EMK.ymdYaz(o.kalanYas)):'<div class="em-y em-yb">Kalan yaş için doğum tarihi ve yaş gir</div>')+(o.kalanGun!=null?yuz(o.gunYuz,'Kalan prim günü',o.kalanGun+' gün'):'<div class="em-y em-yb">Kalan prim için gün ve bilgi tarihi gir</div>')+'</div></div>'})}
 return s+'</section>'};
function oku(){var kos=[],i,el;for(i=0;;i++){var y=document.getElementById('emYas'+i),g=document.getElementById('emGun'+i);if(!y&&!g)break;kos.push({yas:y&&y.value!==''?+y.value:'',gun:g&&g.value!==''?+g.value:''})}
 var g=function(id){var e=document.getElementById(id);return e?e.value:''},p=g('emPrim'),es=EMK.veri()||{};
 var tr=function(id,ad){var x=g(id);if(EMK.tarihGecerli(x))return x;EMK.uyari='Tarihi gg.aa.yyyy olarak tamamla (yıl 1900 ile bugün arası); yarım tarih kaydedilmedi.';return es[ad]||''};
 return {dogum:tr('emDogum','dogum'),basl:tr('emBasl','basl'),prim:p===''?'':+p,bilgi:tr('emBilgi','bilgi'),kos:kos}}
EMK.kaydet=function(){var o=oku();if(window.ORV&&ORV.ayar)ORV.ayar('emeklilik',o);else S.emeklilik=o;try{ORV.yenile()}catch(e){}};
EMK.ekle=function(){var o=EMK.veri(),v={dogum:o.dogum||'',basl:o.basl||'',prim:o.prim==null?'':o.prim,bilgi:o.bilgi||'',kos:(o.kos||[]).concat([{yas:'',gun:''}])};ORV.ayar('emeklilik',v);try{ORV.yenile()}catch(e){}};
EMK.sil=function(n){var o=EMK.veri(),eski=JSON.parse(JSON.stringify(o)),v=JSON.parse(JSON.stringify(o));v.kos=(v.kos||[]).filter(function(_,i){return i!=n});ORV.ayar('emeklilik',v);try{ORV.yenile()}catch(e){}
 if(ORV.hap)ORV.hap('Koşul silindi',function(){ORV.ayar('emeklilik',eski);try{ORV.yenile()}catch(e){}})};
ORV.sayfa('emeklilik',{baslik:'İş Günleri › Emeklilik',ciz:EMK.ciz});
// menü: İş Günleri grubuna (iki temada)
(function(){var m=ORV.KAT&&ORV.KAT.filter(function(k){return k.id=='isgunu'})[0];if(m&&!m.alt.some(function(a){return a.id=='emeklilik'}))m.alt.push({id:'emeklilik',ad:'Emeklilik',kisa:'Emeklilik',renk:'#c4b0ff',ikon:'takvimA',hedef:['home','yil','']})})();
})();
