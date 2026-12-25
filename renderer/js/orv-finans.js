// Orvane 0.9.23 · Finans çekirdeği (eski sirketim.js'ten ayrıldı; Şirketim/ekip bölümleri kaldırıldı).
// Veri: S.finans {kayit, katki, ayar, piyasa}. kim:'sirket' kayıtları eski şirket kayıtlarıdır; kişisel bütçe hesaplarına girmez, silinmez.
// Eski çalışan katkıları (S.finans.katki), Claude aboneliği ve API token gideri artık toplamlara girmez; veriler yerinde durur.
var AYK=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var FN={aralik:6,tablo:false,tcmb:function(z){return API&&API.piyasa?API.piyasa.tcmb(z):Promise.resolve({ok:false,err:'yok'})}};
// ---------- Veri ----------
function fnS(){S.finans=S.finans||{};var f=S.finans;f.kayit=f.kayit||[];f.katki=f.katki||[];f.ayar=f.ayar||{};f.piyasa=f.piyasa||{};return f}
function fnBugun(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function fnBuAy(){return fnBugun().slice(0,7)}
function fnAy(t){return String(t||'').slice(0,7)}
function fnTL(x){return (Math.round(+x||0)).toLocaleString('tr-TR')+' ₺'}
function fnKur(){var p=fnS().piyasa;return p.tcmb&&p.tcmb.kur&&p.tcmb.kur.usd?p.tcmb.kur.usd.satis:null}
function fnAyToplam(ay){var f=fnS(),r={ay:ay,benimGelir:0,sirketGelir:0,benimGider:0,isletme:0,kurYok:false};
f.kayit.forEach(function(k){if(fnAy(k.tarih)!=ay)return;var t=+k.tutar||0;if(k.tur=='gelir'){if(k.kim=='sirket')r.sirketGelir+=t;else r.benimGelir+=t}else{if(k.kim=='sirket')r.isletme+=t;else r.benimGider+=t}});
r.gelir=r.benimGelir+r.sirketGelir;r.gider=r.benimGider+r.isletme;r.net=r.gelir-r.gider;return r}
function fnAylar(){var d=new Date(),n=FN.aralik=='yil'?d.getMonth()+1:+FN.aralik||6,r=[];for(var i=n-1;i>=0;i--){var x=new Date(d.getFullYear(),d.getMonth()-i,1);r.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'))}return r}
function fnAyAd(ay,uzun){var p=ay.split('-');return (uzun?AYU:AYK)[+p[1]-1]+(uzun?' '+p[0]:'')}
// Kayıt formu
var FN_KALEM=['Maaş','Ek gelir','Kira','Market','Fatura','Ulaşım','Sağlık','Eğitim','Giyim','Abonelik','Bakım','Diğer'];
// "Kira" yalnız gelirde önerilir (0.9.146)
function fnListe(tur){return FN_KALEM.filter(function(k){return tur=='gelir'||k!='Kira'}).map(function(k){return '<option value="'+k+'">'}).join('')}
function fnListeTazele(tur){var l=document.getElementById('fnll');if(l)l.innerHTML=fnListe(tur)}
function fnDlg(tur){var o=document.getElementById('ov');tur=tur||'gider';
o.innerHTML='<div class="dl" style="max-width:440px;width:440px"><div style="color:#fff;font-size:16px;font-weight:600;margin-bottom:8px">Gelir / gider ekle</div><div class="pf" style="display:block;margin:0">'+
'<label>Tür</label><div style="display:flex;gap:14px;margin-bottom:6px"><label class="tpc" style="width:auto"><input type="radio" name="fnt" value="gelir" onchange="fnListeTazele(this.value)"'+(tur=='gelir'?' checked':'')+'> Gelir</label><label class="tpc" style="width:auto"><input type="radio" name="fnt" value="gider" onchange="fnListeTazele(this.value)"'+(tur=='gider'?' checked':'')+'> Gider</label></div>'+
'<input type="hidden" id="fnk" value="cagla">'+
'<label>Tutar (₺)</label><input type="number" id="fnu" min="0" step="0.01" placeholder="ör. 1250">'+
'<label>Kalem</label><input type="text" id="fnl" list="fnll" placeholder="ör. Market"><datalist id="fnll">'+fnListe(tur)+'</datalist>'+
'<label>Tarih</label><input type="date" id="fnd" value="'+fnBugun()+'"><label>Not</label><input type="text" id="fnn" placeholder="isteğe bağlı"></div>'+
'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="bt" onclick="cfNo()">Vazgeç</button><button class="bt p" onclick="fnKaydetDlg()">Kaydet</button></div></div>';o.style.display='flex';setTimeout(function(){var e=document.getElementById('fnu');if(e)e.focus()},30)}
function fnKaydetDlg(){var t=document.querySelector('input[name=fnt]:checked').value,k=fnKaydet({tur:t,kim:document.getElementById('fnk').value,tutar:document.getElementById('fnu').value,kalem:document.getElementById('fnl').value,tarih:document.getElementById('fnd').value,not:document.getElementById('fnn').value});if(!k)return;cfNo();toast((t=='gelir'?'Gelir':'Gider')+' kaydedildi: '+fnTL(k.tutar));render()}
function fnKaydet(o,id){if(id&&window.BKK&&BKK.silindi(id))return null;var tutar=Math.round((+String(o.tutar||'').replace(',','.')||0)*100)/100;if(!(tutar>0)){toast('Tutarı yaz');return null}var tarih=/^\d{4}-\d{2}-\d{2}$/.test(o.tarih||'')?o.tarih:fnBugun();
if(id&&fnS().kayit.some(function(x){return x.id==id}))return null;var k={id:id||'fn'+uid(),tur:o.tur=='gelir'?'gelir':'gider',kim:o.kim=='sirket'?'sirket':'cagla',tutar:tutar,kalem:String(o.kalem||'Diğer').slice(0,40)||'Diğer',tarih:tarih,not:String(o.not||'').slice(0,200),ts:Date.now(),kaynak:o.kaynak||'masaustu'};fnS().kayit.push(k);save();return k}
function fnSil(id){confirmBox('Bu kayıt silinsin mi?',function(){fnS().kayit=fnS().kayit.filter(function(x){return x.id!=id});save();render()},'Sil')}
function fnTcmb(z){return FN.tcmb(z).then(function(r){if(r&&r.ok&&r.v&&r.v.kur){fnS().piyasa.tcmb=r.v;save()}return r},function(){return null})}
// Telefondan gelir/gider kaydı
var _fnBu=bulutUygula;bulutUygula=function(e){if(e.tur=='finans_kayit'){var v=e.veri||{};fnKaydet({tur:v.tur,kim:v.kim,tutar:v.tutar,kalem:v.kalem,tarih:v.tarih,not:v.not,kaynak:'telefon'},e.id);return}return _fnBu(e)};
