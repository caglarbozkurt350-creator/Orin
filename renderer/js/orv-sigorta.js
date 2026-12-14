// Orvane 0.9.76 · Finans › Sigortalar (pano 16). Poliçe takibi: hepsi kullanıcı girişi, koda değer gömülü değil.
// Veri yalnız S.sigortalar (durum.json, bu bilgisayar): telefonda görünür (0.9.84), eşe gitmez. Bütçe'ye gider YAZILMAZ. Poliçe kaydı silinmez: "Arşivle" (geçmiş). Yenile: yeni kayıt açılır, eskisi geçmişe geçer.
// Kayıt: {id,tur,urun,plan,sirket,acente,tel,eposta,no,yenNo,bas,bit,ettiren,kredi,prim,sik,para,il,ek:[{ad,deger}],tem:[{ad,limit,para}],hasar:[{dosya,tarih,ihbar,durum,odeme}],not,arsiv,onceki,belge:[{klasor,ad}]}
(function(){
var SIG=window.SIG={ui:{ed:null,taslak:null,gor:'gecerli'}};
SIG.TUR=['Hayat','Kasko','Trafik','Konut-DASK','Sağlık','Diğer'];
SIG.DURUM=['Açık','Kapalı - Ödeme','Kapalı - Red'];
SIG.SIK=['','Aylık','3 aylık','6 aylık','Yıllık','Tek seferlik'];
SIG.SAGLIK_EK=['Birey tipi','Kurum network tipi','Sağlık riski ek primi','ÖBYG var mı','Ömür boyu yenileme garantisi','İlk sigortalılık başlangıcı']; // yalnız öneri adları; değer kullanıcıdan
function d0(x){return new Date(x.getFullYear(),x.getMonth(),x.getDate())}
SIG.tar=function(s){if(!s||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(s))return null;var a=s.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]);return isNaN(d)||d.getMonth()!=+a[1]-1?null:d};
SIG.gos=function(s){var d=SIG.tar(s);return d?('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear():'—'};
// bitişe kalan gün (bugün dahil sayılmaz: bitiş tarihi - bugün). Tarih yoksa null.
SIG.kalan=function(bit,bugun){var b=SIG.tar(bit);if(!b)return null;return Math.round((d0(b)-d0(bugun||new Date()))/864e5)};
// 'bos' (tarih yok) | 'gecti' (<0) | 'amber' (0..30) | 'tamam'
SIG.durum=function(p,bugun){var k=SIG.kalan(p.bit,bugun);return k==null?'bos':k<0?'gecti':k<=30?'amber':'tamam'};
SIG.kalanYaz=function(p,bugun){var k=SIG.kalan(p.bit,bugun);return k==null?'Bitiş tarihi girilmemiş':k<0?'Süresi '+(-k)+' gün önce doldu':k==0?'Bugün bitiyor':k+' gün kaldı'};
SIG.sayi=function(v){if(v===''||v==null)return null;var n=+String(v).replace(',','.');return isFinite(n)?n:null};
SIG.hasarOzet=function(p){var h=p.hasar||[],t=0;h.forEach(function(x){var n=SIG.sayi(x.odeme);if(n)t+=n});return {say:h.length,toplam:t}};
SIG.limitYaz=function(t){var n=SIG.sayi(t.limit);return n?SIG.para(n)+' '+(t.para||'TL'):'limitsiz / belirtilmemiş'}; // 0 ya da boş: "0 ₺" yazılmaz
SIG.para=function(n){return (Math.round(n*100)/100).toLocaleString('tr-TR')};
SIG.liste=function(){return Array.isArray(window.S&&S.sigortalar)?S.sigortalar:[]};
function yaz(l){ORV.ayar('sigortalar',l)}
function yeniId(){return 'sg'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
SIG.bos=function(){return {id:yeniId(),tur:'',urun:'',plan:'',sirket:'',acente:'',tel:'',eposta:'',no:'',yenNo:'',bas:'',bit:'',ettiren:'',kredi:'',prim:'',sik:'',para:'TL',il:'',ek:[],tem:[],hasar:[],not:'',arsiv:false,onceki:'',belge:[]}};
function kopya(o){return JSON.parse(JSON.stringify(o))}
// ---- işlemler (hiçbiri kayıt silmez)
SIG.arsivle=function(id,geri){var l=SIG.liste().map(function(p){if(p.id!=id)return p;var q=kopya(p);q.arsiv=geri?false:true;return q});yaz(l);if(ORV.hap&&!geri)ORV.hap('Arşivlendi (Geçmiş\'te durur)',function(){SIG.arsivle(id,true)});try{ORV.yenile()}catch(e){}};
// yenile: eski arşive geçer, yeni kayıt (aynı bilgiler, hasarsız, başlangıç = eski bitiş, bitiş boş) açılır. Dönüş: yeni kayıt
SIG.yenile=function(id){var l=SIG.liste(),e=l.filter(function(p){return p.id==id})[0];if(!e)return null;var y=kopya(e);y.id=yeniId();y.arsiv=false;y.onceki=e.id;y.bas=e.bit||'';y.bit='';y.no=e.yenNo||'';y.yenNo='';y.hasar=[];y.belge=[];
 yaz(l.map(function(p){if(p.id!=id)return p;var q=kopya(p);q.arsiv=true;return q}).concat([y]));SIG.ui.ed=y.id;SIG.ui.taslak=kopya(y);try{ORV.yenile()}catch(x){}return y};
// ---- ekran
function e(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function alan(et,id,v,ek){return '<label class="sg-a">'+et+'<input id="'+id+'" value="'+e(v)+'" '+(ek||'')+'></label>'}
function sec(et,id,v,opts){return '<label class="sg-a">'+et+'<select id="'+id+'">'+opts.map(function(o){return '<option'+(o==v?' selected':'')+'>'+e(o)+'</option>'}).join('')+'</select></label>'}
function kart(p){var bugun=new Date(),d=SIG.durum(p,bugun),h=SIG.hasarOzet(p),t=p.tem||[];
 return '<div class="sg-k sg-'+d+(p.arsiv?' sg-ars':'')+'" data-id="'+e(p.id)+'"><div class="sg-kb"><b>'+e(p.tur||'Poliçe')+(p.plan?' · '+e(p.plan):'')+(p.urun?' · '+e(p.urun):'')+'</b><span class="sg-kal">'+(p.arsiv?'Geçmiş · ':'')+e(SIG.kalanYaz(p,bugun))+'</span></div>'+
 '<div class="sg-ks">'+e(p.sirket||'[şirket yok]')+(p.no?' · Poliçe '+e(p.no):'')+' · '+SIG.gos(p.bas)+' – '+SIG.gos(p.bit)+'</div>'+
 '<div class="sg-km">'+(SIG.sayi(p.prim)?'<span>Prim '+SIG.para(SIG.sayi(p.prim))+' '+e(p.para||'TL')+(p.sik?' · '+e(p.sik):'')+'</span>':'')+'<span>Hasar '+h.say+(h.say?' · toplam ödenen '+SIG.para(h.toplam)+' '+e(p.para||'TL'):'')+'</span><span>Teminat '+t.length+' satır</span>'+(p.kredi=='Evet'?'<span>Kredi bağlantılı</span>':'')+'</div>'+
 (t.length?'<ul class="sg-tl">'+t.map(function(x){return '<li><span>'+e(x.ad||'—')+'</span><span>'+e(SIG.limitYaz(x))+'</span></li>'}).join('')+'</ul>':'')+
 '<div class="sg-ke"><button type="button" onclick="SIG.duzenle(\''+e(p.id)+'\')">Düzenle</button>'+(p.arsiv?'<button type="button" onclick="SIG.arsivle(\''+e(p.id)+'\',true)">Geçerliye al</button>':'<button type="button" onclick="SIG.yenile(\''+e(p.id)+'\')">Yenile</button><button type="button" onclick="SIG.arsivle(\''+e(p.id)+'\')">Arşivle</button>')+
 (p.belge||[]).map(function(b,i){return '<button type="button" onclick="SIG.belgeAc('+JSON.stringify(b.klasor).replace(/"/g,'&quot;')+','+JSON.stringify(b.ad).replace(/"/g,'&quot;')+')">Belge: '+e(b.ad)+'</button>'}).join('')+'</div></div>'}
function satirlar(ad,liste,alanlar,ekle){return '<div class="sg-bl"><div class="sg-bh">'+ad+'</div>'+liste.map(function(x,i){return '<div class="sg-r">'+alanlar.map(function(a){return '<label class="sg-a" style="flex:'+(a[2]||1)+'">'+a[1]+(a[3]?'<select id="'+a[0]+i+'">'+a[3].map(function(o){return '<option'+(o==x[a[4]]?' selected':'')+'>'+e(o)+'</option>'}).join('')+'</select>':'<input id="'+a[0]+i+'" value="'+e(x[a[4]])+'"'+(a[5]||'')+'>')+'</label>'}).join('')+'<button type="button" class="sg-sil" onclick="SIG.satirSil(\''+ekle+'\','+i+')">Sil</button></div>'}).join('')+'<button type="button" class="sg-ek" onclick="SIG.satirEkle(\''+ekle+'\')">+ '+(ekle=='ek'?'Ek alan':ekle=='tem'?'Teminat':'Hasar')+' ekle</button></div>'}
SIG.form=function(){var p=SIG.ui.taslak;if(!p)return '';
 var s='<section class="sg-f" aria-label="Poliçe formu"><b>Poliçe formu</b><div class="sg-g">'+sec('Tür','sgTur',p.tur,[''].concat(SIG.TUR))+alan('Ürün türü (TSS/ÖSS/…)','sgUrun',p.urun)+alan('Plan adı','sgPlan',p.plan)+alan('İl / ilçe','sgIl',p.il)+
 alan('Sigorta şirketi','sgSirket',p.sirket)+alan('Acente','sgAcente',p.acente)+alan('Şirket telefon','sgTel',p.tel)+alan('Şirket e-posta','sgEposta',p.eposta)+
 alan('Poliçe no','sgNo',p.no)+alan('Yenileme no','sgYenNo',p.yenNo)+alan('Sigorta ettiren','sgEttiren',p.ettiren)+sec('Kredi bağlantılı','sgKredi',p.kredi,['','Evet','Hayır'])+
 '<label class="sg-a">Başlangıç<input id="sgBas" type="date" value="'+e(p.bas)+'"></label><label class="sg-a">Bitiş<input id="sgBit" type="date" value="'+e(p.bit)+'"></label>'+alan('Prim tutarı (isteğe bağlı)','sgPrim',p.prim,'inputmode="decimal"')+sec('Ödeme sıklığı','sgSik',p.sik,SIG.SIK)+alan('Para birimi','sgPara',p.para||'TL')+'</div>'+
 satirlar('Türe özel ek alanlar'+(p.tur=='Sağlık'?' <button type="button" class="sg-ek" onclick="SIG.oneriEkle()">Sağlık önerilerini ekle</button>':''),p.ek,[['sgEkAd','Ad',1,0,'ad'],['sgEkDeg','Değer',2,0,'deger']],'ek')+
 satirlar('Teminatlar (aynı ad birden çok kez olabilir; limit boşsa "limitsiz / belirtilmemiş" yazılır)',p.tem,[['sgTemAd','Ad',3,0,'ad'],['sgTemLim','Limit',2,0,'limit',' inputmode="decimal"'],['sgTemPara','Para birimi',1,0,'para']],'tem')+
 satirlar('Hasarlar (poliçeye bağlı)',p.hasar,[['sgHsDos','Dosya no',2,0,'dosya'],['sgHsTar','Hasar tarihi',2,0,'tarih',' type="date"'],['sgHsIh','İhbar tarihi',2,0,'ihbar',' type="date"'],['sgHsDur','Durum',2,SIG.DURUM,'durum'],['sgHsOd','Ödeme tutarı',2,0,'odeme',' inputmode="decimal"']],'hasar')+
 '<label class="sg-a">Not<textarea id="sgNot" rows="2">'+e(p.not)+'</textarea></label><div class="sg-ke"><button type="button" class="sg-ok" onclick="SIG.kaydet()">Kaydet</button><button type="button" onclick="SIG.pdfBagla()">PDF bağla (Belgeler › Sigorta\'ya kopyalanır)</button><button type="button" onclick="SIG.iptal()">Vazgeç</button></div>'+((p.belge||[]).length?'<div class="sg-bn">Bağlı belge: '+p.belge.map(function(b){return e(b.ad)}).join(', ')+'</div>':'')+'</section>';return s};
SIG.ciz=function(){var l=SIG.liste(),g=SIG.ui.gor,sl=l.filter(function(p){return g=='gecmis'?p.arsiv:!p.arsiv});
 sl=sl.slice().sort(function(a,b){return String(a.bit||'9').localeCompare(String(b.bit||'9'))});
 var h='<section class="sg" aria-label="Sigortalar"><header class="sg-bas"><div><div class="gn-yol">Finans › Sigortalar</div><h1>Sigortalar</h1></div><span class="sg-yerel">Telefonda da görünür (salt okunur) · eşe gitmez</span></header>'+
 '<div class="sg-f1"><button type="button" class="sg-p'+(g=='gecerli'?' on':'')+'" onclick="SIG.goster(\'gecerli\')">Geçerli</button><button type="button" class="sg-p'+(g=='gecmis'?' on':'')+'" onclick="SIG.goster(\'gecmis\')">Geçmiş / arşiv</button><button type="button" class="sg-p" onclick="SIG.yeni()">+ Yeni poliçe</button></div>';
 if(!sl.length)h+='<div class="sg-bos" role="status"><b>'+(g=='gecmis'?'Geçmişte poliçe yok.':'Poliçeni ekle.')+'</b> Bütçe\'ye otomatik gider yazılmaz.</div>';else h+='<div class="sg-l">'+sl.map(kart).join('')+'</div>';
 return h+SIG.form()+'</section>'};
// ---- form okuma/yazma
function v(id){var x=document.getElementById(id);return x?x.value:''}
function oku(){var p=kopya(SIG.ui.taslak);p.tur=v('sgTur');p.urun=v('sgUrun');p.plan=v('sgPlan');p.il=v('sgIl');p.sirket=v('sgSirket');p.acente=v('sgAcente');p.tel=v('sgTel');p.eposta=v('sgEposta');p.no=v('sgNo');p.yenNo=v('sgYenNo');p.ettiren=v('sgEttiren');p.kredi=v('sgKredi');p.bas=v('sgBas');p.bit=v('sgBit');p.prim=v('sgPrim');p.sik=v('sgSik');p.para=v('sgPara')||'TL';p.not=v('sgNot');
 p.ek=p.ek.map(function(_,i){return {ad:v('sgEkAd'+i),deger:v('sgEkDeg'+i)}});p.tem=p.tem.map(function(_,i){return {ad:v('sgTemAd'+i),limit:v('sgTemLim'+i),para:v('sgTemPara'+i)||'TL'}});
 p.hasar=p.hasar.map(function(_,i){return {dosya:v('sgHsDos'+i),tarih:v('sgHsTar'+i),ihbar:v('sgHsIh'+i),durum:v('sgHsDur'+i),odeme:v('sgHsOd'+i)}});return p}
function tazele(){try{ORV.yenile()}catch(x){}}
SIG.goster=function(g){SIG.ui.gor=g;tazele()};
SIG.yeni=function(){SIG.ui.ed='yeni';SIG.ui.taslak=SIG.bos();tazele()};
SIG.duzenle=function(id){var p=SIG.liste().filter(function(x){return x.id==id})[0];if(!p)return;SIG.ui.ed=id;SIG.ui.taslak=kopya(p);tazele()};
SIG.iptal=function(){SIG.ui.ed=null;SIG.ui.taslak=null;tazele()};
SIG.satirEkle=function(k){var p=oku();p[k].push(k=='ek'?{ad:'',deger:''}:k=='tem'?{ad:'',limit:'',para:p.para||'TL'}:{dosya:'',tarih:'',ihbar:'',durum:'Açık',odeme:''});SIG.ui.taslak=p;tazele()};
SIG.satirSil=function(k,i){var p=oku();p[k].splice(i,1);SIG.ui.taslak=p;tazele()};
SIG.oneriEkle=function(){var p=oku();SIG.SAGLIK_EK.forEach(function(a){if(!p.ek.some(function(x){return x.ad==a}))p.ek.push({ad:a,deger:''})});SIG.ui.taslak=p;tazele()};
SIG.kaydet=function(){var p=oku(),l=SIG.liste(),var0=l.some(function(x){return x.id==p.id});yaz(var0?l.map(function(x){return x.id==p.id?p:x}):l.concat([p]));SIG.ui.ed=null;SIG.ui.taslak=null;tazele()};
// ---- PDF: Belgeler › Sigorta klasörüne KOPYALANIR (özgün dosyaya dokunulmaz); bağ = {klasor,ad}
function B(){return window.api&&window.api.belge}
SIG.pdfBagla=function(){var a=B();if(!a){if(window.toast)toast('Belge bağlama yalnız masaüstü uygulamasında');return}var p=oku();SIG.ui.taslak=p;
 a.liste().then(function(r){var var0=r&&r.ok&&r.klasorler.some(function(k){return k.ad=='Sigorta'});return var0?{ok:true}:a.klasorEkle({ad:'Sigorta'})}).then(function(r){if(!r||!r.ok){toast((r&&r.err)||'Sigorta klasörü açılamadı');return}return a.ekle({klasor:'Sigorta'})}).then(function(r){if(!r)return;if(!r.ok){if(!r.iptal)toast(r.err||'Eklenemedi');return}(r.eklenen||[]).forEach(function(x){SIG.ui.taslak.belge=(SIG.ui.taslak.belge||[]).concat([{klasor:x.klasor,ad:x.ad}])});tazele()}).catch(function(x){toast(x.message)})};
SIG.belgeAc=function(k,ad){var a=B();if(a)a.ac({klasor:k,ad:ad})};
ORV.sayfa('sigortalar',{baslik:'Finans › Sigortalar',ciz:SIG.ciz});
(function(){var m=ORV.KAT&&ORV.KAT.filter(function(k){return k.id=='finans'})[0];if(m&&!m.alt.some(function(a){return a.id=='sigortalar'}))m.alt.push({id:'sigortalar',ad:'Sigortalar',kisa:'Sigortalar',renk:'#a5f3fc',ikon:'cuzdan'})})();
})();
