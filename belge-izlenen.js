// Orvane 0.9.152 · İzlenen klasörler. YALNIZ BAKAR VE OKUR: izlenen klasörde taşıma, silme, adlandırma ya da yazma kodu yoktur.
// Yollar ve "son görülen dosyalar" yalnız bu bilgisayarın ayar dosyasında (userData); durum.json'a, buluta, telefona ve eşe gitmez.
const path = require('path');
const fs = require('fs');

const TUR = {
  bordro: /\.(pdf|jpe?g|png)$/i,
  dokum: /\.pdf$/i,
  fatura: /\.(pdf|jpe?g|png|bmp|webp)$/i,
  gorsel: /\.(jpe?g|png|gif|webp|bmp)$/i
};
const anahtar = d => d.ad + '|' + d.boyut + '|' + d.ts;

// ayarYolu: bu bilgisayardaki ayar dosyası · varsayilan: {tur: klasör} (yalnız varsayılanı olan türler)
function kur({ ayarYolu, varsayilan, izinli }) {
  const ayarDosya = () => (typeof ayarYolu === 'function' ? ayarYolu() : ayarYolu);
  const oku = () => { try { const j = JSON.parse(fs.readFileSync(ayarDosya(), 'utf8')); return j && typeof j === 'object' ? j : {}; } catch (e) { return {}; } };
  const yaz = j => fs.writeFileSync(ayarDosya(), JSON.stringify(j)); // yalnız programın kendi ayar dosyası
  // Görsel klasörü arayüzden gelir: yalnız ana süreçte onaylı olan kabul edilir
  const yolu = (j, tur, gorsel) => tur === 'gorsel' ? (gorsel && izinli && izinli(String(gorsel)) ? String(gorsel) : '') : (j.yol && j.yol[tur]) || varsayilan()[tur] || '';

  function dosyalar(dir, tur) {
    const L = [], derin = tur === 'gorsel' ? 2 : 0;
    const gez = (d, n, on) => {
      for (const f of fs.readdirSync(d, { withFileTypes: true })) {
        if (L.length >= 2000) return;
        if (f.isDirectory()) { if (n < derin) { try { gez(path.join(d, f.name), n + 1, on + f.name + '/'); } catch (e) {} } continue; }
        if (!f.isFile() || !TUR[tur].test(f.name) || /^[.~]/.test(f.name)) continue;
        try { const st = fs.statSync(path.join(d, f.name)); L.push({ ad: on + f.name, boyut: st.size, ts: Math.round(st.mtimeMs) }); } catch (e) {}
      }
    };
    gez(dir, 0, '');
    return L.sort((a, b) => b.ts - a.ts);
  }

  // Her türün durumu: secilmedi | yok (klasör bulunamadı) | bulundu. İlk bakışta (ya da yol değişince) var olanlar "görülmüş" sayılır.
  function liste(o) {
    const j = oku(), v = varsayilan(), out = [];
    j.gorulen = j.gorulen || {};
    for (const tur of Object.keys(TUR)) {
      const yol = yolu(j, tur, o && o.gorsel);
      const x = { tur, yol, varsayilan: v[tur] || '', ozel: !!(j.yol && j.yol[tur]), durum: 'secilmedi', yeni: [], ertelendi: false, bakilan: 0 };
      if (yol) {
        let L = null; try { L = dosyalar(yol, tur); } catch (e) { x.durum = 'yok'; }
        if (L) {
          x.durum = 'bulundu'; x.bakilan = Date.now();
          let g = j.gorulen[tur];
          if (!g || g.yol !== yol) g = j.gorulen[tur] = { yol, k: L.map(anahtar), sonra: [] };
          const gor = new Set(g.k), er = new Set(g.sonra || []);
          x.yeni = L.filter(d => !gor.has(anahtar(d)));
          x.ertelendi = !!x.yeni.length && x.yeni.every(d => er.has(anahtar(d)));
        }
      }
      out.push(x);
    }
    yaz(j);
    return { ok: true, turler: out };
  }
  function sec(tur, yol) { if (!TUR[tur] || tur === 'gorsel') return false; const j = oku(); j.yol = j.yol || {}; if (yol) j.yol[tur] = String(yol); else delete j.yol[tur]; yaz(j); return true; }
  // goruldu: İncele ile bakıldı · sonra: bildirim kapanır, listede kalır
  function isaretle(tur, adlar, sonra, gorsel) {
    if (!TUR[tur]) return false;
    const j = oku(), yol = yolu(j, tur, gorsel), g = j.gorulen && j.gorulen[tur]; if (!g || g.yol !== yol) return false;
    let L; try { L = dosyalar(yol, tur); } catch (e) { return false; }
    const k = L.filter(d => (adlar || []).indexOf(d.ad) >= 0).map(anahtar), alan = sonra ? 'sonra' : 'k';
    g[alan] = [...new Set((g[alan] || []).concat(k))].slice(-5000);
    yaz(j); return true;
  }
  // Okuma/kopyalama için dosyanın tam yolu: yalnız izlenen klasörün listesindeki bir ad kabul edilir
  function dosyaYolu(tur, ad, gorsel) {
    if (!TUR[tur]) return null;
    const yol = yolu(oku(), tur, gorsel); if (!yol) return null;
    let L; try { L = dosyalar(yol, tur); } catch (e) { return null; }
    return L.some(d => d.ad === ad) ? path.join(yol, ad) : null;
  }
  const klasor = (tur, gorsel) => TUR[tur] ? yolu(oku(), tur, gorsel) : '';
  return { liste, sec, isaretle, dosyaYolu, klasor };
}
module.exports = { kur, TUR };
