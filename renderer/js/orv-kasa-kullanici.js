// Orvane 0.9.57 · Şifre kasası: kullanıcı adı / e-posta filtresi. Arayüz ve test aynı hesabı kullanır.
// Yalnız listede zaten bulunan meta (kullanıcı adı, kaynak) kullanılır; parola bu dosyaya hiç gelmez.
(function (kok) {
  var U = {};
  // Büyük/küçük harf ve baştaki/sondaki boşluk farkı aynı ad sayılır
  U.anahtar = function (k) { return String(k == null ? '' : k).trim().toLowerCase(); }; // e-posta/kullanıcı adı ASCII ağırlıklı: Türkçe I→ı dönüşümü yapılmaz
  // Seçili kaynaktaki (boşsa tümü) silinmemiş kayıtlardan ad listesi: [{anahtar, ad, sayi}]
  U.liste = function (kayitlar, kaynak) {
    var m = {}, L = [];
    (kayitlar || []).forEach(function (x) {
      if (!x || x.silindi) return;
      if (kaynak && (x.kaynak || 'Elle') !== kaynak) return;
      var a = U.anahtar(x.kullanici);
      if (!m[a]) { m[a] = { anahtar: a, ad: String(x.kullanici == null ? '' : x.kullanici).trim(), sayi: 0 }; L.push(m[a]); }
      m[a].sayi++;
    });
    return L.sort(function (p, q) { return (p.anahtar === '') - (q.anahtar === '') || p.ad.localeCompare(q.ad, 'tr'); });
  };
  U.eslesir = function (x, secili) { return secili == null || U.anahtar(x && x.kullanici) === secili; };
  U.ara = function (liste, q) { q = U.anahtar(q); return q ? liste.filter(function (o) { return o.anahtar.indexOf(q) >= 0; }) : liste; };
  // Kaynak değişince seçili ad o kaynakta yoksa filtre kalkar (null döner)
  U.gecerli = function (kayitlar, kaynak, secili) { return secili == null || U.liste(kayitlar, kaynak).some(function (o) { return o.anahtar === secili; }) ? secili : null; };
  if (typeof module !== 'undefined' && module.exports) module.exports = U; else kok.KSK = U;
})(this);
