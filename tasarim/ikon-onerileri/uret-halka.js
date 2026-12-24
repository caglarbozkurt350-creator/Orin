// Program ikonu önerileri: node tasarim/ikon-onerileri/uret-halka.js  (SVG + PNG + onizleme-halka.png; programdaki ikona dokunmaz)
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

// Halka sürümleri. Kesintisiz renk geçişi: halka küçük yaylarla boyanır
const RENK = [[94,231,255],[122,108,255],[255,106,176],[255,184,107],[94,231,255]];
const ton = t => { const x = t * (RENK.length - 1), i = Math.min(RENK.length - 2, Math.floor(x)), f = x - i; return `rgb(${RENK[i].map((v, k) => Math.round(v + (RENK[i + 1][k] - v) * f))})`; };
const nk = (r, a) => `${(512 + r * Math.sin(a)).toFixed(1)} ${(512 - r * Math.cos(a)).toFixed(1)}`;
function donen(r, w) {
  let s = '';
  for (let i = 0; i < 180; i++) { const a = i / 180 * 2 * Math.PI, b = (i + 1.6) / 180 * 2 * Math.PI; s += `<path d="M${nk(r, a)}A${r} ${r} 0 0 1 ${nk(r, b)}" fill="none" stroke="${ton(i / 180)}" stroke-width="${w}"/>`; }
  return s;
}
const koyu = id => zemin(id, '#2f2f39', '#121216') + '<rect x="44" y="44" width="936" height="936" rx="212" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="24"/>';
// A) Canlı: daha kalın, dört renk halka boyunca döner
function canli(k) { return koyu('a') + donen(k ? 285 : 258, k ? 170 : 180); }
// B) Cam: hacimli halka (gölge + üstte ışık)
function cam(k) {
  const w = k ? 170 : 180;
  if (k) return koyu('b') + donen(285, w);
  return koyu('b') + `<defs><filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="28"/></filter><linearGradient id="is" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><circle cx="512" cy="548" r="258" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="${w}" filter="url(#bl)"/>` +
    donen(258, w) + `<circle cx="512" cy="512" r="258" fill="none" stroke="url(#is)" stroke-width="${w - 36}" opacity=".55"/>`;
}
// C) Açık: beyaz zemin
function acik(k) { return zemin('c', '#ffffff', '#e6e7ee') + '<rect x="44" y="44" width="936" height="936" rx="212" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="24"/>' + donen(k ? 285 : 258, k ? 170 : 180); }
// D) Dilim: dört bölüm = tek programda çok iş
function dilim(k) {
  const r = 265, w = k ? 180 : 140, bos = k ? 0 : .36;
  return koyu('d') + ['#5ee7ff', '#7a6cff', '#ff6ab0', '#ffb86b'].map((c, i) => { const a = i * Math.PI / 2 + bos / 2, b = (i + 1) * Math.PI / 2 - bos / 2; return `<path d="M${nk(r, a)}A${r} ${r} 0 0 1 ${nk(r, b)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${k ? 'butt' : 'round'}"/>`; }).join('');
}

const oneriler = [['halka-a-canli', 'A · Canlı', canli], ['halka-b-cam', 'B · Cam', cam], ['halka-c-acik', 'C · Açık', acik], ['halka-d-dilim', 'D · Dilim', dilim]];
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
const hepsi = [['Halka (ilk)', n => uri(fs.readFileSync(path.join(D, '4-halka-'+n+'.png')))], ...oneriler.map(([ad, isim]) => [isim, n => uri(fs.readFileSync(path.join(D, `${ad}-${n}.png`)))])];
const img = (s, n, goster = n) => `<img src="${s}" width="${goster}" height="${goster}" style="image-rendering:${goster === n ? 'auto' : 'pixelated'}">`;
const serit_ = (bg, fg, ad) => `<div style="background:${bg};color:${fg};padding:16px 20px"><div style="font-weight:600;margin-bottom:12px">${ad}</div><div style="display:flex">` +
  hepsi.map(([isim, p]) => `<div style="width:270px"><div style="margin-bottom:10px">${isim}</div><div style="display:flex;gap:18px;align-items:center;height:56px">${img(p(48), 48)}${img(p(32), 32)}${img(p(16), 16)}${img(p(16), 16, 64)}</div></div>`).join('') + '</div></div>';
const buyuk = '<div style="display:flex;padding:20px;background:#8e8e93">' + hepsi.map(([isim, p]) => `<div style="width:270px">${img(p(256), 256, 256)}</div>`).join('') + '</div>';
cek(`<div style="font:14px Segoe UI;width:1390px">${buyuk}${serit_('#eef0f4', '#111', 'Açık görev çubuğu — 48 · 32 · 16 px gerçek boy · 16 px büyütülmüş')}${serit_('#1f1f22', '#eee', 'Koyu görev çubuğu')}</div>`, 1390, 590, path.join(D, 'onizleme-halka.png'));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('tamam');
