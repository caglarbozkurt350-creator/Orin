// Orvane 0.9.121 · Finans › Araçlarım ve Evim. Yeni ikinci gider sistemi YOK: giderler mevcut "Beklenen Gider" kaydına (S.orvA.odeme) eklenen alanlarla tutulur.
// Veri (asıl kayıt durum.json; kullanıcının kendi telefonuna orvane_tam ile gider, eşin özetine gitmez — orv-aile.js özeti grup'lu kayıtları dışlar):
//  S.orvA.varlik = { arac:[{id,ad,ayrinti}], ev:[{id,ad,ayrinti}], pol:{ <sigorta id>:{g:'arac'|'ev', id:<varlık id>} } }
//  Beklenen gider kaydı + (yalnız yeni kayıtlarda, hepsi isteğe bağlı): grup:'arac'|'ev', varlikId, tur, tekrar:''|'aylik'|'3ay'|'6ay'|'yillik', tekrarId, odenTarih
//  Ödendi → mevcut OA.odendi (gideri Bütçe'ye yazar); tekrarlıysa sonraki vade program tarafından yeni beklenen gider olarak açılır. Cep harçlığındaki "beklenen" toplamına (OA.odemeler) kendiliğinden girer.
//  Poliçeler S.sigortalar'da tek yerde kalır; burada yalnız bağ (pol) tutulur. Sigorta primi beklenen gidere DÜŞMEZ: poliçe bitişi hatırlatma olarak görünür.
//  FuzulEv taksitleri S.orvA.fuzulev'de kalır; Evim'de ve Yaklaşan'da salt okunur satır. Hiçbir mevcut kayıt değiştirilmez/silinmez.
var VR=window.VR||{};
(function(){
var AYK=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
var E=function(s){return typeof esc=='function'?esc(s):String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var J=function(s){return typeof jq=='function'?jq(s):String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")};
var ID=function(){return typeof uid=='function'?uid():'v'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)};
VR.AD={arac:{tek:'Araç',cogul:'Araçlarım',ekle:'Araç ekle',ikon:'canta',grad:'linear-gradient(160deg,#a5f3fc,#06b6d4)',kalem:'Ulaşım',bos:'Henüz araç yok'},
       ev:{tek:'Ev',cogul:'Evim',ekle:'Ev ekle',ikon:'ev',grad:'linear-gradient(160deg,#c4b0ff,#7c3aed)',kalem:'Ev',bos:'Henüz ev yok'}};
VR.TUR={arac:['MTV','Muayene','Kasko / Trafik sigortası','Bakım','Tamir','Lastik','Ceza','Otopark / HGS','Diğer'],ev:['Emlak vergisi','Aidat','Kira / Kredi','DASK / Konut sigortası','Tamir','Ceza','Diğer']};
VR.TEKRAR=[['','Yok'],['aylik','Aylık'],['3ay','3 aylık'],['6ay','6 aylık'],['yillik','Yıllık']];
VR.ui={arac:{sec:null,gr:'yak'},ev:{sec:null,gr:'yak'}};
VR.st=function(){var a=OA.st();if(!a.varlik||typeof a.varlik!='object')a.varlik={};var v=a.varlik;if(!Array.isArray(v.arac))v.arac=[];if(!Array.isArray(v.ev))v.ev=[];if(!v.pol||typeof v.pol!='object')v.pol={};return v};
VR.odemeler=function(){var a=OA.st();if(!Array.isArray(a.odeme))a.odeme=[];return a.odeme};
VR.varlik=function(g,id){return VR.st()[g].filter(function(x){return x.id==id})[0]||null};
VR.adi=function(g,id){var v=VR.varlik(g,id);return v?v.ad:''};
// ---- tarih
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function tar(s){var m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s||''));return m?new Date(+m[1],+m[2]-1,+m[3]):null}
VR.ekleGun=function(s,n){var d=tar(s);if(!d)return s;d.setDate(d.getDate()+n);return iso(d)};
VR.ekleAy=function(s,n){var d=tar(s);if(!d)return s;var g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);var son=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(g,son));return iso(d)};
VR.sonraki=function(s,t){return t=='aylik'?VR.ekleAy(s,1):t=='3ay'?VR.ekleAy(s,3):t=='6ay'?VR.ekleAy(s,6):t=='yillik'?VR.ekleAy(s,12):''};
VR.gunFark=function(s){var d=tar(s),b=tar(OA.bugunKey());return d&&b?Math.round((d-b)/864e5):null};
VR.tarYaz=function(s){var d=tar(s);return d?d.getDate()+' '+AYK[d.getMonth()]+' '+d.getFullYear():'—'};
function rozet(f){return f==null?['—','n']:f<0?[(-f)+' gün gecikti','r']:f==0?['Bugün','r']:f<=30?[f+' gün','n']:[VR.tarYaz,'n']}
// ---- yaklaşan / geciken (araç, ev, poliçe bitişi, FuzulEv taksidi)
VR.yaklasan=function(gun,g,vid){gun=gun==null?30:gun;var L=[],lim=VR.ekleGun(OA.bugunKey(),gun);
 VR.odemeler().forEach(function(o){if(o.odendi||(g&&o.grup!=g)||(vid&&o.varlikId!=vid))return;var tr=/^\d{4}-\d{2}-\d{2}$/.test(String(o.tarih||''))?o.tarih:'';if(tr&&tr>lim)return;/* 0.9.126: grupsuz (Beklenen Gider) ödemeler de; tarihsiz kayıt uydurulmaz, sonda 'tarih girilmemiş' */L.push({tip:'odeme',grup:o.grup||'',id:o.id,ad:o.ad,tutar:o.tutar==null||o.tutar===''||!(+o.tutar>0)?null:+o.tutar,tarih:tr,fark:tr?VR.gunFark(tr):null,varlik:o.grup?VR.adi(o.grup,o.varlikId):'',tekrar:o.tekrar||''})});
 if(!vid&&(!g||g=='ev')&&window.FE&&FE.st){try{FE.st().taksit.forEach(function(q){if(q.odendi||!q.vade)return;var t=String(q.vade).slice(0,10);if(t.length==7)t+='-01';if(t<=lim&&!L.some(function(y){return y.tip=='odeme'&&/fuzul/i.test(y.ad||'')&&y.tarih==t&&(y.tutar==null||q.tutar==null||y.tutar==+q.tutar)}))L.push({tip:'fuzulev',grup:'ev',ad:'FuzulEv taksidi'+(q.no?' · '+q.no:''),tutar:q.tutar==null?null:+q.tutar,tarih:t,fark:VR.gunFark(t),varlik:'FuzulEv'})})}catch(e){}}
 if(window.SIG&&SIG.liste){try{var pol=VR.st().pol;SIG.liste().forEach(function(p){if(p.arsiv||!p.bit)return;var b=pol[p.id],pg=b?b.g:'sigorta';if(g&&pg!=g)return;if(vid&&!(b&&b.id==vid))return;var k=SIG.kalan(p.bit);if(k==null||k>gun)return;var d=SIG.tar(p.bit);L.push({tip:'sigorta',grup:pg,id:p.id,ad:(p.urun||p.tur||'Poliçe')+' bitişi',tutar:null,tarih:d?iso(d):'',fark:k,varlik:b?VR.adi(b.g,b.id):'Sigortalar'})})}catch(e){}}
 return L.sort(function(x,y){return String(x.tarih||'9999').localeCompare(String(y.tarih||'9999'))})};
VR.say=function(g){var L=VR.yaklasan(30,g);return{gec:L.filter(function(x){return x.fark!=null&&x.fark<0}).length,yak:L.filter(function(x){return x.fark==null||x.fark>=0}).length}};
// ---- varlık ekle / ad düzenle
VR.varlikDlg=function(g,id){var v=id?VR.varlik(g,id):null,A=VR.AD[g];OA.dlg('<h3>'+(v?A.tek+' bilgisi':A.ekle)+'</h3><label class="oa-zl">Ad<input class="oa-in" id="vrAd" maxlength="60" value="'+E(v?v.ad:'')+'" placeholder="'+(g=='arac'?'ör. Aile aracı':'ör. Oturduğumuz ev')+'"></label><label class="oa-zl">'+(g=='arac'?'Plaka (isteğe bağlı)':'Adres / not (isteğe bağlı)')+'<input class="oa-in" id="vrAy" maxlength="80" value="'+E(v?v.ayrinti||'':'')+'"></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="VR.varlikKaydet(\''+g+'\',\''+(v?J(v.id):'')+'\')">Kaydet</button></div>')};
VR.varlikKaydet=function(g,id){var ad=document.getElementById('vrAd').value.trim().slice(0,60),ay=document.getElementById('vrAy').value.trim().slice(0,80);if(!ad){toast('Bir ad yaz');return}
 var L=VR.st()[g],v=id?VR.varlik(g,id):null;if(v){v.ad=ad;v.ayrinti=ay}else{v={id:ID(),ad:ad,ayrinti:ay};L.push(v);VR.ui[g].sec=v.id}
 OA.kaydet();OA.dlgKapat();ORV.yenile()};
VR.sec=function(g,id){VR.ui[g].sec=id;ORV.yenile()};
VR.grup=function(g,k){VR.ui[g].gr=k;ORV.yenile()};
// ---- gider ekle
VR.giderDlg=function(g,vid){var v=VR.varlik(g,vid);if(!v)return;
 OA.dlg('<h3>'+E(v.ad)+' · gider ekle</h3><label class="oa-zl">Tür<select class="oa-in" id="vrTur">'+VR.TUR[g].map(function(t){return '<option>'+E(t)+'</option>'}).join('')+'</select></label><label class="oa-zl">Tutar (₺)<input class="oa-in" id="vrTut" inputmode="decimal"></label><label class="oa-zl">Vade / tarih<input class="oa-in" id="vrTar" type="date" value="'+OA.bugunKey()+'"></label><label class="oa-zl">Tekrar<select class="oa-in" id="vrTek">'+VR.TEKRAR.map(function(t){return '<option value="'+t[0]+'">'+t[1]+'</option>'}).join('')+'</select></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn ghost" onclick="VR.giderKaydet(\''+g+'\',\''+J(vid)+'\',1)">Ödendi olarak yaz</button><button type="button" class="oa-btn" onclick="VR.giderKaydet(\''+g+'\',\''+J(vid)+'\',0)">Beklenen gider ekle</button></div><p class="oa-sub" style="margin:8px 0 0">Beklenen: vadesi gelince Anasayfa\'da görünür, ödenince Bütçe\'ye gider yazılır. Ödendi: ceza, tamir gibi bugün ödenmiş giderler doğrudan Bütçe\'ye yazılır.</p>')};
VR.giderKaydet=function(g,vid,odendi){var v=VR.varlik(g,vid);if(!v)return;var tur=document.getElementById('vrTur').value,tut=(typeof GG!='undefined'&&GG.tutarOku)?GG.tutarOku(document.getElementById('vrTut').value):Math.round((+String(document.getElementById('vrTut').value).replace(',','.')||0)*100)/100,tr=document.getElementById('vrTar').value,tek=document.getElementById('vrTek').value;
 if(!(tut>0)){toast('Tutarı yaz');return}if(!/^\d{4}-\d{2}-\d{2}$/.test(tr))tr=OA.bugunKey();
 var ad=tur+' · '+v.ad,o={id:ID(),ad:ad.slice(0,60),tutar:tut,tarih:tr,odendi:false,grup:g,varlikId:vid,tur:tur,tekrar:odendi?'':tek};
 if(odendi){var r=typeof GG!='undefined'&&GG.ekle?GG.ekle({tur:'gider',kalem:VR.AD[g].kalem,tarih:tr,not:ad,kisi:'ortak',kasa:'aile',tutar:tut}):null;if(!r)return;r.odemeId=o.id;r.varlikId=vid;r.grup=g;o.odendi=true;o.odenTarih=tr;
  VR.odemeler().push(o);OA.kaydet();OA.dlgKapat();toast('Gider yazıldı: '+ad);ORV.yenile();return}
 o.tekrarId=o.id;VR.odemeler().push(o);OA.kaydet();OA.dlgKapat();toast('Beklenen gider eklendi: '+ad);ORV.yenile()};
// ---- ödendi: mevcut OA.odendi çalışır; grup'lu kayıtta bağ + tekrar ekle
if(typeof OA.odendi=='function'&&!OA.odendi.__vr){var _od=OA.odendi;OA.odendi=function(id){var o=VR.odemeler().filter(function(x){return x.id==id})[0];if(!o||o.odendi||!o.grup)return _od.apply(this,arguments);
 var bugun=OA.bugunKey(),r=_od.apply(this,arguments);
 try{if(!o.odendi)return r;o.odenTarih=bugun;var K=typeof fnS=='function'?fnS().kayit:[],kr=null;for(var i=K.length-1;i>=0;i--){if(K[i].kalem==o.ad&&K[i].not=='Beklenen ödeme'&&!K[i].odemeId){kr=K[i];break}}if(kr){kr.odemeId=o.id;kr.varlikId=o.varlikId;kr.grup=o.grup}
  if(o.tekrar){var tid=o.tekrarId||o.id;o.tekrarId=tid;if(!VR.odemeler().some(function(x){return !x.odendi&&x.tekrarId==tid})){var yeni=VR.sonraki(o.tarih,o.tekrar);if(yeni)VR.odemeler().push({id:ID(),ad:o.ad,tutar:o.tutar,tarih:yeni,odendi:false,grup:o.grup,varlikId:o.varlikId,tur:o.tur,tekrar:o.tekrar,tekrarId:tid})}}
  OA.kaydet();ORV.yenile()}catch(e){if(window.console)console.warn('[araç-ev] ödendi',e)}return r};OA.odendi.__vr=1}
// ---- poliçe bağı (poliçe verisi SIG'de kalır)
VR.polBagla=function(g,vid){if(!window.SIG)return;var pol=VR.st().pol,L=SIG.liste().filter(function(p){return !p.arsiv&&!(pol[p.id]&&pol[p.id].id==vid)});
 OA.dlg('<h3>Poliçeyi bağla</h3>'+(L.length?'<label class="oa-zl">Poliçe<select class="oa-in" id="vrPol">'+L.map(function(p){return '<option value="'+E(p.id)+'">'+E((p.urun||p.tur||'Poliçe')+(p.sirket?' · '+p.sirket:''))+'</option>'}).join('')+'</select></label><div class="acts"><button type="button" class="oa-btn ghost" onclick="OA.dlgKapat()">Vazgeç</button><button type="button" class="oa-btn" onclick="VR.polKaydet(\''+g+'\',\''+J(vid)+'\')">Bağla</button></div>':'<p class="oa-sub">Bağlanacak poliçe yok. Önce Finans › Sigortalar\'a poliçe ekle.</p><div class="acts"><button type="button" class="oa-btn" onclick="OA.dlgKapat()">Tamam</button></div>'))};
VR.polKaydet=function(g,vid){var e=document.getElementById('vrPol');if(!e)return;VR.st().pol[e.value]={g:g,id:vid};OA.kaydet();OA.dlgKapat();ORV.yenile()};
VR.polCoz=function(sid){delete VR.st().pol[sid];OA.kaydet();ORV.yenile()};
// ---- sayfa
function pil(t,k){return OA.kp(t,k)}
function satir(x,tik){var r=rozet(x.fark),t=typeof r[0]=='function'?r[0](x.tarih):r[0],grp=x.grup=='arac'?'Araç':x.grup=='ev'?'Ev':x.tip=='odeme'?'Ödeme':'Sigorta';
 return '<div class="oa-row" style="align-items:center;gap:10px"><span style="min-width:84px">'+pil(t,r[1])+'</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+E(x.ad)+'</b><span class="oa-sub">'+E(grp+(x.varlik?' · '+x.varlik:'')+(x.tarih?' · '+VR.tarYaz(x.tarih):x.tip=='odeme'?' · tarih girilmemiş':'')+(x.tekrar?' · '+(VR.TEKRAR.filter(function(q){return q[0]==x.tekrar})[0]||['','']) [1]:''))+'</span></span>'+
  (x.tutar!=null?'<b style="font-size:14px">'+OA.tl(x.tutar)+'</b>':x.tip!='sigorta'?'<span class="oa-sub">tutar girilmemiş</span>':'')+
  (tik&&x.tip=='odeme'?'<button type="button" class="oa-ib" aria-label="Ödendi olarak işaretle" style="width:28px;height:28px" onclick="OA.odendi(\''+J(x.id)+'\')">'+ORV.svg('tik',14,2.6)+'</button>':x.tip=='sigorta'?'<button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'sigortalar\')">Sigortalar</button>':x.tip=='fuzulev'?'<button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'fuzulev\')">FuzulEv</button>':'')+'</div>'}
VR.sayfa=function(g){var A=VR.AD[g],V=VR.st()[g],u=VR.ui[g],h='<div class="oa-pg" id="vr_'+g+'">';
 h+=OA.baslik(A.cogul,g=='arac'?'Araç başına tüm giderler · beklenen giderlerle bağlantılı':'Ev başına tüm giderler · beklenen giderlerle bağlantılı','<button type="button" class="oa-btn" onclick="VR.varlikDlg(\''+g+'\')">+ '+A.ekle+'</button>');
 if(!V.length)return h+OA.kart(OA.hd(OA.ico(A.grad,A.ikon),A.cogul),OA.bos(A.ikon,A.bos,A.ekle+' ile başla. Vergi, sigorta, bakım, ceza gibi giderler vadesiyle buradan takip edilir.',160),0)+'</div>';
 var s=VR.varlik(g,u.sec)||V[0];u.sec=s.id;
 h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px;align-items:center">'+V.map(function(v){return '<button type="button" class="oa-btn'+(v.id==s.id?'':' ghost')+' sm" aria-pressed="'+(v.id==s.id)+'" onclick="VR.sec(\''+g+'\',\''+J(v.id)+'\')">'+E(v.ad)+'</button>'}).join('')+'<button type="button" class="oa-btn ghost sm" onclick="VR.varlikDlg(\''+g+'\',\''+J(s.id)+'\')">Adı düzenle</button>'+(s.ayrinti?'<span class="oa-sub">'+E(s.ayrinti)+'</span>':'')+'</div>';
 var sy=VR.say(g);
 h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px;align-items:center">'+[['yak','Yaklaşan'],['gec','Geçmiş'],['pol','Poliçeler']].map(function(k){return '<button type="button" class="oa-btn'+(u.gr==k[0]?'':' ghost')+' sm" aria-pressed="'+(u.gr==k[0])+'" onclick="VR.grup(\''+g+'\',\''+k[0]+'\')">'+k[1]+'</button>'}).join('')+'<button type="button" class="oa-btn sm" style="margin-left:auto" onclick="VR.giderDlg(\''+g+'\',\''+J(s.id)+'\')">+ Gider ekle</button></div>';
 if(u.gr=='yak'){var bek=VR.odemeler().filter(function(o){return !o.odendi&&o.grup==g&&o.varlikId==s.id}).sort(function(x,y){return String(x.tarih).localeCompare(String(y.tarih))}).map(function(o){return{tip:'odeme',grup:g,id:o.id,ad:o.ad,tutar:+o.tutar||0,tarih:o.tarih,fark:VR.gunFark(o.tarih),varlik:s.ad,tekrar:o.tekrar||''}});
  var ek=VR.yaklasan(30,g,s.id).filter(function(x){return x.tip!='odeme'});
  h+=OA.kart(OA.hd(OA.ico(A.grad,'takvim'),'Yaklaşan ve geciken',sy.gec?OA.kp(sy.gec+' geciken','r'):''),bek.length||ek.length?bek.concat(ek).map(function(x){return satir(x,true)}).join(''):OA.bos('takvim','Beklenen gider yok','+ Gider ekle ile vadeli ya da tekrarlayan gider ekle; ödenince kapanır.',120),.06);
  if(g=='ev'&&window.FE&&FE.st){var T=[];try{T=FE.st().taksit.filter(function(q){return !q.odendi&&q.vade}).slice(0,6)}catch(e){}if(T.length)h+=OA.kart(OA.hd(OA.ico(A.grad,'liste'),'FuzulEv taksitleri','<button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'fuzulev\')">FuzulEv\'i aç</button>'),T.map(function(q){return satir({tip:'fuzulev',grup:'ev',ad:'Taksit'+(q.no?' · '+q.no:''),tutar:q.tutar==null?null:+q.tutar,tarih:String(q.vade).slice(0,10),fark:VR.gunFark(String(q.vade).slice(0,10)),varlik:'FuzulEv'},false)}).join('')+'<span class="oa-sub">Veri FuzulEv\'de durur; ödeme orada işaretlenir.</span>',.12)}}
 if(u.gr=='gec'){var gec=VR.odemeler().filter(function(o){return o.odendi&&o.grup==g&&o.varlikId==s.id}).sort(function(x,y){return String(y.odenTarih||y.tarih).localeCompare(String(x.odenTarih||x.tarih))}),yil=OA.bugunKey().slice(0,4),top=gec.filter(function(o){return String(o.odenTarih||o.tarih).slice(0,4)==yil}).reduce(function(n,o){return n+(+o.tutar||0)},0);
  h+=OA.kart(OA.hd(OA.ico(A.grad,'gecmis'),'Ödenmiş giderler','<span class="oa-sub">Bu yıl toplam '+OA.tl(top)+'</span>'),gec.length?gec.map(function(o){return '<div class="oa-row"><span style="min-width:84px">'+pil('Ödendi','g')+'</span><span style="flex:1;min-width:0"><b style="font-size:13.5px;font-weight:600">'+E(o.ad)+'</b><br><span class="oa-sub">'+VR.tarYaz(o.odenTarih||o.tarih)+'</span></span><b>'+OA.tl(o.tutar)+'</b></div>'}).join(''):OA.bos('gecmis','Ödenmiş gider yok','Ödendi işaretlenen ve doğrudan yazılan giderler burada toplanır.',120),.06)}
 if(u.gr=='pol'){var pol=VR.st().pol,PL=window.SIG?SIG.liste().filter(function(p){return pol[p.id]&&pol[p.id].id==s.id}):[];
  h+=OA.kart(OA.hd(OA.ico(A.grad,'kilit'),'Bağlı poliçeler','<button type="button" class="oa-btn ghost sm" onclick="VR.polBagla(\''+g+'\',\''+J(s.id)+'\')">Poliçeyi bağla</button>'),(PL.length?PL.map(function(p){var d=SIG.durum(p);return '<div class="oa-row"><span style="min-width:84px">'+pil(d=='gecti'?'Süresi doldu':d=='amber'?'Yakında':d=='tamam'?'Geçerli':'Tarih yok',d=='gecti'?'r':d=='tamam'?'g':'n')+'</span><span style="flex:1;min-width:0"><b style="font-size:13.5px;font-weight:600">'+E((p.urun||p.tur||'Poliçe')+(p.sirket?' · '+p.sirket:''))+'</b><br><span class="oa-sub">'+E(SIG.kalanYaz(p))+'</span></span><button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'sigortalar\')">Sigortalar</button><button type="button" class="oa-btn ghost sm" onclick="VR.polCoz(\''+J(p.id)+'\')">Bağı kaldır</button></div>'}).join(''):OA.bos('kilit','Bağlı poliçe yok','Sigortalar\'daki poliçeyi bu '+A.tek.toLowerCase()+'ye bağla.',120))+'<span class="oa-sub">Poliçe verisi Sigortalar\'da tek yerde durur. Primler beklenen gidere eklenmez; bitiş tarihi hatırlatılır.</span>',.06)}
 return h+'</div>'};
// ---- anasayfa / bütçe kartı: yaklaşan ve geciken araç, ev, poliçe, FuzulEv
VR.yaklasanKart=function(){var L=VR.yaklasan(30),gec=L.filter(function(x){return x.fark!=null&&x.fark<0}).length,top=0,eks=0;
 L.forEach(function(x){if(x.tip=='sigorta')return;if(x.tutar!=null)top+=x.tutar;else eks++});
 var sag=(gec?OA.kp(gec+' geciken','r'):'')+' <button type="button" class="oa-ib" aria-label="Beklenen ödeme ekle" style="width:34px;height:34px" onclick="OA.odemeEkle()">'+ORV.svg('ekle',16,2.4)+'</button> <button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'arac\')">Araçlarım</button> <button type="button" class="oa-btn ghost sm" onclick="ORV.git(\'ev\')">Evim</button>';
 var ozet=L.length?'<span class="oa-sub" id="vrToplam">Ödeme ve fatura toplamı: <b>'+OA.tl(top)+'</b>'+(eks?' · '+eks+' kayıtta tutar girilmemiş':'')+' · sigorta bitişleri toplama girmez</span>':'';
 var G=L.filter(function(x){return x.fark!=null&&x.fark<0}),Y=L.filter(function(x){return !(x.fark!=null&&x.fark<0)});
 var topla=function(A){return A.reduce(function(n,x){return n+(x.tip!='sigorta'&&x.tutar!=null?x.tutar:0)},0)},grup=function(ad,A,s){return '<div class="g-grup'+s+'"><span>'+ad+' · '+A.length+' kayıt</span><b>'+OA.tl(topla(A))+'</b></div>'};
 // 0.9.137: gecikenler toplamıyla ayrı blokta
 var liste=L.length?'<div class="vr-liste'+(L.length>6?' uzun':'')+'">'+(G.length?'<div class="g-gec">'+grup('Gecikmiş',G,' gec')+G.map(function(x){return satir(x,true)}).join('')+'</div>'+(Y.length?grup('Önümüzdeki 30 gün',Y,''):''):'')+Y.map(function(x){return satir(x,true)}).join('')+'</div>':OA.bos('takvim','Yaklaşan ödeme yok','Önümüzdeki 30 gün için ödeme, fatura, araç, ev veya sigorta kaydı yok.',90);
 return '<div class="oa-grid2" style="grid-template-columns:minmax(0,1fr)" id="vrAnaKart">'+OA.kart(OA.hd(OA.ico('linear-gradient(160deg,#fbbf24,#ef4444)','uyari'),'Yaklaşan masraflar',sag),ozet+liste,.2,'g-ana')+'</div>'};
if(typeof OA.anasayfa=='function'&&!OA.anasayfa.__vr){var _a=OA.anasayfa;OA.anasayfa=function(){var h=_a.apply(this,arguments);try{var i=h.indexOf('<div class="oa-grid3">');if(i<0)return h;return h.slice(0,i)+VR.yaklasanKart()+h.slice(i)}catch(e){return h}};OA.anasayfa.__vr=1}
// ---- sayfalar + menü (Finans: Sigortalar'dan sonra)
ORV.sayfa('arac',{ciz:function(){return VR.sayfa('arac')},baslik:'Finans › Araçlarım'});
ORV.sayfa('ev',{ciz:function(){return VR.sayfa('ev')},baslik:'Finans › Evim'});
(function(){var m=ORV.KAT&&ORV.KAT.filter(function(k){return k.id=='finans'})[0];if(!m)return;var i=m.alt.map(function(a){return a.id}).indexOf('sigortalar');
 [{id:'arac',ad:'Araçlarım',kisa:'Araçlarım',renk:'#a5f3fc',ikon:'canta'},{id:'ev',ad:'Evim',kisa:'Evim',renk:'#c4b0ff',ikon:'ev'}].forEach(function(x,j){if(!m.alt.some(function(a){return a.id==x.id}))m.alt.splice(i<0?m.alt.length:i+1+j,0,x)})})();
window.VR=VR;
})();
