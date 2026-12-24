// Program ikonu önerileri: node tasarim/ikon-onerileri/uret2.js  (SVG + PNG + onizleme-2.png; programdaki ikona dokunmaz)
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const D = __dirname;
const TARAYICI = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ikon-'));
let sira = 0;
function cek(govde, w, h, hedef) {
  const n = ++sira, html = path.join(tmp, n + '.html');
  fs.writeFileSync(html, '<!DOCTYPE html><meta charset="utf-8"><body style="margin:0;overflow:hidden;background:transparent">' + govde);
  fs.rmSync(hedef, { force: true });
  spawnSync(TARAYICI, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', '--force-device-scale-factor=1', `--window-size=${w},${h}`, '--screenshot=' + hedef, 'file:///' + html.replace(/\\/g, '/'), '--user-data-dir=' + path.join(tmp, 'p' + n)], { timeout: 60000 });
  if (!fs.existsSync(hedef)) throw new Error('çizilemedi ' + hedef);
}
const svg = (ic, px) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="${px}" height="${px}" style="display:block">${ic}</svg>`;
const grad = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
const zemin = (id, a, b) => grad(id, a, b) + `<rect x="32" y="32" width="960" height="960" rx="224" fill="url(#${id})"/>`;

// 1) Halka: tek kalın "O", renk geçişli (Mac sadeliği)
function halka(kucuk) {
  const w = kucuk ? 170 : 150;
  return zemin('z4', '#2b2b33', '#121216') + `<defs><linearGradient id="h4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ee7ff"/><stop offset=".5" stop-color="#7a6cff"/><stop offset="1" stop-color="#ff6ab0"/></linearGradient></defs><circle cx="512" cy="512" r="${kucuk ? 270 : 260}" fill="none" stroke="url(#h4)" stroke-width="${w}"/>`;
}
// 2) Onay: açık halka ve onay işareti (günün işi tamam)
function onay(kucuk) {
  const w = kucuk ? 140 : 100;
  return zemin('z5', '#3ddc84', '#119a62') + `<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}">` +
    (kucuk ? '<path d="M232 528l190 190 370-400" stroke-width="160"/>' : '<path d="M770 415A275 275 0 1 1 620 265"/><path d="M370 500l135 135 285-320"/>') + '</g>';
}
// 3) Yörünge: çekirdek ve çevresinde dönen nokta (her şey tek merkezde)
function yorunge(kucuk) {
  const bg = zemin('z6', '#ff8a5c', '#e8456b');
  return bg + `<circle cx="512" cy="512" r="${kucuk ? 150 : 130}" fill="#fff"/><circle cx="512" cy="512" r="290" fill="none" stroke="#fff" stroke-width="${kucuk ? 96 : 56}"/>` +
    (kucuk ? '' : '<circle cx="717" cy="307" r="92" fill="#ffe27a" stroke="#f2685f" stroke-width="36"/>');
}

const oneriler = [['4-halka', 'Halka', halka], ['5-onay', 'Onay', onay], ['6-yorunge', 'Yörünge', yorunge]];
for (const [ad, , f] of oneriler) {
  fs.writeFileSync(path.join(D, ad + '.svg'), svg(f(false), 1024));
  fs.writeFileSync(path.join(D, ad + '-kucuk.svg'), svg(f(true), 1024)); // ≤32 px
  // Tarayıcı çok küçük pencere açamaz: canvas ile gerçek boyda çiz
  const boylar = [256, 48, 32, 16];
  const kaynak = boylar.map(n => 'data:image/svg+xml;base64,' + Buffer.from(svg(f(n <= 32), n)).toString('base64'));
  const out = path.join(tmp, ad + '.dom');
  const html = path.join(tmp, ad + '.html');
  fs.writeFileSync(html, `<!DOCTYPE html><body><script>Promise.all(${JSON.stringify(kaynak)}.map((s,i)=>new Promise(ok=>{const m=new Image;m.onload=()=>{const n=${JSON.stringify(boylar)}[i],c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(m,0,0,n,n);ok(c.toDataURL())};m.src=s}))).then(a=>document.body.textContent=a.join('|'))</script>`);
  const r = spawnSync(TARAYICI, ['--headless=new', '--disable-gpu', '--virtual-time-budget=5000', '--dump-dom', 'file:///' + html.replace(/\\/g, '/'), '--user-data-dir=' + path.join(tmp, 'd' + ad)], { timeout: 60000, maxBuffer: 1 << 26 });
  const veri = r.stdout.toString().match(/data:image\/png;base64,[A-Za-z0-9+/=]+/g);
  boylar.forEach((n, i) => fs.writeFileSync(path.join(D, `${ad}-${n}.png`), Buffer.from(veri[i].split(',')[1], 'base64')));
}
// Önizleme: bugünkü ikon .ico içindeki gerçek boylardan
const ico = fs.readFileSync(path.join(D, '..', '..', 'assets', 'icon.ico'));
const bugun = {};
for (let i = 0; i < ico.readUInt16LE(4); i++) {
  const o = 6 + 16 * i, n = ico[o] || 256, len = ico.readUInt32LE(o + 8), ofs = ico.readUInt32LE(o + 12);
  bugun[n] = ico.subarray(ofs, ofs + len);
}
const uri = b => 'data:image/png;base64,' + b.toString('base64');
const hepsi = [['Bugünkü', n => uri(bugun[n])], ...oneriler.map(([ad, isim]) => [isim, n => uri(fs.readFileSync(path.join(D, `${ad}-${n}.png`)))])];
const img = (s, n, goster = n) => `<img src="${s}" width="${goster}" height="${goster}" style="image-rendering:${goster === n ? 'auto' : 'pixelated'}">`;
const serit_ = (bg, fg, ad) => `<div style="background:${bg};color:${fg};padding:16px 20px"><div style="font-weight:600;margin-bottom:12px">${ad}</div><div style="display:flex">` +
  hepsi.map(([isim, p]) => `<div style="width:270px"><div style="margin-bottom:10px">${isim}</div><div style="display:flex;gap:18px;align-items:center;height:56px">${img(p(48), 48)}${img(p(32), 32)}${img(p(16), 16)}${img(p(16), 16, 64)}</div></div>`).join('') + '</div></div>';
const buyuk = '<div style="display:flex;padding:20px;background:#8e8e93">' + hepsi.map(([isim, p]) => `<div style="width:270px">${img(p(256), 256, 256)}</div>`).join('') + '</div>';
cek(`<div style="font:14px Segoe UI;width:1120px">${buyuk}${serit_('#eef0f4', '#111', 'Açık görev çubuğu — 48 · 32 · 16 px gerçek boy · 16 px büyütülmüş')}${serit_('#1f1f22', '#eee', 'Koyu görev çubuğu')}</div>`, 1120, 590, path.join(D, 'onizleme-2.png'));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('tamam');
