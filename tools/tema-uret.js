// Orvane tema üreticisi (0.9.85). Tek kaynak: tasarim/temalar/*.json  (arsiv/ altı dahil).
//   npm run tema            → renderer/tema.uretilen.css + mobil/src/veri/tema.json üretir
//   npm run tema -- --kontrol → yazmaz; çıktılar kaynakla aynı mı (drift) ve şema doğru mu bakar
// Kurallar: tema kimliği (id) değişmez; tema silinmez, eskisi arsiv/ altına taşınır; yeni tema = yeni dosya.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const KAYNAK = path.join(R, 'tasarim', 'temalar');
const CSS_CIKTI = path.join(R, 'renderer', 'tema.uretilen.css');
const TEL_CIKTI = path.join(R, 'mobil', 'src', 'veri', 'tema.json');
const ZORUNLU = ['id', 'ad', 'aile', 'mod', 'surum', 'arsiv', 'renk', 'yaricap'];

const oku = f => JSON.parse(fs.readFileSync(f, 'utf8'));
function dosyalar() {
  const liste = [];
  for (const d of [KAYNAK, path.join(KAYNAK, 'arsiv')]) {
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).sort()) if (f.endsWith('.json')) liste.push(path.join(d, f));
  }
  return liste;
}

// ---- kontrast (WCAG) ----
function rgb(c) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(c || '').trim());
  return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null;
}
function lum(c) {
  const k = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
}
function kontrast(a, b) {
  const A = rgb(a), B = rgb(b);
  if (!A || !B) return null; // rgba vb. ölçülemez: atla
  const x = lum(A), y = lum(B);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function yukle() {
  const hata = [], temalar = [];
  let vurgu = null, olcu = null;
  for (const f of dosyalar()) {
    let j;
    try { j = oku(f); } catch (e) { hata.push(path.basename(f) + ': JSON okunamadı'); continue; }
    if (j.id === 'vurgu') { vurgu = j; continue; }
    if (j.id === 'olcu') { olcu = j; continue; } // 0.9.137: yazı/boşluk ölçeği
    const eksik = ZORUNLU.filter(k => j[k] === undefined);
    if (eksik.length) hata.push(path.basename(f) + ': eksik anahtar ' + eksik.join(','));
    if (temalar.some(t => t.id === j.id)) hata.push(path.basename(f) + ': kimlik tekrar ' + j.id);
    if (j.renk && j.renk.yazi && j.renk.zemin) {
      const k = kontrast(j.renk.yazi, j.renk.zemin);
      if (k !== null && k < 4.5) hata.push(path.basename(f) + ': yazı/zemin kontrastı ' + k.toFixed(2) + ' < 4.5');
    }
    if (j.mobil) {
      const m = j.mobil, ek = ['renk', 'yaricap', 'leke', 'efekt'].filter(k => m[k] === undefined);
      if (ek.length) hata.push(path.basename(f) + ': mobil eksik ' + ek.join(','));
      if (!Array.isArray(m.leke) || m.leke.length !== 4) hata.push(path.basename(f) + ': mobil.leke 4 renk olmalı');
      const k2 = m.renk && kontrast(m.renk.yazi, m.renk.zemin);
      if (k2 !== null && k2 !== undefined && k2 < 4.5) hata.push(path.basename(f) + ': mobil yazı/zemin kontrastı ' + k2.toFixed(2));
    }
    temalar.push(j);
  }
  if (!vurgu) hata.push('vurgu.json yok');
  else for (const k of vurgu.sira || []) {
    const v = vurgu.renkler[k];
    if (!v || !rgb(v.acc) || !rgb(v.acc2)) hata.push('vurgu ' + k + ': acc/acc2 geçersiz');
    if (v && !(kontrast(v.dugme, '#ffffff') >= 4.5)) hata.push('vurgu ' + k + ': düğme zemini beyaz yazıyla 4.5 altı');
    if (v && (!rgb(v.vurguAcik) || !rgb(v.vurguKoyu))) hata.push('vurgu ' + k + ': vurguAcik/vurguKoyu geçersiz');
  }
  if (!olcu) hata.push('olcu.json yok');
  else for (const [k, v] of Object.entries(olcu.yazi)) if (!(parseFloat(v) >= 12)) hata.push('olcu yazi.' + k + ': 12 px altı');
  return { hata, temalar, vurgu, olcu };
}

// ---- masaüstü CSS: yalnız vurgu değişkenleri (görünüm bugünküyle aynı) ----
function macCss(t) {
  const r = t.renk, y = t.yaricap, g = t.golge, b = t.bulanik, h = t.hareket;
  return ['html[data-gorunum="' + t.id + '"]{color-scheme:' + (t.mod === 'acik' ? 'light' : 'dark') + ';--zemin:' + r.zemin + ';--yazi:' + r.yazi + ';--yazi2:' + r.yazi2 + ';--yazi3:' + (r.yazi3 || r.yazi2) + ';',
    '--cam:' + r.yuzey + ';--cam-kenar:' + r.kenar + ';--cam-bulanik:' + b.yuzey + 'px;--mac-doygun:' + b.doygunluk + ';--cam-golge:' + g.panel + ';--mac-golge-kart:' + g.kart + ';',
    '--r-kart:' + y.kart + 'px;--r-panel:' + y.panel + 'px;--r-dugme:' + y.dugme + 'px;--mac-dugme:var(--g-dugme);--mac-zemin-img:' + (r.zeminGradyan || 'none') + ';',
    '--t-kisa:' + h.kisaMs + 'ms;--t-orta:' + h.ortaMs + 'ms;--t-uzun:' + h.uzunMs + 'ms;--ease-mac:' + h.egri + ';',
    // 0.9.137: görünüm belirteçleri (orv-gorunum.css). Kart/yazı/çizgi renk'ten, gerisi temanın 'belirtec' alanından; k1..k7 grafik renkleri
    '--g-kart:' + r.yuzey + ';--g-cizgi:' + r.kenar + ';--g-yazi:' + r.yazi + ';--g-yazi2:' + r.yazi2 + ';--g-golge:' + g.kart + ';--g-zemin:' + (r.zeminGradyan && r.zeminGradyan !== 'none' ? r.zeminGradyan + ',' : '') + r.zemin + ';',
    Object.entries(t.belirtec || {}).map(([k, v]) => (/^k\d$/.test(k) ? '--' : '--g-') + k + ':' + v).join(';') + '}'].join('\n');
}
function olcuCss(o) {
  return ':root{' + Object.entries(o.yazi).map(([k, v]) => '--y-' + k + ':' + v).join(';') + ';' + o.bosluk.map((v, i) => '--a' + (i + 1) + ':' + v).join(';') + ';--r-ic2:' + o.yaricapIc + ';--h-kisa:' + o.hareket.kisa + ';--h-orta:' + o.hareket.orta + ';--h-egri:' + o.hareket.egri + '}';
}
function cssUret(vurgu, temalar, olcu) {
  const sat = [];
  sat.push('/* Otomatik üretilir: npm run tema (tools/tema-uret.js). Elle değiştirme; kaynak tasarim/temalar/vurgu.json */');
  sat.push('/* Ölçü (tasarim/temalar/olcu.json) */', olcuCss(olcu));
  for (const k of vurgu.sira) {
    const v = vurgu.renkler[k];
    sat.push(':root[data-tema="' + k + '"]{--acc:' + v.acc + ';--acc2:' + v.acc2 + ';--g-dugme:' + v.dugme + ';--g-vurgu:' + v.vurguAcik + '}');
    sat.push(':root[data-gorunum$="koyu"][data-tema="' + k + '"]{--g-vurgu:' + v.vurguKoyu + '}');
  }
  for (const t of temalar || []) if (t.aile === 'mac') sat.push('/* ' + t.ad + ' (tasarim/temalar/' + t.id + '.json) */', macCss(t));
  return sat.join('\n') + '\n';
}

// ---- telefon tema.json: eski ortak dosya biçimi (taban + vurgu birleşimi) ----
function telefonUret(temalar, vurgu, olcu) {
  const taban = temalar.find(t => t.id === 'taban');
  const { id, ad, aile, mod, surum, arsiv, not, ...eski } = taban;
  const cikti = {
    not: 'Otomatik üretilir (npm run tema, tools/tema-uret.js). Kaynak: tasarim/temalar/*.json. Elle değiştirme.',
    ...eski,
    vurgu: { varsayilan: vurgu.varsayilan, degisken: vurgu.degisken },
    temalar: Object.fromEntries(Object.entries(vurgu.renkler).map(([k, v]) => [k, { ad: v.ad, acc: v.acc, acc2: v.acc2, dugme: v.dugme, vurguAcik: v.vurguAcik, vurguKoyu: v.vurguKoyu }])),
    // 0.9.146: masaüstünün ölçü ve görünüm belirteçleri (yalnız renk olanlar; gölge ve gradyan telefonda kullanılmaz)
    olcu: { yazi: olcu.yazi, bosluk: olcu.bosluk },
    sira: vurgu.sira,
    // 0.9.86: telefon Mac temaları (mod, renk, yaricap, leke, efekt); yalnız aile 'mac' olanlar
    mobilTemalar: Object.fromEntries(temalar.filter(t => t.mobil).map(t => [t.id, { ad: t.ad, mod: t.mod, renk: t.mobil.renk, yaricap: t.mobil.yaricap, leke: t.mobil.leke, efekt: t.mobil.efekt || 'sade', belirtec: Object.fromEntries(Object.entries(t.belirtec || {}).filter(([, v]) => /^(#|rgba?\()/.test(v))) }])),
    katalog: temalar.filter(t => t.aile !== 'taban').map(t => ({ id: t.id, ad: t.ad, aile: t.aile, mod: t.mod, arsiv: !!t.arsiv, surum: t.surum }))
  };
  return JSON.stringify(cikti, null, 1) + '\n';
}

function main() {
  const kontrolMu = process.argv.includes('--kontrol');
  const { hata, temalar, vurgu, olcu } = yukle();
  if (hata.length) { console.error('TEMA HATA:\n - ' + hata.join('\n - ')); process.exit(1); }
  const css = cssUret(vurgu, temalar, olcu), tel = telefonUret(temalar, vurgu, olcu);
  const bak = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : null;
  if (kontrolMu) {
    const sap = [];
    if (bak(CSS_CIKTI) !== css) sap.push('renderer/tema.uretilen.css kaynaktan farklı');
    if (bak(TEL_CIKTI) !== tel) sap.push('mobil/src/veri/tema.json kaynaktan farklı');
    if (sap.length) { console.error('TEMA DRIFT: ' + sap.join('; ') + ' → npm run tema'); process.exit(1); }
    const kk = require('./tema-kontrast.js').ölc().filter(x => x.k < x.esik && !x.bilgi); // 0.9.113: 6 Mac temasında yazı/zemin WCAG AA (yazı, yazı2, yazı3 ve düğme; zemin lekeleri ve yüzey dahil)
    if (kk.length) { console.error('TEMA KONTRAST (AA altı): ' + kk.map(x => x.tema + ' ' + x.ne + ' ' + x.renk + ' ' + x.k.toFixed(2) + '<' + x.esik).join('; ')); process.exit(1); }
    console.log('tema: kaynak ve çıktılar aynı (' + temalar.length + ' tema, ' + vurgu.sira.length + ' vurgu)');
    return;
  }
  fs.mkdirSync(path.dirname(TEL_CIKTI), { recursive: true });
  fs.writeFileSync(CSS_CIKTI, css);
  fs.writeFileSync(TEL_CIKTI, tel);
  console.log('tema üretildi: ' + temalar.length + ' tema, ' + vurgu.sira.length + ' vurgu');
}
main();
