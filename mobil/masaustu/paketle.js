// Orvane 0.9.127 · renderer/ klasörünü telefon için TEK html dosyasına çevirir: mobil/assets/masaustu/orvane.html
// "npm run paylas" ile çalışır; OTA/APK öncesi çalıştırılmalı. Testler, kisisel.js, ses ve kullanıcı verisi pakete girmez.
const fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..', '..'), R = path.join(KOK, 'renderer'), HEDEF = path.join(__dirname, '..', 'assets', 'masaustu', 'orvane.html');
const oku = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
const TIP = { '.woff2': 'font/woff2', '.png': 'image/png' };
const veri = f => 'data:' + TIP[path.extname(f)] + ';base64,' + fs.readFileSync(f).toString('base64');
function css(f) {
  const d = path.dirname(f);
  return oku(f).replace(/,?\s*url\("?[^")]*\.(?:ttf|woff)\?[^")]*"?\)\s*format\("[^"]*"\)/g, '') // yalnız woff2
    .replace(/url\((["']?)(?!data:|#)([^"')?]+)(\?[^"')]*)?\1\)/g, (m, q, u) => `url(${veri(path.join(d, u))})`);
}
const js = f => oku(f).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
function paket() {
  const eksik = [];
  let h = oku(path.join(R, 'index.html'))
    .replace(/<script>if\(INFO\.smoke\)document\.write\([\s\S]*?\)<\/script>\n?/g, '')
    .replace(/<script src="js\/kisisel\.js"[^>]*><\/script>\n?/, '')
    .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, () => '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; style-src \'unsafe-inline\'; font-src data:; script-src \'unsafe-inline\' file:; connect-src \'none\'; form-action \'none\'">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, f) => `<style data-f="${f}">\n${css(path.join(R, f))}\n</style>`)
    .replace(/src="\.\.\/assets\/logo\.png"/g, () => `src="${veri(path.join(KOK, 'assets', 'logo.png'))}"`)
    .replace(/<script src="(js\/[^"]+)"><\/script>/g, (m, f) => { if (/-test\.js$|\/test\.js$|orv-test-/.test(f)) { eksik.push(f); return ''; } return `<script data-f="${f}">\n${js(path.join(R, f))}\n</script>`; })
    .replace('</head>', () => `<style data-f="dar.css">\n${oku(path.join(__dirname, 'dar.css'))}\n</style>\n</head>`)
    .replace(/<script data-f=/, m => `<script src="durum.js"></script>\n<script src="kuyruk.js"></script>\n<script>\n${js(path.join(__dirname, 'kopru.js'))}\n</script>\n` + m);
  const son = h.lastIndexOf('</body>'); // betiklerin içinde de "</body>" metni var
  h = h.slice(0, son) + `<script>\n${js(path.join(__dirname, 'son.js'))}\n</script>\n` + h.slice(son);
  const kalan = h.replace(/<script(?: data-f="[^"]*")?>[\s\S]*?<\/script>/g, '').match(/<(?:script|link|img)[^>]+(?:src|href)="(?!data:|durum\.js|kuyruk\.js)[^"]+"/g);
  if (kalan || eksik.length) throw new Error('Pakete giremeyen kaynak: ' + [].concat(kalan || [], eksik).join(', '));
  return h;
}
function yaz(hedef) { const h = paket(); fs.mkdirSync(path.dirname(hedef), { recursive: true }); fs.writeFileSync(hedef, h); return h.length; }
module.exports = { paket, yaz, HEDEF };
if (require.main === module) console.log('masaüstü paketi: ' + (yaz(HEDEF) / 1048576).toFixed(2) + ' MB');
