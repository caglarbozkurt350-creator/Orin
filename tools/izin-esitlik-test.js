// Orvane 0.9.67 · Yıllık izin Cumartesi kuralı: masaüstü (renderer/js/orv-izin-cumartesi.js) ve telefon (mobil/src/lib/izinCumartesi.ts) kopyaları aynı sonucu vermeli.
// Çalıştırma: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tools/izin-esitlik-test.js` (Node 22.18+ .ts'yi doğrudan çalıştırır). Yalnız uydurma tarihler, veri yok.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { pathToFileURL } = require('url');
(async () => {
  const T = await import(pathToFileURL(path.join(__dirname, '..', 'mobil', 'src', 'lib', 'izinCumartesi.ts')).href);
  const sb = { window: {}, Date, Object, String, Math }; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'renderer', 'js', 'orv-izin-cumartesi.js'), 'utf8'), sb);
  const D = sb.window.IZC; if (!D) { console.log('FAIL masaüstü IZC yok'); process.exit(1); }
  const tm = T.tatilDegeri, vaka = [
    ['Cuma izni', ['2026-6-5']], ['Pazartesi izni', ['2026-6-8']], ['Cuma+Pazartesi bitişik hafta sonu', ['2026-6-5', '2026-6-8']],
    ['Salı-Çarşamba (bağlama yok)', ['2026-6-9', '2026-6-10']], ['Resmî tatil Cuma + öncesi izin', ['2026-10-28', '2026-10-27', '2026-10-30']],
    ['Arife Cuma', ['2026-5-26', '2026-5-25']], ['Tekrarlı gün', ['2026-6-5', '2026-6-5']], ['Hafta sonu günü verilirse yok sayılır', ['2026-6-6', '2026-6-7', '2026-6-9']]];
  let hata = 0;
  for (const bk of [null, 0, 1, 3]) for (const [ad, g] of vaka) {
    const a = D.dusum(g, tm, bk), b = T.cumartesiDusum(g, tm, bk);
    const sa = JSON.stringify(a.sira.map(x => [x.k, x.tur, !!x.dustu])), sb2 = JSON.stringify(b.sira.map(x => [x.k, x.tur, !!x.dustu]));
    if (a.toplam !== b.toplam || sa !== sb2) { hata++; console.log('FAIL', ad, 'bakiye=' + bk, a.toplam, b.toplam, sa, sb2); }
  }
  console.log(hata ? 'Toplam FAIL ' + hata : 'Izin kuralı masaüstü/telefon eşit (' + vaka.length * 4 + ' durum)');
  process.exit(hata ? 1 : 0);
})();
