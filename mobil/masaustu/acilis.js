// 0.9.146 · Telefon açılış sahnesi = masaüstünün kendi sahnesi. Tek kaynak renderer/: ORV.acilis + halka (orvane08-kabuk.js),
// stil (orvane08-kabuk.css, orv-acik.css), ses (orv-acilis-ses.js + ses/acilis.mp3). Buradan mobil/src/veri/acilis.ts üretilir (npm run paylas).
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..', 'renderer'), HEDEF = path.join(__dirname, '..', 'src', 'veri', 'acilis.ts');
const oku = (f) => fs.readFileSync(path.join(R, f), 'utf8').replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
function dilim(t, bas, son) {
  const a = t.indexOf(bas), b = t.indexOf(son, a + 1);
  if (a < 0 || b < 0) throw new Error('Açılış sahnesi kaynakta bulunamadı: ' + bas);
  return t.slice(a, b);
}
function html() {
  const kabuk = oku('js/orvane08-kabuk.js'), sahne = dilim(kabuk, 'function halka(az){', '\n// ---------- Mevcut sarmalayıcılar');
  const stil = dilim(oku('orvane08-kabuk.css'), '/* ---------- Açılış ekranı', '/* alçak pencerelerde');
  const acik = oku('orv-acik.css').split('\n').filter((l) => /\.orv-(spl|sp-wm)\b/.test(l)).join('\n');
  const mp3 = fs.readFileSync(path.join(R, 'ses/acilis.mp3')).toString('base64');
  return `<!doctype html><html class="orv__SINIF__" lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src data:">
<style>html,body{margin:0;height:100%;overflow:hidden;background:__ZEMIN__;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
${stil}${acik}</style></head><body><script>
var SES=__SES__;
function gonder(m){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(m)}
window.onerror=function(){gonder('hata')};
var INFO={},ORV={ayarAl:function(k,v){return k=='orvAcilisSes'?SES:v},azalt:function(){return false}};
${oku('js/orv-acilis-ses.js')}
AMS.DOSYA='data:audio/mpeg;base64,${mp3}';
${sahne}
window.sus=function(){SES=false;if(AMS._son){try{AMS._son.pause()}catch(e){}}};
window.sesAc=function(){SES=true;if(AMS._son){try{var p=AMS._son.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}};
document.addEventListener('click',function(){gonder('atla')});
var yedek=AMS.yedek;AMS.yedek=function(){return SES?yedek():0}; // susturunca yarıda kalan play() yedek sesi başlatmasın
var e=ORV.acilis(true);gonder('hazir');
setTimeout(function(){gonder('bitti')},Math.round((parseFloat(e.style.getPropertyValue('--sp'))+.6)*1000)+100);
</script></body></html>`;
}
const uret = () => '// Otomatik üretilir (npm run paylas → masaustu/acilis.js). Elle düzenleme.\nexport const ACILIS_HTML = ' + JSON.stringify(html()) + ';\n';
module.exports = { uret, html, HEDEF };
if (require.main === module) { fs.writeFileSync(HEDEF, uret()); console.log('açılış sahnesi: ' + (fs.statSync(HEDEF).size / 1024).toFixed(0) + ' KB'); }
