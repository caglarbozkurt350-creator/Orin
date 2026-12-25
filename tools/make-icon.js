// Orvane 0.9.140 · Uygulama simgeleri assets/ikon-{koyu,acik}[-kucuk].svg dosyalarından üretilir:  node tools/make-icon.js
//  koyu (Cam halka): icon.ico, icon.png (512), logo.png (64) · açık (beyaz halka): icon-acik.ico, icon-acik.png
//  ≤32 px için -kucuk çizimi. Çizim için bilgisayardaki Chrome ya da Edge (başsız) kullanılır; ek paket gerekmez.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const A = path.join(__dirname, '..', 'assets');
const TARAYICI = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if (!TARAYICI) { console.error('Chrome ya da Edge bulunamadı'); process.exit(1); }
const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-ikon-'));
function ciz(ad, boylar, metin) {
  const isler = boylar.map(n => [n, 'data:image/svg+xml;base64,' + Buffer.from(metin || fs.readFileSync(path.join(A, ad + (n <= 32 ? '-kucuk' : '') + '.svg'))).toString('base64')]);
  const html = path.join(gecici, ad + '.html');
  fs.writeFileSync(html, `<!DOCTYPE html><body><script>Promise.all(${JSON.stringify(isler)}.map(([n,s])=>new Promise(ok=>{const m=new Image;m.onload=()=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(m,0,0,n,n);ok(c.toDataURL())};m.src=s}))).then(a=>document.body.textContent=a.join('|'))</script>`);
  const r = spawnSync(TARAYICI, ['--headless=new', '--disable-gpu', '--virtual-time-budget=5000', '--dump-dom', 'file:///' + html.replace(/\\/g, '/'), '--user-data-dir=' + path.join(gecici, ad)], { timeout: 60000, maxBuffer: 1 << 26 });
  const v = (r.stdout || '').toString().match(/data:image\/png;base64,[A-Za-z0-9+/=]+/g);
  if (!v || v.length !== boylar.length) throw new Error('çizilemedi: ' + ad);
  return v.map(x => Buffer.from(x.split(',')[1], 'base64'));
}
function ico(boylar, pngler) {
  const baslik = Buffer.alloc(6 + 16 * boylar.length);
  baslik.writeUInt16LE(1, 2); baslik.writeUInt16LE(boylar.length, 4);
  let ofs = baslik.length;
  boylar.forEach((n, i) => {
    const o = 6 + 16 * i;
    baslik[o] = n === 256 ? 0 : n; baslik[o + 1] = n === 256 ? 0 : n;
    baslik.writeUInt16LE(1, o + 4); baslik.writeUInt16LE(32, o + 6);
    baslik.writeUInt32LE(pngler[i].length, o + 8); baslik.writeUInt32LE(ofs, o + 12);
    ofs += pngler[i].length;
  });
  return Buffer.concat([baslik, ...pngler]);
}
const boylar = [16, 24, 32, 48, 64, 128, 256];
for (const [svg, ad] of [['ikon-koyu', 'icon'], ['ikon-acik', 'icon-acik']]) {
  const p = ciz(svg, [...boylar, 512]);
  fs.writeFileSync(path.join(A, ad + '.ico'), ico(boylar, p.slice(0, -1)));
  fs.writeFileSync(path.join(A, ad + '.png'), p[p.length - 1]);
  if (ad === 'icon') fs.writeFileSync(path.join(A, 'logo.png'), p[boylar.indexOf(64)]);
}
// 0.9.145 · Android uyarlanır simge ön katmanı: yalnız halka, şeffaf zemin (zemin rengi mobil/app.json'da).
// Başlatıcı 108 dp'lik katmanın ortadaki 72 dp'sini maskeler, güvenli daire 66 dp: halka dış çapı 54 dp (0.5) olur, koyu çizimde 696/1024'tü.
{
  const k = (108 * 0.5) / 108 / (696 / 1024), svg = fs.readFileSync(path.join(A, 'ikon-koyu.svg'), 'utf8')
    .replace(/<rect [^>]*\/>/g, '')
    .replace(/(<svg[^>]*>)([\s\S]*)<\/svg>/, (m, a, ic) => `${a}<g transform="translate(512 512) scale(${k.toFixed(4)}) translate(-512 -512)">${ic}</g></svg>`);
  fs.writeFileSync(path.join(A, '..', 'mobil', 'assets', 'adaptive-icon.png'), ciz('uyarlanir', [1024], svg)[0]);
}
fs.rmSync(gecici, { recursive: true, force: true });
console.log('ikonlar tamam');
