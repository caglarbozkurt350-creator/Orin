// Orvane · ana süreç güvenlik denetimleri (electron'a bağımlı değil; tools/guvenlik-test.js dener)
'use strict';
const fs = require('fs'), path = require('path');
const { fileURLToPath } = require('url');

const kucuk = p => process.platform === 'win32' ? p.toLowerCase() : p;
const unc = p => /^[\\/]{2}/.test(p);
const gercek = p => { try { return fs.realpathSync(p); } catch (e) { return path.resolve(p); } };
const altinda = (p, kok) => { const a = kucuk(p), k = kucuk(kok).replace(/[\\/]+$/, ''); return a === k || a.startsWith(k + path.sep); };

// Uygulamanın açtırabileceği dosya türleri (klasörler serbest)
const AC_UZANTI = /\.(jpe?g|png|webp|gif|bmp|pdf|txt|csv|xlsx?|docx?|pptx?|json|md)$/i;
// p izinli köklerden birinin altındaki klasör ya da izinli türde dosya mı? UNC ve göreli yol reddedilir.
function acilabilir(p, kokler) {
  if (typeof p !== 'string' || !p || p.includes('\0') || unc(p) || !path.isAbsolute(p)) return false;
  let st; try { st = fs.statSync(p); } catch (e) { return false; }
  const g = gercek(p);
  if (unc(g) || !kokler.filter(Boolean).some(k => altinda(g, gercek(k)))) return false;
  return st.isDirectory() || AC_UZANTI.test(g);
}

// Onaylı klasörler ana süreçte tutulur (klasorler.json); ekran kendi başına klasör ekleyemez.
// dosya: kayıt yolu · tohum(): ilk açılışta var olan ayarlı klasörler
function klasorDeposu(dosya, tohum) {
  let L = null;
  const yaz = () => { try { fs.mkdirSync(path.dirname(dosya), { recursive: true }); fs.writeFileSync(dosya, JSON.stringify(L)); } catch (e) { /* bellekte kalır */ } };
  const oku = () => {
    if (L) return L;
    try { const a = JSON.parse(fs.readFileSync(dosya, 'utf8')); if (Array.isArray(a)) return (L = a.filter(x => typeof x === 'string' && x)); } catch (e) { /* ilk açılış */ }
    L = (tohum() || []).filter(x => typeof x === 'string' && x && path.isAbsolute(x)).map(x => path.resolve(x)); yaz(); return L;
  };
  return {
    liste: oku,
    onayli: d => typeof d === 'string' && !!d && oku().some(x => kucuk(x) === kucuk(path.resolve(d))),
    ekle: d => { if (typeof d !== 'string' || !d || !path.isAbsolute(d)) return; oku(); if (!L.some(x => kucuk(x) === kucuk(path.resolve(d)))) { L.push(path.resolve(d)); yaz(); } }
  };
}
// Not dosyası adı: yalnız klasörün içindeki düz bir .txt
const notAdi = f => typeof f === 'string' && /^[^\\/:*?"<>|\0]+\.txt$/i.test(f) && path.basename(f) === f;

// IPC göndereni uygulamanın kendi renderer sayfası mı?
function kendiSayfa(url, kok) {
  try { return /^file:\/\/\//i.test(String(url)) && altinda(path.resolve(fileURLToPath(String(url).split(/[?#]/)[0])), path.join(kok, 'renderer')); } catch (e) { return false; }
}
// Mikrofon dışındaki izinler: yalnız uygulamanın kullandıkları, yalnız kendi sayfalarında
const IZINLER = ['notifications', 'clipboard-sanitized-write'];
// (Electron bazı denetimlerde yalnız 'file:///' kökenini verir; gezinme kilitli olduğu için bu kendi sayfamızdır)
const izinVer = (izin, url, kok) => IZINLER.includes(izin) && (url === 'file:///' || kendiSayfa(url, kok));

module.exports = { acilabilir, klasorDeposu, notAdi, kendiSayfa, izinVer, AC_UZANTI };
