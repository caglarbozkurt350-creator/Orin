// ========================================================================
// Orvane · Ailem › Aylık Bütçe: görünüm seçici (Sekmeli · Sade · Gün gün).
// Tasarımlar: Claude Design "Ekran 7 · Sade" (GelirGiderSade.dc.html) ve "Ekran 8 · Gün gün" (GelirGiderGunluk.dc.html).
// Düzen, hesaplar ve etkileşim oradaki renderVals'tan; veri ve kayıt işlemleri orv-butce.js ile ortak:
//  • Veri GG.veri(GG.ay()) — üç görünüm aynı kayıtları ve aynı ay seçimini (GG.ui.ay) kullanır.
//  • Kaydet / sil GG.ekle, GG.guncelle, GG.silKayit üzerinden (Aile Bütçesi bakiyesi + eşitleme; kural/koruma sarmalayıcıları dahil).
// Seçim localStorage 'orvButceGorunum' anahtarında hatırlanır.
// ========================================================================
(function(){
var AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
var E=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var tl=function(n){return Math.round(+n||0).toLocaleString('tr-TR')};
var gec=function(s){return 'animation-delay:'+s.toFixed(3)+'s'};
var LS='orvButceGorunum';
GG.GOR=[['sekmeli','Sekmeli'],['sade','Sade'],['gun','Gün gün']];
var gecerli=function(g){return GG.GOR.some(function(x){return x[0]==g})};
try{var kay=localStorage.getItem(LS);if(gecerli(kay))GG.ui.gor=kay}catch(e){}
// Görünüme özgü süzgeçler (ay ve düzenleme durumu GG.ui'de ortak)
GG.sd={q:'',tur:'Tümü',kalem:'Tümü',kisi:'Tümü',kasa:'Tümü',sk:'tarih',yon:-1};
GG.gn={q:'',tur:'Tümü',kalem:'',sira:'tarih',sec:null,t:null};

// ---------- Seçici ----------
GG.gorSecici=function(){var u=GG.ui,i=GG.GOR.map(function(x){return x[0]}).indexOf(u.gor);
 return '<div class="gg-gor" role="group" aria-label="Görünüm" style="--i:'+i+'"><span class="gg-gorl">Görünüm</span><div class="gg-gork"><span class="gg-gorh" aria-hidden="true"></span>'+GG.GOR.map(function(x){var on=x[0]==u.gor;return '<button type="button" class="gg-gb'+(on?' on':'')+'" data-g="'+x[0]+'" aria-pressed="'+on+'" onclick="GG.gorunum(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div></div>'};
// Geçiş: kabuk yerinde kalır, seçici hapı kayar, gövde yumuşakça yeniden girer
GG.gorunum=function(g){if(!gecerli(g)||GG.ui.gor==g)return;var u=GG.ui;u.gor=g;try{localStorage.setItem(LS,g)}catch(e){}
 u.edit=null;u.yeni=false;u.hov=null;GG.gn.sec=null;GG.gn.t=null;
 var k=document.getElementById('ggKok');if(!k){ORV.yenile();return}
 GG.GOR.forEach(function(x){k.classList.toggle('gg-v-'+x[0],x[0]==g)});
 var s=k.querySelector('.gg-gor');if(s){s.style.setProperty('--i',GG.GOR.map(function(x){return x[0]}).indexOf(g));[].forEach.call(s.querySelectorAll('.gg-gb'),function(b){var on=b.getAttribute('data-g')==g;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
 var n=k.querySelector('.gg-sek');if(n){n.hidden=g!='sekmeli';n.classList.toggle('gg-gizli',g!='sekmeli')}
 var gv=document.getElementById('ggGovde');if(gv){gv.classList.remove('gg-gecis');void gv.offsetWidth;gv.classList.add('gg-gecis');gv.addEventListener('animationend',function son(e){if(e.target!==gv)return;gv.classList.remove('gg-gecis');gv.removeEventListener('animationend',son)})}
 GG.govdeYenile(true)};

// ---------- EKRAN 7 · SADE ----------
GG.SDKOL=[['tarih','Tarih','left'],['tur','Tür','left'],['kalem','Kalem','left'],['not','Açıklama','left'],['kisi','Kişi','left'],['kasa','Kasa','left'],['kaynak','Kaynak','left'],['tutar','Tutar','right']];
GG.sdSatirlar=function(v){var s=GG.sd,q=String(s.q||'').trim().toLocaleLowerCase('tr');
 var L=v.ayR.map(function(k){var ki=GG.kisi(k),ka=GG.kasa(k),ky=GG.kaynak(k);return{id:k.id,k:k,tarih:k.tarih,tur:k.tur,turAd:k.tur=='gelir'?'Gelir':'Gider',kalem:k.kalem||'Diğer',not:k.not||'',kisi:ki,kisiAd:GG.KISI[ki][0],kasa:ka,kasaAd:GG.KASA[ka],kaynak:ky,kaynakAd:GG.KAYNAK[ky][0],tutar:+k.tutar||0,ts:k.ts||0}});
 var f=L.filter(function(r){return (s.tur=='Tümü'||(s.tur=='Gelir')==(r.tur=='gelir'))&&(s.kalem=='Tümü'||r.kalem==s.kalem)&&(s.kisi=='Tümü'||r.kisi==s.kisi)&&(s.kasa=='Tümü'||r.kasa==s.kasa)&&(!q||(r.not+' '+r.kalem).toLocaleLowerCase('tr').indexOf(q)>=0)});
 var alan={tarih:'tarih',tur:'turAd',kalem:'kalem',not:'not',kisi:'kisiAd',kasa:'kasaAd',kaynak:'kaynakAd'}[s.sk];
 f.sort(function(x,y){var p=s.sk=='tutar'?GG.isaret(x.tur)*x.tutar-GG.isaret(y.tur)*y.tutar:String(x[alan]).localeCompare(String(y[alan]),'tr');return (p||(x.ts-y.ts))*s.yon});
 return{tum:L,f:f}};
GG.sade=function(v){var s=GG.sd,S=GG.sdSatirlar(v),A=v.ayR,net=v.gl-v.gd;
 var kutu=function(et,deger,alt,sinif,d){return '<div class="gs-oz'+(sinif?' '+sinif:'')+'" style="'+gec(d)+'"><span class="gs-ozb">'+et+'</span><b>'+deger+'</b><span class="gs-oza">'+alt+'</span></div>'};
 var oz='<section class="gs-ozet" aria-label="Ay özeti">'+kutu('Gelir',GG.say(v.gl,'tl',.15)+' ₺',A.filter(function(r){return r.tur=='gelir'}).length+' kayıt','gelir',.12)+kutu('Gider',GG.say(v.gd,'tl',.2)+' ₺',A.filter(function(r){return r.tur=='gider'}).length+' kayıt','',.17)+
  kutu('Net','<span style="color:'+(net<0?'#b42318':'#1f7a35')+'">'+(net<0?'−':'')+GG.say(Math.abs(net),'tl',.25)+' ₺</span>','gelir − gider','',.22)+kutu('Kayıt dışı harcama',GG.say(v.kd,'tl',.3)+' ₺','bakiye bildiriminden','kd',.27)+'</section>';
 var uniq=function(alan,ad){var x={};S.tum.forEach(function(r){x[r[alan]]=ad?ad(r):r[alan]});return [['Tümü','Tümü']].concat(Object.keys(x).map(function(k){return[k,x[k]]}).sort(function(a,b){return a[1].localeCompare(b[1],'tr')}))};
 var sec=function(id,et,alan,L){return '<label class="gs-l">'+et+'<select id="'+id+'" onchange="GG.sdSuz(\''+alan+'\',this.value)">'+L.map(function(o){return '<option value="'+E(o[0])+'"'+(o[0]==s[alan]?' selected':'')+'>'+E(o[1])+'</option>'}).join('')+'</select></label>'};
 var suz='<section class="gs-suz" aria-label="Süzgeçler"><label class="gs-l gs-ara">Ara<input type="search" id="gsAra" value="'+E(s.q)+'" placeholder="Açıklama veya kalem" oninput="GG.sdAra(this.value)"></label>'+
  '<div class="gs-tur" role="group" aria-label="Tür">'+['Tümü','Gelir','Gider'].map(function(t){return '<button type="button" class="'+(s.tur==t?'on':'')+'" aria-pressed="'+(s.tur==t)+'" onclick="GG.sdSuz(\'tur\',\''+t+'\')">'+t+'</button>'}).join('')+'</div>'+
  sec('gsKalem','Kalem','kalem',uniq('kalem'))+sec('gsKisi','Kişi','kisi',uniq('kisi',function(r){return r.kisiAd}))+sec('gsKasa','Kasa','kasa',uniq('kasa',function(r){return r.kasaAd}))+
  '<button type="button" class="gs-btn" onclick="GG.sdYeni()">+ Kayıt ekle</button></section>';
 return '<main class="gsd" aria-label="Aylık gelir ve gider, sade görünüm"><header class="gs-bas gg-gir" style="'+gec(.05)+'"><span class="gs-lg" aria-hidden="true">O</span><div class="gs-bt"><h1>Aylık Gelir ve Gider</h1><div>Bütün kayıtlar · sırala, süz, satıra tıklayıp düzenle</div></div><b class="gs-ay">'+E(GG.ayAd(v.ay))+'</b></header>'+
  oz+'<div class="gg-gir" style="'+gec(.32)+'">'+suz+'</div><div class="gs-tk gg-gir" id="ggTablo" style="'+gec(.4)+'">'+GG.sdTablo(v,true,S)+'</div>'+
  '<footer class="gs-dip"><span>Telefondan, bordrodan ve içe aktarmadan gelen kayıtlar da burada</span><span>Değişiklik telefona eşitlemeyle gider</span></footer></main>'};
GG.sdTablo=function(v,anim,S){var s=GG.sd,u=GG.ui;S=S||GG.sdSatirlar(v);
 var th='<thead><tr>'+GG.SDKOL.map(function(k){var on=s.sk==k[0];return '<th scope="col" style="text-align:'+k[2]+'" aria-sort="'+(on?(s.yon<0?'descending':'ascending'):'none')+'"><button type="button" class="'+(on?'on':'')+'" style="text-align:'+k[2]+'" onclick="GG.sdSirala(\''+k[0]+'\')">'+k[1]+' '+(on?(s.yon<0?'↓':'↑'):'')+'</button></th>'}).join('')+'<th scope="col" style="width:44px"><span class="gg-gz">İşlem</span></th></tr></thead>';
 var satir=S.f.map(function(r,i){if(u.edit==r.id)return GG.sdDuzen(r.k);var kd=GG.kdHer(r.k);
  return '<tr class="gs-tr'+(kd?' kd':i%2?' cift':'')+(anim&&i<24?' gs-gir':'')+'"'+(anim&&i<24?' style="'+gec(.45+i*.03)+'"':'')+'><td class="soluk nw">'+r.tarih.slice(8)+'.'+r.tarih.slice(5,7)+'</td><td><span class="gs-tp '+r.tur+'">'+r.turAd+'</span></td><td class="kal">'+E(r.kalem)+(kd?' <span class="gs-oto" title="Bakiye bildirimi farkından otomatik oluştu">otomatik</span>':'')+'</td><td class="not">'+E(r.not)+'</td><td>'+r.kisiAd+'</td><td class="soluk">'+r.kasaAd+'</td><td class="soluk">'+r.kaynakAd+'</td><td class="tt '+r.tur+'">'+(r.tur=='gelir'?'+':'−')+tl(r.tutar)+' ₺</td><td class="is"><button type="button" class="gs-kalem" aria-label="'+E(r.kalem+' kaydını düzenle')+'" onclick="GG.duzenle(\''+E(r.id)+'\')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button></td></tr>'}).join('');
 if(u.yeni)satir=GG.sdDuzen(null)+satir;
 if(!satir)satir='<tr><td colspan="9" class="gs-bos">'+(v.ayR.length?'Bu süzgece uyan kayıt yok.':'Bu ay kayıt yok. “+ Kayıt ekle” ile başla.')+'</td></tr>';
 var fg=S.f.filter(function(r){return r.tur=='gelir'}).reduce(function(n,r){return n+r.tutar},0),fd=S.f.filter(function(r){return r.tur=='gider'}).reduce(function(n,r){return n+r.tutar},0),n=fg-fd;
 return '<table class="gs-tab"><caption class="gg-gz">'+E(GG.ayAd(v.ay))+' gelir ve gider kayıtları</caption>'+th+'<tbody>'+satir+'</tbody><tfoot><tr><td colspan="7">'+S.f.length+' kayıt gösteriliyor · gelir '+tl(fg)+' ₺ · gider '+tl(fd)+' ₺</td><td class="tt" style="color:'+(n<0?'#b42318':'#1f7a35')+'">'+(n<0?'−':'+')+tl(Math.abs(n))+' ₺</td><td></td></tr></tfoot></table>'};
// Yerinde düzenleme (Sade sütun sırası). Alan kimlikleri Detaylar ile aynı: GG.kaydet / GG.sil / GG.vazgec ortak.
GG.sdDuzen=function(r){var yeni=!r,kil=r&&GG.kilit(r),o=GG.edTaslak(r,GG.ui.yeniTur),tarih=r?r.tarih:GG.yeniTarih(),dis=kil?' disabled':'';
 var sel=function(id,lbl,L,deg,d){return '<select id="'+id+'" aria-label="'+lbl+'"'+(d?dis:'')+'>'+L.map(function(x){return '<option value="'+E(x[0])+'"'+(x[0]==deg?' selected':'')+'>'+E(x[1])+'</option>'}).join('')+'</select>'};
 return '<tr class="gs-ed" id="ggEd" data-id="'+E(r?r.id:'')+'"><td><input type="date" id="ggETa" aria-label="Tarih" value="'+E(tarih)+'"'+dis+'></td><td>'+sel('ggETu','Tür',[['gider','Gider'],['gelir','Gelir']],o.tur,1).replace('<select ','<select onchange="GG.kalemTazele()" ')+'</td><td>'+sel('ggEKa','Kalem',GG.kalemler(o.kalem,o.tur).map(function(x){return[x,x]}),o.kalem,1)+'</td>'+
  '<td><input type="text" id="ggENo" aria-label="Açıklama" value="'+E(o.not)+'" maxlength="200" placeholder="Açıklama"></td><td>'+sel('ggEKi','Kişi',Object.keys(GG.KISI).map(function(x){return[x,GG.KISI[x][0]]}),o.kisi,0)+'</td><td>'+sel('ggEKs','Kasa',Object.keys(GG.KASA).map(function(x){return[x,GG.KASA[x]]}),o.kasa,1)+'</td>'+
  '<td class="soluk">'+(r?GG.KAYNAK[GG.kaynak(r)][0]:'Masaüstü')+'</td><td><input type="text" id="ggETt" class="gs-tin" inputmode="decimal" aria-label="Tutar" value="'+E(o.tutar)+'" placeholder="0"'+dis+'></td><td></td></tr>'+
  '<tr class="gs-ed2"><td colspan="9"><div class="gs-edd"><span class="gs-edn">'+E(GG.edNot(r))+'</span>'+(yeni||kil?'':'<button type="button" class="gsd-b sil" onclick="GG.sil()">Sil</button>')+'<button type="button" class="gsd-b" onclick="GG.vazgec()">Vazgeç</button><button type="button" class="gs-btn" onclick="GG.kaydet()">Kaydet</button></div></td></tr>'};
GG.sdSuz=function(k,x){GG.sd[k]=x;GG.ui.edit=null;GG.ui.yeni=false;GG.govdeYenile(false)};
GG.sdAra=function(q){GG.sd.q=q;GG.tabloYenile()};
GG.sdSirala=function(k){var s=GG.sd;s.yon=s.sk==k?-s.yon:(k=='tarih'||k=='tutar'?-1:1);s.sk=k;GG.tabloYenile()};
GG.sdYeni=function(){var u=GG.ui,s=GG.sd;u.yeni=true;u.yeniTur='gider';u.edit=null;s.q='';s.tur='Tümü';s.kalem='Tümü';s.kisi='Tümü';s.kasa='Tümü';s.sk='tarih';s.yon=-1;GG.govdeYenile(false);var e=document.getElementById('ggETt');if(e)e.focus()};

// ---------- EKRAN 8 · GÜN GÜN ----------
GG.gnSatirlar=function(v){var s=GG.gn,q=String(s.q||'').trim().toLocaleLowerCase('tr');
 var f=v.ayR.map(function(k){var ki=GG.kisi(k),ka=GG.kasa(k);return{id:k.id,k:k,tarih:k.tarih,tur:k.tur,kalem:k.kalem||'Diğer',not:k.not||'',kisi:ki,kisiAd:GG.KISI[ki][0],kasaAd:GG.KASA[ka],tutar:+k.tutar||0,ts:k.ts||0}})
  .filter(function(r){return (s.tur=='Tümü'||(s.tur=='Gelir')==(r.tur=='gelir'))&&(!s.kalem||r.kalem==s.kalem)&&(!q||(r.not+' '+r.kalem+' '+r.kisiAd).toLocaleLowerCase('tr').indexOf(q)>=0)});
 var cmp={tarih:function(x,y){return y.tarih.localeCompare(x.tarih)||y.ts-x.ts},tarihE:function(x,y){return x.tarih.localeCompare(y.tarih)||x.ts-y.ts},tutar:function(x,y){return y.tutar-x.tutar},kalem:function(x,y){return x.kalem.localeCompare(y.kalem,'tr')},kisi:function(x,y){return x.kisiAd.localeCompare(y.kisiAd,'tr')}}[s.sira]||function(){return 0};
 f.sort(cmp);var tarihli=s.sira=='tarih'||s.sira=='tarihE',G=[];
 f.forEach(function(r){var k=tarihli?r.tarih:(s.sira=='tutar'?'Tutara göre':s.sira=='kisi'?r.kisiAd:r[s.sira]),g=G.filter(function(x){return x.k==k})[0];if(!g){g={k:k,l:[]};G.push(g)}g.l.push(r)});
 return{f:f,G:G,tarihli:tarihli}};
GG.gunluk=function(v){var s=GG.gn,S=GG.gnSatirlar(v),net=v.gl-v.gd,acc='var(--acc)';
 var oz=[['Gelir',GG.say(v.gl,'tl',.15)+' ₺','linear-gradient(160deg,#86efac,#16a34a)',''],['Gider',GG.say(v.gd,'tl',.2)+' ₺','linear-gradient(160deg,#ffc24a,#ff7a2f)',''],['Net','<span style="color:'+(net<0?'var(--g-kotu)':'var(--g-iyi)')+'">'+(net<0?'−':'+')+GG.say(Math.abs(net),'tl',.25)+' ₺</span>','linear-gradient(160deg,#c4b0ff,#7c3aed)',''],['Kayıt dışı harcama',GG.say(v.kd,'tl',.3)+' ₺','linear-gradient(160deg,#fde68a,#d97706)','kd']];
 var ust='<div class="gn-bas gg-gir" style="'+gec(.05)+'"><div><div class="gn-yol">Ailem › Bütçe</div><h1>Gelir ve gider</h1></div><button type="button" class="gn-ekle" onclick="GG.gnYeni()">+ Kayıt ekle <span>Ctrl N</span></button></div>';
 var ozet='<section class="gn-ozet" aria-label="Ay özeti">'+oz.map(function(x,i){return '<div class="gn-oz gg-k'+(x[3]?' '+x[3]:'')+'" style="'+gec(.12+i*.06)+'"><span class="gn-oy" style="background:'+x[2]+'" aria-hidden="true"></span><div><div class="gn-oe">'+x[0]+'</div><b>'+x[1]+'</b></div></div>'}).join('')+'</section>';
 var kl=v.kl,serit='<section class="gn-serit gg-k" aria-label="Kaleme göre gider" style="'+gec(.36)+'"><div class="gg-r"><span class="gn-sb">KALEME GÖRE GİDER · DOKUN, SÜZ</span>'+(s.kalem?'<button type="button" class="gn-lnk" onclick="GG.gnKalem(\'\')">Süzgeci kaldır</button>':'')+'</div>'+
  (kl.length?'<div class="gn-sr" aria-hidden="true">'+kl.map(function(k,i){return '<span style="flex:'+v.kat[k]+' 1 0;background:'+GG.grad(k)+';opacity:'+(!s.kalem||s.kalem==k?1:.25)+';'+gec(.45+i*.05)+'"></span>'}).join('')+'</div><div class="gn-cips">'+kl.map(function(k){var on=s.kalem==k;return '<button type="button" class="gn-cip'+(on?' on':'')+'" data-k="'+E(k)+'" aria-pressed="'+on+'" onclick="GG.gnKalem(\''+E(k).replace(/'/g,"\\'")+'\')"><span style="background:'+GG.grad(k)+'"></span>'+E(k)+' · <span class="gn-cs">'+tl(v.kat[k])+'</span> ₺</button>'}).join('')+'</div>':'<div class="gg-alt">Bu ay gider yok.</div>')+'</section>';
 var arac='<div class="gn-arac"><label class="gn-ara"><span class="gg-gz">Ara</span><input type="search" id="gnAra" value="'+E(s.q)+'" placeholder="Ara: açıklama, kalem, kişi" oninput="GG.gnAra(this.value)"></label><div class="gn-tur" role="group" aria-label="Tür">'+['Tümü','Gelir','Gider'].map(function(x){return '<button type="button" class="'+(s.tur==x?'on':'')+'" aria-pressed="'+(s.tur==x)+'" onclick="GG.gnSuz(\'tur\',\''+x+'\')">'+x+'</button>'}).join('')+'</div>'+
  '<label class="gn-sira">Sırala<select id="gnSira" onchange="GG.gnSuz(\'sira\',this.value)">'+[['tarih','Tarih · yeni → eski'],['tarihE','Tarih · eski → yeni'],['tutar','Tutar · büyük → küçük'],['kalem','Kalem · A → Z'],['kisi','Kişi · A → Z']].map(function(o){return '<option value="'+o[0]+'"'+(s.sira==o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label></div>';
 return '<div class="gn" id="ggGun">'+ust+ozet+serit+'<div class="gn-ana"><section class="gn-sol gg-gir" aria-label="Kayıtlar" style="'+gec(.44)+'">'+arac+'<div id="gnListe">'+GG.gnListe(v,S,true)+'</div></section><aside class="gn-panel gg-k" id="gnPanel" aria-label="Kayıt düzenle" style="'+gec(.5)+'">'+GG.gnPanel()+'</aside></div></div>'};
GG.gnListe=function(v,S,anim){var s=GG.gn;S=S||GG.gnSatirlar(v);if(!S.f.length)return '<div class="gn-bos">'+(v.ayR.length?'Bu süzgeçle kayıt yok.':'Bu ay kayıt yok. “+ Kayıt ekle” ile başla.')+'</div>';var n=0;
 return S.G.map(function(g){var net=g.l.reduce(function(a,r){return a+GG.isaret(r.tur)*r.tutar},0),d=new Date(g.k+'T12:00:00');
  var bas=S.tarihli?d.getDate()+' '+AY[d.getMonth()]+' · '+GUN[d.getDay()]:E(g.k),sag=S.tarihli?'<span style="color:'+(net<0?'var(--yazi2)':'var(--g-iyi)')+'">'+(net<0?'−':'+')+tl(Math.abs(net))+' ₺</span>':'<span>'+g.l.length+' kayıt</span>';
  return '<div class="gn-grp'+(anim&&n<30?' gg-gir':'')+'"'+(anim&&n<30?' style="'+gec(.5+(n++)*.04)+'"':'')+'><div class="gn-gb"><span>'+bas+'</span>'+sag+'</div><div class="gn-gk">'+g.l.map(function(r){var on=s.sec==r.id,kd=GG.kdHer(r.k);
   return '<button type="button" class="gn-s'+(on?' on':'')+(kd?' kd':'')+'"'+(window.ORV&&ORV.yd&&ORV.yd()&&r.tur=='gider'&&!kd&&!GG.kilit(r.k)?' draggable="true"':'')+' aria-pressed="'+on+'" aria-label="'+E(r.kalem+', '+tl(r.tutar)+' lira, düzenle')+'" data-id="'+E(r.id)+'" onclick="GG.gnSec(this.getAttribute(\'data-id\'))"><span class="gn-sy" style="background:'+GG.grad(r.kalem)+'" aria-hidden="true"></span><span class="gn-sm"><b>'+E(r.kalem)+(kd?' <i class="gn-oto">otomatik</i>':'')+'</b><span>'+(S.tarihli?'':r.tarih.slice(8)+'.'+r.tarih.slice(5,7)+' · ')+E(r.not||'—')+' · '+r.kisiAd+' · '+r.kasaAd+'</span></span><span class="gn-st '+r.tur+'">'+(r.tur=='gelir'?'+':'−')+tl(r.tutar)+' ₺</span></button>'}).join('')+'</div></div>'}).join('')};
GG.GN_KALEM=['Maaş','Ek gelir','Kira','Market','Fatura','Ev','Çocuk','Sağlık','Ulaşım','Dışarıda yemek','Kayıt dışı harcama','Diğer'];
GG.gnPanel=function(){var s=GG.gn,t=s.t;
 if(!t)return '<div class="gn-pb"><h2>Düzenle</h2><p>Soldan bir kayıt seç; tutarı, kalemi, kişiyi ve kasayı burada değiştir. Kaydedince Aile Bütçesi bakiyesi ve telefon da güncellenir.</p></div>';
 var r=s.sec&&s.sec!='yeni'?GG.bul(s.sec):null,kil=r&&GG.kilit(r),dis=kil?' disabled':'',kalemL=GG.GN_KALEM.filter(function(k){return k!='Kira'||t.tur=='gelir'||!!GG.kiraEk(r)});if(kalemL.indexOf(t.kalem)<0)kalemL.unshift(t.kalem);
 var seg=function(ad,deger,on,ek){return '<button type="button" class="'+(on?'on':'')+(ek||'')+'" aria-pressed="'+on+'"'+dis+' onclick="'+deger+'">'+ad+'</button>'};
 return '<div class="gn-pf"><div class="gg-r"><h2>'+(r?'Kaydı düzenle':'Yeni kayıt')+'</h2><span class="gn-ky">'+(r?GG.KAYNAK[GG.kaynak(r)][0]:'Masaüstü')+'</span></div>'+
  '<div class="gn-seg iki" role="group" aria-label="Tür">'+seg('Gider',"GG.gnT('tur','gider',1)",t.tur=='gider')+seg('Gelir',"GG.gnT('tur','gelir',1)",t.tur=='gelir',' gelir')+'</div>'+
  '<label class="gn-l">Tutar (₺)<input type="text" id="gnTutar" class="gn-tutar" inputmode="decimal" value="'+E(t.tutar)+'" placeholder="0" oninput="GG.gnT(\'tutar\',this.value)"'+dis+'></label>'+
  '<div class="gn-iki"><label class="gn-l">Tarih<input type="date" id="gnTarih" value="'+E(t.tarih)+'" oninput="GG.gnT(\'tarih\',this.value)"'+dis+'></label><label class="gn-l">Kasa<select id="gnKasa" onchange="GG.gnT(\'kasa\',this.value)"'+dis+'>'+Object.keys(GG.KASA).map(function(k){return '<option value="'+k+'"'+(t.kasa==k?' selected':'')+'>'+GG.KASA[k]+'</option>'}).join('')+'</select></label></div>'+
  '<div class="gn-l">Kalem<div class="gn-kc" role="group" aria-label="Kalem">'+kalemL.map(function(k){var on=t.kalem==k;return '<button type="button" class="gn-cip'+(on?' on':'')+'" aria-pressed="'+on+'"'+dis+' data-k="'+E(k)+'" onclick="GG.gnT(\'kalem\',this.getAttribute(\'data-k\'),1)">'+E(k)+'</button>'}).join('')+'</div></div>'+
  '<div class="gn-l">Kişi<div class="gn-seg uc" role="group" aria-label="Kişi">'+Object.keys(GG.KISI).map(function(k){var on=t.kisi==k;return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="GG.gnT(\'kisi\',\''+k+'\',1)">'+GG.KISI[k][0]+'</button>'}).join('')+'</div></div>'+
  '<label class="gn-l">Açıklama<input type="text" id="gnNot" value="'+E(t.not)+'" maxlength="200" placeholder="Açıklama" oninput="GG.gnT(\'not\',this.value)"></label>'+
  '<div class="gn-dz">'+(r&&!kil?'<button type="button" class="gn-b sil" onclick="GG.gnSil()">Sil</button>':'')+'<button type="button" class="gn-b" onclick="GG.gnVazgec()">Vazgeç</button><button type="button" class="gn-b kaydet" onclick="GG.gnKaydet()">Kaydet</button></div>'+
  '<p class="gn-not">'+E(GG.edNot(r))+(r&&GG.kdHer(r)?'':' Kayıt dışı harcama, bakiye bildirimindeki farktan otomatik oluşur; düzeltirsen ay sonu raporu da değişir.')+'</p></div>'};
GG.gnYenile=function(){var v=GG.veri(GG.ay()),L=document.getElementById('gnListe'),P=document.getElementById('gnPanel');if(!L||!P)return GG.govdeYenile(false);L.innerHTML=GG.gnListe(v,null,false);P.innerHTML=GG.gnPanel()};
GG.gnPanelYenile=function(){var P=document.getElementById('gnPanel');if(P)P.innerHTML=GG.gnPanel()};
GG.gnSec=function(id){var r=GG.bul(id);if(!r)return;var o=GG.edTaslak(r);o.tarih=r.tarih;GG.gn.sec=r.id;GG.gn.t=o;GG.gnYenile();var e=document.getElementById('gnTutar');if(e&&!e.disabled)e.focus()};
GG.gnYeni=function(){var s=GG.gn;s.sec='yeni';s.t=GG.edTaslak(null,'gider');s.t.tarih=GG.yeniTarih();s.kalem='';s.tur='Tümü';s.q='';s.sira='tarih';GG.govdeYenile(false);var e=document.getElementById('gnTutar');if(e)e.focus()};
// Taslak alanı değişir; çip/segment seçiminde (ciz) yalnız panel yeniden çizilir
GG.gnT=function(k,x,ciz){if(!GG.gn.t)return;GG.gn.t[k]=x;if(k=='tur'&&x=='gider'&&GG.gn.t.kalem=='Kira'&&!GG.kiraEk(GG.bul(GG.gn.sec)))GG.gn.t.kalem='Diğer';if(ciz)GG.gnPanelYenile()};
GG.gnKalem=function(k){var s=GG.gn;s.kalem=s.kalem==k?'':k;GG.govdeYenile(false)};
GG.gnSuz=function(k,x){GG.gn[k]=x;GG.govdeYenile(false)};
GG.gnAra=function(q){GG.gn.q=q;var L=document.getElementById('gnListe');if(L)L.innerHTML=GG.gnListe(GG.veri(GG.ay()),null,false)};
GG.gnVazgec=function(){GG.gn.sec=null;GG.gn.t=null;GG.gnYenile()};
GG.gnKaydet=function(){var s=GG.gn,t=s.t;if(!t)return;var o={tur:t.tur,kalem:t.kalem,tarih:t.tarih,not:String(t.not||'').trim(),kisi:t.kisi,kasa:t.kasa,tutar:t.tutar},r;
 if(s.sec=='yeni'){r=GG.ekle(o);if(!r)return;toast((r.tur=='gelir'?'Gelir':'Gider')+' eklendi: '+tl(r.tutar)+' ₺'+(r.bakDus?' · '+OA.KASA_AD[r.bakDus]+' bakiyesine işlendi':''))}
 else{r=GG.guncelle(s.sec,o);if(!r)return;toast('Kayıt güncellendi')}
 // Kayıt seçili kalır (tasarımdaki gibi); taslak kaydedilen değerle yenilenir
 s.sec=r.id;s.t=GG.edTaslak(r);s.t.tarih=r.tarih;
 var ay=String(r.tarih).slice(0,7);if(ay!=GG.ay()){GG.ui.ay=ay==GG.buAy()?null:ay;GG.yenileHepsi()}else GG.govdeYenile(false)};
GG.gnSil=function(){var s=GG.gn,r=s.sec&&GG.bul(s.sec);if(!r)return;
 confirmBox('“'+E(r.kalem)+' · '+tl(r.tutar)+' ₺” silinsin mi?'+(GG.islenen(r)?' Bakiyeye işlenmiş etkisi geri alınır.':''),function(){if(GG.silKayit(r.id))toast('Kayıt silindi');s.sec=null;s.t=null;GG.govdeYenile(false)},'Sil')};
// Ctrl N: Gün gün görünümü açıkken yeni kayıt paneli (genel Ctrl N'den önce yakalanır)
window.addEventListener('keydown',function(e){if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||String(e.key).toLowerCase()!='n')return;var g=document.getElementById('ggGun');if(!g||!g.offsetParent)return;e.preventDefault();e.stopImmediatePropagation();GG.gnYeni()},true);
// Ay değişince görünüm seçimleri sıfırlanır
var ayD=GG.ayDegis;GG.ayDegis=function(d){GG.gn.sec=null;GG.gn.t=null;GG.gn.kalem='';GG.sd.kalem='Tümü';return ayD(d)};
})();
