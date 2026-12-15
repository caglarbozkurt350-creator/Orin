// Orvane 0.9.86 · Tema seçici (pano 29), Mac Koyu/Açık, efektler (pano 31). Hiçbir tema silinmez; eskiler ARSIV'de seçilebilir.
// Durum: S.tema = {ad, vurgu, efekt, esitle, favoriler, onceki}  (yalnız yeni alan; eski S.orvTema vurgu anahtarı olarak korunur)
//   ad: 'gece'|'mac-koyu'|'mac-acik' · vurgu: ORV.TEMA anahtarı · efekt: null (temanın varsayılanı: Mac=sade, Gece=kapali) | efekt kimliği
//   esitle: true ise özete aile.tema={ad,vurgu} girer (yalnız bu ikisi; kişisel veri gitmez) · favoriler: tema kimlikleri · onceki: {ad,vurgu}
// Telefon sekmesi bu alan adlarını kullanır; değiştirme.
(function(){
 var ORV=window.ORV;if(!ORV)return;
 var TS=ORV.TS={};
 // Katalog tasarim/temalar/*.json ile aynı kimlikler (tools/tema-uret.js doğrular). Arşive taşınan tema buraya `arsiv:true` ile kalır.
 TS.TEMALAR=[
  {id:'gece',ad:'Gece',alt:'Koyu · şimdiki',mod:'koyu',aile:'gece',arsiv:false,on:{bg:'radial-gradient(70% 70% at 10% 0,#3b3633 0,transparent 60%),radial-gradient(70% 70% at 100% 100%,#2a3038 0,transparent 60%),#19191b',kart:'#232327',y:'#ececf0',y2:'#77777f'}},
  {id:'mac-koyu',ad:'Mac Koyu',alt:'Cam · koyu',mod:'koyu',aile:'mac',arsiv:false,on:{bg:'radial-gradient(60% 70% at 18% 8%,#3b4c80 0,transparent 62%),radial-gradient(55% 65% at 88% 92%,#5d3d70 0,transparent 62%),#14151a',kart:'rgba(38,40,50,.6)',y:'#f5f5f7',y2:'#8d8d98'}},
  {id:'mac-acik',ad:'Mac Açık',alt:'Cam · açık',mod:'acik',aile:'mac',arsiv:false,on:{bg:'radial-gradient(60% 70% at 18% 8%,#bcd7ff 0,transparent 62%),radial-gradient(55% 65% at 88% 92%,#efc9ff 0,transparent 62%),#eceff5',kart:'rgba(255,255,255,.66)',y:'#1d1d1f',y2:'#9a9aa3'}},
  {id:'mac-cam-koyu',ad:'Mac Cam Koyu',alt:'Buzlu · koyu',mod:'koyu',aile:'mac',arsiv:false,on:{bg:'radial-gradient(60% 70% at 18% 8%,#3b4c80 0,transparent 62%),radial-gradient(55% 65% at 88% 92%,#5d3d70 0,transparent 62%),#14151a',kart:'rgba(70,82,115,.4)',y:'#f5f7fb',y2:'#aab2c6'}},
  {id:'mac-cam-acik',ad:'Mac Cam Açık',alt:'Buzlu · açık',mod:'acik',aile:'mac',arsiv:false,on:{bg:'radial-gradient(60% 70% at 18% 8%,#bcd7ff 0,transparent 62%),radial-gradient(55% 65% at 88% 92%,#efc9ff 0,transparent 62%),#eceff5',kart:'rgba(255,255,255,.45)',y:'#16181d',y2:'#7a8090'}},
  {id:'mac-grafit-koyu',ad:'Mac Grafit Koyu',alt:'Mat · koyu',mod:'koyu',aile:'mac',arsiv:false,on:{bg:'#121214',kart:'#232427',y:'#f2f2f4',y2:'#8e8f97'}},
  {id:'mac-grafit-acik',ad:'Mac Grafit Açık',alt:'Mat · açık',mod:'acik',aile:'mac',arsiv:false,on:{bg:'#e4e4e8',kart:'#f7f7f9',y:'#1c1c1e',y2:'#8a8a92'}}
 ];
 TS.EFEKTLER=[['kapali','Kapalı','Halka yok'],['sade','Sade','Yalnız parlama'],['canli','Canlı','Dönen gradyan'],['nabiz','Nabız','Parlama atar'],['kesikli','Kesikli','Dönen kesik halka'],['cokrenkli','Çok renkli','Üç tonlu dönüş'],['ciftkenar','Çift kenar','İç halka soluk']];
 function tema(id){return TS.TEMALAR.filter(function(t){return t.id==id})[0]}
 TS.durum=function(){var t=S.tema;if(!t||typeof t!='object'){t=S.tema={ad:'mac-koyu',vurgu:(typeof ORV.temaAl=='function'?ORV.temaAl():'turuncu'),efekt:null,esitle:false,favoriler:[],onceki:null}}
  if(!tema(t.ad))t.ad='mac-koyu';if(!ORV.TEMA[t.vurgu])t.vurgu=ORV.temaAl();if(!Array.isArray(t.favoriler))t.favoriler=[];if(t.esitle!==true)t.esitle=false;if(t.efekt===undefined)t.efekt=null;if(t.onceki===undefined)t.onceki=null;return t};
 TS.efektEtkin=function(){var t=TS.durum();if(t.efekt)return t.efekt;return tema(t.ad).aile=='mac'?'sade':'kapali'};
 function kaydet(){if(typeof save=='function')save()}
 // hareketi azalt ya da pil tasarrufu → animasyonlar durur
 TS.pil=false;
 TS.durdur=function(){var h=document.documentElement;h.classList.toggle('orv-dur',!!(ORV.azalt()||TS.pil))};
 try{if(navigator.getBattery)navigator.getBattery().then(function(b){var g=function(){TS.pil=!b.charging&&b.level<=0.2;TS.durdur()};['chargingchange','levelchange'].forEach(function(e){b.addEventListener(e,g)});g()})}catch(e){}
 try{var mq=window.matchMedia('(prefers-reduced-motion: reduce)');(mq.addEventListener||mq.addListener).call(mq,'change',TS.durdur)}catch(e){}
 // ağır 3D demolar (küp, genie, eğim): seçmeli, varsayılan kapalı. Ayar S.orvAgir3d
 TS.agir3d=function(){return !!S.orvAgir3d};
 TS.agirUygula=function(){document.documentElement.classList.toggle('orv-3d',TS.agir3d())};
 TS.agirTog=function(){S.orvAgir3d=!S.orvAgir3d;kaydet();TS.agirUygula();TS.yenile()};
 // uygula: html'e görünüm, efekt; açık tema sınıfı. Kullanıcı verisine dokunmaz.
 TS.uygula=function(){var t=TS.durum(),h=document.documentElement,x=tema(t.ad),prev=TS._ad,degisti=false;
  h.setAttribute('data-gorunum',t.ad);h.setAttribute('data-efekt',TS.efektEtkin());
  // Kullanıcının elle açtığı açık tema (S.orvAcik) Mac'e geçerken S.orvAcikGece'ye saklanır, Gece'ye dönünce geri yüklenir; hiçbir zaman silinmez
  if(x.aile=='mac'){if(prev&&tema(prev).aile!='mac'&&prev!==t.ad){S.orvAcikGece=!!S.orvAcik;degisti=true}
   if(prev===undefined&&S.orvAcikGece===undefined&&!!S.orvAcik&&x.mod!='acik'){S.orvAcikGece=true;degisti=true}
   var acik=x.mod=='acik';if(!!S.orvAcik!==acik){S.orvAcik=acik;degisti=true}}
  else if(prev&&tema(prev).aile=='mac'&&S.orvAcikGece!==undefined){if(!!S.orvAcik!==!!S.orvAcikGece){S.orvAcik=!!S.orvAcikGece;degisti=true}}
  TS._ad=t.ad;
  if(degisti){try{ORV.acikUygula()}catch(e){}kaydet()}
  TS.durdur();TS.agirUygula()};
 // 380 ms çapraz geçiş
 function gecis(fn){var h=document.documentElement;if(ORV.azalt()||TS.pil||h.classList.contains('orv-smoke')){fn();return}
  if(document.startViewTransition){try{document.startViewTransition(fn);return}catch(e){}}
  h.classList.add('orv-xf');fn();setTimeout(function(){h.classList.remove('orv-xf')},400)}
 TS.yenile=function(){try{if(typeof area!='undefined'&&area=='orv'&&typeof pg!='undefined'&&pg=='ayarlar'&&typeof yenile=='function')yenile()}catch(e){}};
 var onayEl=null,onayZ=0;
 function onay(metin,geri,tut){TS.onayKapat();var d=document.createElement('div');d.className='ts-onay';d.setAttribute('role','status');d.innerHTML='<span></span>'+(tut?'<button type="button" class="ana" data-a="tut">Tut</button>':'')+'<button type="button" data-a="geri">Geri al</button>';d.firstChild.textContent=metin;
  d.addEventListener('click',function(e){var a=e.target&&e.target.getAttribute&&e.target.getAttribute('data-a');if(a=='geri')geri();if(a=='geri'||a=='tut')TS.onayKapat()});document.body.appendChild(d);onayEl=d;onayZ=setTimeout(function(){if(!tut)TS.onayKapat()},5000)}
 TS.onayKapat=function(){clearTimeout(onayZ);if(onayEl&&onayEl.parentNode)onayEl.parentNode.removeChild(onayEl);onayEl=null};
 // seçim: onceki kaydına eski değer yazılır
 function degistir(ad,vurgu,sessiz){var t=TS.durum(),eski={ad:t.ad,vurgu:t.vurgu};
  if(ad==t.ad&&(!vurgu||vurgu==t.vurgu))return eski;
  gecis(function(){t.onceki=eski;if(ad)t.ad=ad;if(vurgu){t.vurgu=vurgu;ORV.tema(vurgu)}kaydet();TS.uygula();TS.yenile()});return eski}
 TS.sec=function(ad){if(!tema(ad))return;var eski=degistir(ad);onay('Tema: '+tema(ad).ad,function(){TS.geriYukle(eski)})};
 TS.geriYukle=function(o){if(!o)return;var t=TS.durum();gecis(function(){t.ad=tema(o.ad)?o.ad:'mac-koyu';if(o.vurgu&&ORV.TEMA[o.vurgu]){t.vurgu=o.vurgu;ORV.tema(o.vurgu)}kaydet();TS.uygula();TS.yenile()})};
 TS.vurguSec=function(k){if(!ORV.TEMA[k])return;var t=TS.durum();if(t.vurgu==k)return;var eski={ad:t.ad,vurgu:t.vurgu};t.onceki=eski;gecis(function(){t.vurgu=k;ORV.tema(k);kaydet();TS.yenile()});onay('Vurgu: '+ORV.TEMA[k].ad,function(){TS.geriYukle(eski)})};
 TS.oncekineDon=function(){var t=TS.durum(),o=t.onceki;if(!o)return;var simdi={ad:t.ad,vurgu:t.vurgu};gecis(function(){t.ad=tema(o.ad)?o.ad:'mac-koyu';if(o.vurgu&&ORV.TEMA[o.vurgu]){t.vurgu=o.vurgu;ORV.tema(o.vurgu)}t.onceki=simdi;kaydet();TS.uygula();TS.yenile()})};
 // rastgele dene: yalnız önizler; "Tut" ya da "Geri al"
 TS.rastgele=function(){var t=TS.durum(),adlar=TS.TEMALAR.filter(function(x){return !x.arsiv}),vk=Object.keys(ORV.TEMA),eski={ad:t.ad,vurgu:t.vurgu},ad,v,n=0;
  do{ad=adlar[Math.floor(Math.random()*adlar.length)].id;v=vk[Math.floor(Math.random()*vk.length)];n++}while(ad==t.ad&&v==t.vurgu&&n<20);
  gecis(function(){t.ad=ad;t.vurgu=v;ORV.tema(v);TS.uygula();TS.yenile()});
  onay('Deneniyor: '+tema(ad).ad+' · '+ORV.TEMA[v].ad,function(){TS.geriYukle(eski)},true);
  var tut=onayEl&&onayEl.querySelector('[data-a=tut]');if(tut)tut.addEventListener('click',function(){t.onceki=eski;kaydet()})};
 TS.favori=function(id){var t=TS.durum(),i=t.favoriler.indexOf(id);if(i<0)t.favoriler.push(id);else t.favoriler.splice(i,1);kaydet();TS.yenile()};
 TS.efektSec=function(k){var t=TS.durum();if(!TS.EFEKTLER.some(function(e){return e[0]==k}))return;t.efekt=k;kaydet();TS.uygula();TS.yenile()};
 TS.esitleTog=function(){var t=TS.durum();t.esitle=!t.esitle;kaydet();TS.yenile()};
 TS.suz='tumu';TS.suzSec=function(k){TS.suz=k;TS.yenile()};
 // ---- Ayarlar › Görünüm kartları ----
 function yildizSvg(on){return '<svg width="14" height="14" viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>'}
 function kart(x,t){var sec=t.ad==x.id,fav=t.favoriler.indexOf(x.id)>=0,o=x.on;
  return '<div style="position:relative;width:172px;flex:none"><button type="button" class="ts-kart" data-tema-kart="'+x.id+'" aria-pressed="'+sec+'" aria-label="'+x.ad+' teması" onclick="ORV.TS.sec(\''+x.id+'\')"><span class="ts-on" style="background:'+o.bg+'"><div style="background:'+o.kart+'"><i style="width:52%;background:'+o.y+'"></i><i style="background:'+o.y2+'"></i><b></b></div></span><span class="ts-ad" style="display:block">'+x.ad+'</span><span class="ts-alt" style="display:block">'+x.alt+(sec?' · kullanımda':'')+'</span></button>'+
   '<button type="button" class="ts-yildiz'+(fav?' on':'')+'" aria-pressed="'+fav+'" aria-label="'+x.ad+' favori" onclick="ORV.TS.favori(\''+x.id+'\')">'+yildizSvg(fav)+'</button></div>'}
 TS.html=function(){var t=TS.durum(),vis=TS.TEMALAR.filter(function(x){return !x.arsiv}),ars=TS.TEMALAR.filter(function(x){return x.arsiv}),lst=vis.filter(function(x){return TS.suz!='fav'||t.favoriler.indexOf(x.id)>=0}),on=t.onceki&&tema(t.onceki.ad);
  var h='<div class="ts-arac"><button type="button" class="ts-bt" onclick="ORV.TS.rastgele()">Rastgele dene</button><button type="button" class="ts-bt" onclick="ORV.TS.oncekineDon()"'+(on?'':' disabled')+'>Önceki temaya dön'+(on?' · '+tema(t.onceki.ad).ad:'')+'</button><span class="ts-seg"><button type="button" aria-pressed="'+(TS.suz!='fav')+'" onclick="ORV.TS.suzSec(\'tumu\')">Tümü</button><button type="button" aria-pressed="'+(TS.suz=='fav')+'" onclick="ORV.TS.suzSec(\'fav\')">Favoriler</button></span></div>'+
   '<div class="ts-kartlar" id="tsKartlar">'+(lst.length?lst.map(function(x){return kart(x,t)}).join(''):'<span class="oa-sub">Henüz favori yok; kartlardaki yıldıza dokun.</span>')+'</div>'+
   '<div class="oa-sub" style="margin:14px 0 6px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">Vurgu rengi</div><div class="ob-tem" id="obTema">'+Object.keys(ORV.TEMA).map(function(k){var x=ORV.TEMA[k];return '<button type="button" class="ob-tm" data-tema="'+k+'" aria-pressed="'+(k==t.vurgu)+'" aria-label="'+x.ad+' vurgu rengi" onclick="ORV.TS.vurguSec(\''+k+'\')"><span class="ob-tsw" style="background:linear-gradient(160deg,'+x.acc2+','+x.acc+')">'+(k==t.vurgu?ORV.svg('tik',22,3):'')+'</span>'+x.ad+(x.sivi?'<span class="ob-sv">Sıvı cam</span>':'')+'</button>'}).join('')+'</div>'+
   '<div class="oa-sub" style="margin:14px 0 6px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">Efekt</div><div class="ts-efek" id="tsEfekt">'+TS.EFEKTLER.map(function(e){return '<button type="button" class="ts-ef" data-efekt="'+e[0]+'" aria-pressed="'+(TS.efektEtkin()==e[0])+'" onclick="ORV.TS.efektSec(\''+e[0]+'\')"><span class="orv-halka" data-ef="'+e[0]+'"></span><span>'+e[1]+'</span><small>'+e[2]+'</small></button>'}).join('')+'</div>'+
   '<div class="ob-ay" style="margin-top:10px"><div><b>Masaüstü ve telefon aynı tema olsun</b><span class="oa-sub">Açıkken telefon masaüstündeki seçimi izler. Yalnız tema adı ve vurgu eşitlenir; kişisel veri gitmez.</span></div><button type="button" class="ob-tg'+(t.esitle?' on':'')+'" role="switch" aria-checked="'+t.esitle+'" aria-label="Telefonla eşitle" onclick="ORV.TS.esitleTog()"><span></span></button></div>'+
   '<div class="ob-ay"><div><b>Ağır 3D demolar</b><span class="oa-sub">Küp, genie, eğim gibi ağır hareketler. Varsayılan kapalı.</span></div><button type="button" class="ob-tg'+(TS.agir3d()?' on':'')+'" role="switch" aria-checked="'+TS.agir3d()+'" aria-label="Ağır 3D demolar" onclick="ORV.TS.agirTog()"><span></span></button></div>'+
   TS.otoHtml()+'<div class="ts-arsiv"><div><b>Arşiv</b><div class="oa-sub">Eski temalar silinmez; yenisi gelince buraya taşınır. Şimdi: '+ars.length+' tema.</div></div></div>'+(ars.length?'<div class="ts-kartlar" id="tsArsiv" style="margin-top:10px">'+ars.map(function(x){return kart(x,t)}).join('')+'</div>':'');
  return h};
 // efekt önizleme halkaları data-efekt'e bağlı değil; kendi efektini göstermek için kapsamlı kural
 // Ayarlar › Görünüm: eski "Tema rengi" kartının renk listesi yeni seçiciyle değişir (renk düğmeleri #obTema içinde kalır)
 if(window.OB&&OB.ayarlar){var _ay=OB.ayarlar;OB.ayarlar=function(){var h=_ay.apply(this,arguments);try{var a=h.indexOf('<div class="ob-tem" id="obTema">');if(a>=0){var b=h.indexOf('</div><div class="ob-satir" style="padding-top:8px',a);if(b>0)h=h.slice(0,a)+TS.html()+h.slice(b+6);h=h.replace('>Tema rengi<','>Tema<')}}catch(e){}return h}}
 TS.otoHtml=function(){var o=oto(),sec=function(k,v){return '<select class="oa-in" aria-label="'+k+'" onchange="ORV.TS.otoAyar(\''+k+'\',this.value)">'+TS.TEMALAR.map(function(x){return '<option value="'+x.id+'"'+(x.id==v?' selected':'')+'>'+x.ad+'</option>'}).join('')+'</select>'},sa=function(k,v){return '<input class="oa-in" type="time" aria-label="'+k+'" value="'+v+'" onchange="ORV.TS.otoAyar(\''+k+'\',this.value)">'};
  return '<div class="ob-ay"><div><b>Gündüz açık, akşam koyu</b><span class="oa-sub">Sistem ayarını izlemek yerine saate göre geçer. Varsayılan kapalı.</span></div><button type="button" class="ob-tg'+(o.acik?' on':'')+'" role="switch" aria-checked="'+o.acik+'" aria-label="Zamana göre otomatik tema" onclick="ORV.TS.otoTog()"><span></span></button></div>'+(o.acik?'<div class="ob-satir" id="tsOto"><span class="oa-sub">Gündüz</span>'+sec('gunduz',o.gunduz)+'<span class="oa-sub">Akşam</span>'+sec('aksam',o.aksam)+'<span class="oa-sub">Açık başlar</span>'+sa('acikSaat',o.acikSaat)+'<span class="oa-sub">Koyu başlar</span>'+sa('koyuSaat',o.koyuSaat)+'</div>':'')};
 // telefon özeti: yalnız esitle açıkken, yalnız {ad, vurgu}
 if(typeof bulutOzet=='function'){var _oz=bulutOzet;bulutOzet=function(){var oz=_oz();try{var t=TS.durum();if(t.esitle&&oz&&oz.aile)oz.aile.tema={ad:t.ad,vurgu:t.vurgu,efekt:TS.efektEtkin(),favoriler:t.favoriler.slice()}}catch(e){}return oz}}
 // ORV.tema (vurgu) değişince S.tema.vurgu da eşit kalsın
 var _t=ORV.tema;ORV.tema=function(k,kaydetme){var r=_t.apply(this,arguments);try{var t=S.tema;if(t&&typeof t=='object'&&ORV.TEMA[r])t.vurgu=r}catch(e){}return r};
 // ---- Zamana göre otomatik koyu/açık (varsayılan kapalı; saatler ayarlanır). Ayar S.temaOto = {acik, gunduz, aksam, acikSaat, koyuSaat}; S.tema alanlarına dokunmaz ----
 function oto(){var o=S.temaOto;if(!o||typeof o!='object')o=S.temaOto={acik:false,gunduz:'mac-acik',aksam:'mac-koyu',acikSaat:'07:00',koyuSaat:'19:00'};return o}
 TS.oto=oto;
 function dk(s){var m=/^(\d{1,2}):(\d{2})$/.exec(String(s||''));return m?(+m[1])*60+(+m[2]):null}
 TS.otoHedef=function(simdi){var o=oto(),a=dk(o.acikSaat),k=dk(o.koyuSaat);if(a==null)a=420;if(k==null)k=1140;var d=simdi||new Date(),m=d.getHours()*60+d.getMinutes(),gun=a<k?(m>=a&&m<k):(m>=a||m<k);var ad=gun?o.gunduz:o.aksam;return tema(ad)?ad:(gun?'mac-acik':'mac-koyu')};
 TS.otoUygula=function(simdi){var o=oto();if(!o.acik)return false;var t=TS.durum(),hedef=TS.otoHedef(simdi);if(hedef==t.ad)return false;t.ad=hedef;kaydet();TS.uygula();TS.yenile();return true};
 TS.otoTog=function(){var o=oto();o.acik=!o.acik;kaydet();if(o.acik)TS.otoUygula();TS.yenile()};
 TS.otoAyar=function(k,v){var o=oto();if(['gunduz','aksam'].indexOf(k)>=0&&!tema(v))return;if(['acikSaat','koyuSaat'].indexOf(k)>=0&&dk(v)==null)return;o[k]=v;kaydet();TS.otoUygula();TS.yenile()};
 setInterval(function(){try{TS.otoUygula()}catch(e){}},60000);
 // ---- Telefondan gelen tema_sec olayı: yalnız S.tema.esitle açıksa, 5 dakikadan eskiyse yok sayılır; hiçbir kayıt silinmez (favoriler birleşir) ----
 var gordu={};TS.telefondan=function(v,e){var t=TS.durum();if(!t.esitle||!v||typeof v!='object')return false;
  if(e&&e.ts&&Date.now()-e.ts>300000)return false;var anah=e&&e.id;if(anah){if(gordu[anah])return false;gordu[anah]=1}
  var ad=tema(v.ad)?v.ad:null,vk=ORV.TEMA[v.vurgu]?v.vurgu:null,ef=TS.EFEKTLER.some(function(x){return x[0]==v.efekt})?v.efekt:null;
  if(!ad&&!vk&&!ef&&!Array.isArray(v.favoriler))return false;
  var eski={ad:t.ad,vurgu:t.vurgu};
  gecis(function(){if(ad&&ad!=t.ad){t.onceki=eski;t.ad=ad}if(vk&&vk!=t.vurgu){t.vurgu=vk;ORV.tema(vk)}if(ef)t.efekt=ef;
   if(Array.isArray(v.favoriler))v.favoriler.forEach(function(f){if(typeof f=='string'&&tema(f)&&t.favoriler.indexOf(f)<0)t.favoriler.push(f)});
   kaydet();TS.uygula();TS.yenile()});return true};
 if(typeof bulutUygula=='function'){var _bu=bulutUygula;bulutUygula=function(e){if(e&&e.tur=='tema_sec'){TS.telefondan(e.veri||{},e);return}return _bu(e)}}
 // ---- Kapanış hareketleri (pano 28): menü (#dd, #cx), popover (#orvPop), sheet/diyalog (#ov). Kapanış açılıştan %60 hızlıdır (0,4 × orta süre).
 // Hareket kapalıyken (Gece, hareketi azalt, pil tasarrufu, smoke) ya da hareketi azalt açıkken kapanış ANINDA olur.
 // Kapanış sürerken yeni açılış gelirse (içerik yeniden yazılır / popover açılır) bekleyen kapanış iptal edilir; böylece çakışma ya da takılma olmaz.
 TS.zorla=null;
 TS.hareketli=function(){if(TS.zorla!=null)return TS.zorla;var h=document.documentElement;return (h.getAttribute('data-gorunum')||'').indexOf('mac')==0&&!ORV.azalt()&&!TS.pil&&!h.classList.contains('orv-smoke')};
 TS.kapSure=function(){return Math.round(200*0.4)+20};
 function iptal(el){if(!el)return;if(el._kz){clearTimeout(el._kz);el._kz=null}el.classList.remove('orv-kapan')}
 TS.iptal=iptal;
 // gorunur: öğe şu an açık mı; bitir: gerçek gizleme. Hareket yoksa bitir hemen çağrılır.
 TS.kapat=function(el,gorunur,bitir){if(!el)return false;if(!TS.hareketli()||!gorunur){iptal(el);bitir();return true}
  if(el._kz)return true; // zaten kapanıyor
  el.classList.add('orv-kapan');el._kz=setTimeout(function(){el._kz=null;el.classList.remove('orv-kapan');bitir()},TS.kapSure());return true};
 function izle(el){if(!el||el._izle)return;el._izle=1;try{new MutationObserver(function(){iptal(el)}).observe(el,{childList:true})}catch(e){}}
 function baglaKapanis(){['ov','dd','cx'].forEach(function(i){izle(document.getElementById(i))});
  if(baglaKapanis.k)return;baglaKapanis.k=1;
  if(typeof cfNo=='function'){var _cf=cfNo;cfNo=function(){var o=document.getElementById('ov');if(!o)return _cf();var g=o.style.display!='none';try{CFN=null}catch(e){}TS.kapat(o,g,function(){_cf()})}}
  if(typeof closeM=='function'){var _cm=closeM;closeM=function(){var d=document.getElementById('dd'),g=!!d&&d.style.display!='none';_cm();if(d&&g&&TS.hareketli()){d.style.display='block';TS.kapat(d,true,function(){d.style.display='none'})}}}
  if(typeof closeCx=='function'){var _cc=closeCx;closeCx=function(){var c=document.getElementById('cx'),g=!!c&&c.style.display!='none'&&c.style.display!='';if(!c||!g)return _cc();TS.kapat(c,true,function(){_cc()})}}
  if(ORV.popAc){var _pa=ORV.popAc;ORV.popAc=function(v){var p=document.getElementById('orvPop');if(!p)return _pa(v);izle(p);
   if(p._kz&&v===undefined)v=true; // kapanırken tekrar tıklanırsa yeniden aç
   if(v!==false){iptal(p);return _pa(v)}
   var ac=p.classList.contains('ac');if(!ac||!TS.hareketli())return _pa(v);
   _pa(false);p.classList.add('ac');TS.kapat(p,true,function(){p.classList.remove('ac')})}}}
 baglaKapanis();document.addEventListener('DOMContentLoaded',baglaKapanis);
 // profil fotoğrafı halkası (pano 31): fotoğraflı avatarlar .orv-halka sınıfını alır, böylece seçili efekti gösterir
 var zA=0;function halkala(){zA=0;try{[].forEach.call(document.querySelectorAll('.of-av.of-has:not(.orv-halka)'),function(e){e.classList.add('orv-halka')})}catch(e){}}
 TS.halkala=halkala;
 try{new MutationObserver(function(){if(!zA)zA=requestAnimationFrame(halkala)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
 TS.uygula();
 document.addEventListener('DOMContentLoaded',function(){TS.uygula()});
})();
