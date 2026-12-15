// Orvane 0.9.94 · Kayıt yardımcıları. Eski queue.js ve sync.js'in Google Sheets'ten bağımsız kalan parçaları.
// Google Sheets eşitlemesi kullanıcı onayıyla kaldırıldı (2026-12-15). Q ve DR eski alanlardır: durum.json'a aynen yazılır, okunmaz.
var Q=[],DR={},SYN={busy:false,last:null,err:''};
function leaveMin(k){var t=D[k];if(!IZL[t])return null;return t=='ucretsiz'?0:(lim(k)||null)} // ücretli izin = o günün iş süresi
var IZL={yillik:'Yıllık izin',ucretsiz:'Ücretsiz izin',rapor13:'Rapor',rapor4:'Rapor (4. gün ve sonrası)',mazeret:'Mazeret izni',refakat:'Refakat izni',sevk:'İş yeri sevki'};
var PSO=['Başlandı','Devam ediyor','Bitti','Teslim edildi','Başkası devam ediyor'];
function call(p){return p.then(function(r){if(!r.ok){var er=new Error(r.err);er.offline=/İnternet/.test(r.err);throw er}return r.v})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function dstr(k){var a=k.split('-');return ('0'+a[2]).slice(-2)+'.'+('0'+a[1]).slice(-2)+'.'+a[0]}
function parseDate(s){s=String(s||'').trim();var m=/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/.exec(s);if(m)return mk(+m[3],+m[2],+m[1]);m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);if(m)return mk(+m[1],+m[2],+m[3]);return null}
function parseMin(s){var n=parseFloat(String(s||'').replace(/[^\d,.-]/g,'').replace(',','.'));return n>0?n:0}
// Kayıt yaşam döngüsü: yalnız yerel (onay durumu). Eskiden Sheets kuyruğuna da yazardı.
function entryAdded(k,e){e.u=e.u||uid()}
function entryApproved(k,e){e.st=1}
function entryEdited(k,e){if(S.onay){e.st=0;return}e.st=1}
function entryRemoved(e){}
function dayTypeChanged(k){}
function projChanged(code){}
function projRemoved(code){}
function infoChanged(title){}
function setChanged(){}
