// Orvane 0.9.53 · Şifre kasası: parola gücü tahmini. Hem ana süreç (kasa.js, kayıt sağlığı) hem arayüz (canlı gösterge) aynı hesabı kullanır.
// Yalnız yerelde hesaplanır; parola hiçbir yere gönderilmez. Tahmin kabadır: karakter çeşidi × uzunluk, tekrar/dizi/yaygın parola cezası.
(function (kok) {
  var YAYGIN = ['123456', '1234567', '12345678', '123456789', '1234567890', '111111', '000000', 'password', 'parola', 'sifre', 'şifre', 'qwerty', 'qwerty123', 'abc123',
    'iloveyou', 'admin', 'asdasd', 'qwe123', 'galatasaray', 'fenerbahce', 'besiktas', 'trabzonspor', 'istanbul', 'ankara', 'turkiye', 'türkiye'];
  var DIZI = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  var G = {};
  G.AD = ['Çok zayıf', 'Zayıf', 'Orta', 'Güçlü', 'Çok güçlü'];
  G.hesap = function (p) {
    p = String(p == null ? '' : p);
    if (!p) return { seviye: 0, bit: 0, ad: G.AD[0] };
    var k = p.toLowerCase(), c = 0;
    if (/[a-zçğıöşü]/.test(p)) c += 26;
    if (/[A-ZÇĞİÖŞÜ]/.test(p)) c += 26;
    if (/[0-9]/.test(p)) c += 10;
    if (/[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(p)) c += 33;
    var bit = p.length * Math.log2(Math.max(c, 2));
    var tek = {}; for (var i = 0; i < p.length; i++) tek[p[i]] = 1;
    var uniq = Object.keys(tek).length;
    if (uniq <= p.length / 3) bit *= 0.4; else if (uniq <= p.length / 2) bit *= 0.65;
    for (var d = 0; d < DIZI.length; d++) for (var j = 0; j + 4 <= k.length; j++) { var s = k.slice(j, j + 4); if (DIZI[d].indexOf(s) >= 0 || DIZI[d].split('').reverse().join('').indexOf(s) >= 0) { bit *= 0.75; d = DIZI.length; break; } }
    var cekirdek = k.replace(/[^a-zçğıöşü0-9]/g, '').replace(/\d+$/, '');
    if (YAYGIN.indexOf(k) >= 0 || YAYGIN.indexOf(cekirdek) >= 0) bit = Math.min(bit, 10);
    bit = Math.round(bit);
    var sv = bit < 28 ? 0 : bit < 36 ? 1 : bit < 60 ? 2 : bit < 80 ? 3 : 4;
    return { seviye: sv, bit: bit, ad: G.AD[sv] };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = G; else kok.KSG = G;
})(this);
