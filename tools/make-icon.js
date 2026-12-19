// Orvane 0.9.118 · Uygulama simgeleri yeni amblemden (renderer/js/orv-amblem.js) üretilir:  node tools/make-icon.js
//  assets/icon.png (512), assets/logo.png (64), assets/icon.ico (16–256; ≤32 px sade "O" küçük sürümü), assets/amblem-suslu.svg, assets/amblem-sade.svg
//  Çizim için bilgisayardaki Chrome ya da Edge (başsız, saydam zemin) kullanılır; ek paket gerekmez. Eski kaynak (assets/kaynak-ikon.jpg) silinmez, artık kullanılmaz.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const AMB = require('../renderer/js/orv-amblem.js');
const A = path.join(__dirname, '..', 'assets');
const TARAYICI = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if (!TARAYICI) { console.error('Chrome ya da Edge bulunamadı'); process.exit(1); }
const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-ikon-'));
function yaz(px, v) {
  const html = path.join(gecici, v + px + '.html'), png = path.join(gecici, v + px + '.png');
  fs.writeFileSync(html, '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:transparent;overflow:hidden">' + AMB.svg(v, px, '', true) + '</body></html>');
  const r = spawnSync(TARAYICI, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', '--force-device-scale-factor=1', '--window-size=' + px + ',' + px, '--screenshot=' + png, 'file:///' + html.replace(/\\/g, '/'), '--user-data-dir=' + path.join(gecici, 'p' + v + px)], { timeout: 60000 });
  if (!fs.existsSync(png)) throw new Error('çizilemedi ' + px + ': ' + (r.stderr || '').toString().slice(0, 200));
  return fs.readFileSync(png);
}
fs.writeFileSync(path.join(A, 'amblem-suslu.svg'), AMB.svg('suslu', 1024, '', true).replace(/ class="[^"]*"/g, ''));
fs.writeFileSync(path.join(A, 'amblem-sade.svg'), AMB.svg('sade', 1024, '', true).replace(/ class="[^"]*"/g, ''));
fs.writeFileSync(path.join(A, 'icon.png'), yaz(512, 'suslu'));
fs.writeFileSync(path.join(A, 'logo.png'), yaz(64, 'suslu'));
const boyutlar = [16, 24, 32, 48, 64, 128, 256], pngler = boyutlar.map(n => yaz(n, 'suslu'));
const baslik = Buffer.alloc(6 + 16 * boyutlar.length);
baslik.writeUInt16LE(1, 2); baslik.writeUInt16LE(boyutlar.length, 4);
let ofs = baslik.length;
boyutlar.forEach((n, i) => {
  const o = 6 + 16 * i;
  baslik[o] = n === 256 ? 0 : n; baslik[o + 1] = n === 256 ? 0 : n;
  baslik.writeUInt16LE(1, o + 4); baslik.writeUInt16LE(32, o + 6);
  baslik.writeUInt32LE(pngler[i].length, o + 8); baslik.writeUInt32LE(ofs, o + 12);
  ofs += pngler[i].length;
});
fs.writeFileSync(path.join(A, 'icon.ico'), Buffer.concat([baslik, ...pngler]));
fs.rmSync(gecici, { recursive: true, force: true });
console.log('ikonlar tamam');
