// Orvane ortak hesaplar (masaüstü + telefon). Saf: DOM yok, yan etki yok, durum nesnesi ve bugün ('YYYY-AA-GG') dışarıdan verilir.
// Tarayıcıda window.OrvHesap, Node/Metro'da require() ile aynı nesne.
(function(kok){
var H={};
// ---------- Tarih ----------
var iso=H.iso=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
var tar=H.tar=function(s){var m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s||''));return m?new Date(+m[1],+m[2]-1,+m[3]):null};
var tarOk=H.tarOk=function(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||''))};
H.ekleGun=function(s,n){var d=tar(s);if(!d)return s;d.setDate(d.getDate()+n);return iso(d)};
H.ekleAy=function(s,n){var d=tar(s);if(!d)return s;var g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);var son=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(g,son));return iso(d)};
H.sonraki=function(s,t){return t=='aylik'?H.ekleAy(s,1):t=='3ay'?H.ekleAy(s,3):t=='6ay'?H.ekleAy(s,6):t=='yillik'?H.ekleAy(s,12):''};
H.gunFark=function(s,bugun){var d=tar(s),b=tar(bugun);return d&&b?Math.round((d-b)/864e5):null};
// Tekrarlı ödeme ödenince açılacak sonraki kayıt; yoksa (tekrar yok / zaten açık / tarih yok) null. Listeyi değiştirmez.
H.sonrakiOdeme=function(liste,od,yeniId){if(!od||!od.tekrar)return null;var tid=od.tekrarId||od.id;
 if((liste||[]).some(function(x){return !x.odendi&&x.tekrarId==tid}))return null;var t=H.sonraki(od.tarih,od.tekrar);if(!t)return null;
 return {id:yeniId,ad:od.ad,tutar:od.tutar,tarih:t,odendi:false,grup:od.grup,varlikId:od.varlikId,tur:od.tur,tekrar:od.tekrar,tekrarId:tid}};
// ---------- Poliçe tarihi (sigorta ekranındaki kurallar) ----------
H.polTar=function(s){if(!s||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(s))return null;var a=s.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]);return isNaN(d)||d.getMonth()!=+a[1]-1?null:d};
H.polKalan=function(bit,bugun){var b=H.polTar(bit),n=tar(bugun);return b&&n?Math.round((b-n)/864e5):null};
// ---------- Fatura ----------
H.AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
H.FATURA_TUR=[['elektrik','Elektrik','kWh',true],['su','Su','m³',true],['dogalgaz','Doğalgaz','m³',true],['internet','İnternet','',false],['cep','Cep telefonu','',false],['diger','Diğer','',false]];
H.ayAd=function(ay){var p=String(ay||'').split('-');return p.length>=2&&+p[1]>=1&&+p[1]<=12?H.AYLAR[+p[1]-1]+' '+p[0]:'—'};
H.turBul=function(id){return H.FATURA_TUR.filter(function(t){return t[0]==id})[0]||null};
H.turAd=function(id){var t=H.turBul(id);return t?t[1]:'Fatura'};
var dizi=function(a){return Array.isArray(a)?a:[]};
var odemeler=function(S){return dizi(S&&S.orvA&&S.orvA.odeme)};
var faturalar=function(S){return dizi(S&&S.tasarruf&&S.tasarruf.fatura)};
// bağ geçerli mi: bağlı gider / beklenen ödeme hâlâ duruyor mu
H.faturaBagli=function(S,f){var b=f&&f.bag;if(!b)return false;if(b.tip=='gider')return dizi(S&&S.finans&&S.finans.kayit).some(function(k){return k&&k.id==b.id});return odemeler(S).some(function(x){return x.id==b.id})};
H.faturaBekleyen=function(S){return faturalar(S).filter(function(f){return f.durum!='odendi'&&!H.faturaBagli(S,f)})};
H.faturaSatir=function(f,bugun){var tr=tarOk(f.sonOdeme)?f.sonOdeme:'';
 return {tip:'odeme',grup:'',id:'ft:'+f.id,ad:H.turAd(f.tur)+' faturası · '+H.ayAd(f.donem)+(f.kurum?' · '+f.kurum:''),tutar:f.tutar>0?f.tutar:null,tarih:tr,fark:tr?H.gunFark(tr,bugun):null,varlik:'',tekrar:'',fatura:1}};
// ---------- Yaklaşan / geciken (beklenen ödeme, FuzulEv taksidi, poliçe bitişi, bekleyen fatura) ----------
// gun: kaç gün ileri (yoksa 30) · g: 'arac'|'ev' süzgeci · vid: varlık süzgeci
H.yaklasan=function(S,bugun,gun,g,vid){S=S||{};gun=gun==null?30:gun;var L=[],lim=H.ekleGun(bugun,gun),a=S.orvA||{},v=a.varlik||{},pol=v.pol&&typeof v.pol=='object'?v.pol:{};
 var adi=function(gr,id){var x=dizi(v[gr]).filter(function(y){return y.id==id})[0];return x?x.ad:''};
 odemeler(S).forEach(function(o){if(o.odendi||(g&&o.grup!=g)||(vid&&o.varlikId!=vid))return;var tr=tarOk(o.tarih)?o.tarih:'';if(tr&&tr>lim)return;/* grupsuz (Beklenen Gider) ödemeler de; tarihsiz kayıt uydurulmaz */
  L.push({tip:'odeme',grup:o.grup||'',id:o.id,ad:o.ad,tutar:o.tutar==null||o.tutar===''||!(+o.tutar>0)?null:+o.tutar,tarih:tr,fark:tr?H.gunFark(tr,bugun):null,varlik:o.grup?adi(o.grup,o.varlikId):'',tekrar:o.tekrar||''})});
 if(!vid&&(!g||g=='ev')){try{dizi(a.fuzulev&&a.fuzulev.taksit).forEach(function(q){if(q.odendi||!q.vade)return;var t=String(q.vade).slice(0,10);if(t.length==7)t+='-01';
  if(t<=lim&&!L.some(function(y){return y.tip=='odeme'&&/fuzul/i.test(y.ad||'')&&y.tarih==t&&(y.tutar==null||q.tutar==null||y.tutar==+q.tutar)}))L.push({tip:'fuzulev',grup:'ev',ad:'FuzulEv taksidi'+(q.no?' · '+q.no:''),tutar:q.tutar==null?null:+q.tutar,tarih:t,fark:H.gunFark(t,bugun),varlik:'FuzulEv'})})}catch(e){}}
 try{dizi(S.sigortalar).forEach(function(p){if(p.arsiv||!p.bit)return;var b=pol[p.id],pg=b?b.g:'sigorta';if(g&&pg!=g)return;if(vid&&!(b&&b.id==vid))return;var k=H.polKalan(p.bit,bugun);if(k==null||k>gun)return;var d=H.polTar(p.bit);
  L.push({tip:'sigorta',grup:pg,id:p.id,ad:(p.urun||p.tur||'Poliçe')+' bitişi',tutar:null,tarih:d?iso(d):'',fark:k,varlik:b?adi(b.g,b.id):'Sigortalar'})})}catch(e){}
 if(!g&&!vid){try{H.faturaBekleyen(S).forEach(function(f){var s=H.faturaSatir(f,bugun);if(s.tarih&&s.tarih>lim)return;L.push(s)})}catch(e){}}
 return L.sort(function(x,y){return String(x.tarih||'9999').localeCompare(String(y.tarih||'9999'))})};
if(typeof module!='undefined'&&module.exports)module.exports=H;else kok.OrvHesap=H;
})(typeof window!='undefined'?window:this);
