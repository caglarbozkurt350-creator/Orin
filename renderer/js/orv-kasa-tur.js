// Orvane 0.9.60 · Şifre kasası kayıt türleri (masaüstü kasa.js + arayüz; telefon aynı tabloyu mobil/src/kasa/tur.ts içinde taşır).
// Eski kayıtlar bozulmaz: tür yoksa ya da eski "parola" ise "web" sayılır. "api" özel davranır (son kullanma, ortam; zayıf/tekrar/CSV çakışma sayımına girmez).
(function (kok) {
  'use strict';
  var T = {};
  // yol: 24x24 çizgi simgesi (stroke), ad: etiket, adres: adres kutusunun adı, ac: "Aç" düğmesi etiketi
  T.LISTE = [
    { id: 'web', ad: 'Web sitesi', adres: 'Web adresi', ac: 'Siteyi aç', yol: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>' },
    { id: 'uygulama', ad: 'Uygulama / Program', adres: 'Program yolu ya da web adresi', ac: 'Programı aç', yol: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01"/>' },
    { id: 'eposta', ad: 'E-posta', adres: 'Web adresi', ac: 'Siteyi aç', yol: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>' },
    { id: 'banka', ad: 'Banka / Finans', adres: 'Web adresi', ac: 'Siteyi aç', yol: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>' },
    { id: 'wifi', ad: 'Wi-Fi', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01"/>' },
    { id: 'sunucu', ad: 'Sunucu / SSH', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>' },
    { id: 'veritabani', ad: 'Veritabanı', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>' },
    { id: 'lisans', ad: 'Yazılım lisansı', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4"/>' },
    { id: 'not', ad: 'Güvenli not', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/>' },
    { id: 'api', ad: 'API anahtarı', adres: 'Servis adresi', ac: 'Servisi aç', yol: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/>' }
  ];
  T.IDS = T.LISTE.map(function (x) { return x.id; });
  /** Bilinmeyen / eski ("parola") / boş tür → "web" */
  T.norm = function (t) { return T.IDS.indexOf(t) >= 0 ? t : 'web'; };
  T.bul = function (t) { t = T.norm(t); for (var i = 0; i < T.LISTE.length; i++) if (T.LISTE[i].id === t) return T.LISTE[i]; return T.LISTE[0]; };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else kok.KST = T;
})(this);
