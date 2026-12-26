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
  // 0.9.63 · Platform: türden ayrı. İnternet / Android uygulaması / Masaüstü uygulaması. Renkler: Güncel yeşiliyle karışmasın diye Android amber.
  T.PLAT = [
    { id: 'web', ad: 'İnternet', renk: '#5aa9ff', ac: 'Siteyi aç', yol: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>' },
    { id: 'android', ad: 'Android uygulaması', renk: '#ffb020', ac: 'Uygulamayı aç', yol: '<path d="M5 17V11a7 7 0 0114 0v6a1 1 0 01-1 1H6a1 1 0 01-1-1zM8 5L6.5 3M16 5l1.5-2M9.5 11h.01M14.5 11h.01"/>' },
    { id: 'masaustu', ad: 'Masaüstü uygulaması', renk: '#b18cff', ac: 'Programı aç', yol: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>' }
  ];
  /** Platform görünen türler (Wi-Fi, SSH, not vb. platformsuzdur) */
  T.PLATLI = ['web', 'uygulama', 'eposta', 'banka', 'api'];
  T.platVar = function (tur) { return T.PLATLI.indexOf(T.norm(tur)) >= 0; };
  T.platNorm = function (p) { return p === 'android' || p === 'masaustu' || p === 'web' ? p : ''; };
  T.platBul = function (p) { p = T.platNorm(p) || 'web'; for (var i = 0; i < T.PLAT.length; i++) if (T.PLAT[i].id === p) return T.PLAT[i]; return T.PLAT[0]; };
  /** Android paket adı: Google CSV "android://HASH@com.firma.uygulama/" */
  T.androidPaket = function (u) { var m = /^android:\/\/[^@\s]*@([A-Za-z0-9._]+)\/?$/i.exec(String(u || '').trim()); return m ? m[1] : ''; };
  /** Paket adından okunur ad: com.instagram.android → Instagram (en azından paket adı döner) */
  T.androidAd = function (paket) {
    var p = String(paket || '').split('.').filter(Boolean); if (!p.length) return '';
    if (p.length > 1 && /^(com|org|net|io|app|de|tr|co|me|uk|ru|fr)$/i.test(p[0])) p = p.slice(1);
    while (p.length > 1 && /^(android|app|apps|mobile|mobil|client|free|lite|prod)$/i.test(p[p.length - 1])) p.pop();
    var s = p[p.length - 1] || ''; if (s.length < 2) return String(paket);
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  /** Adres/yoldan platform tahmini: android:// → android; .exe/.lnk ya da sürücü yolu → masaustu; diğer → web (tür "uygulama" ise masaustu) */
  T.platTahmin = function (url, tur) {
    var u = String(url || '').trim();
    if (T.androidPaket(u) || /^android:\/\//i.test(u)) return 'android';
    if (/^[A-Za-z]:[\\/]/.test(u) || /\.(exe|lnk)$/i.test(u)) return 'masaustu';
    if (/^https?:\/\//i.test(u)) return 'web';
    return T.norm(tur) === 'uygulama' ? 'masaustu' : 'web';
  };
  // "Tekrar" uyarısı için aynı hizmet kuralı (telefondaki tur.ts ile aynı). Emin olunamayan her durumda "farklı hizmet" sayılır (uyarı kalır).
  var IKINCI = 'com net org gov edu co ac gen k12 bel pol tsk av dr tv info bbs name tel web biz kep ne or go mil nom sch'.split(' '), ORTAK = 'github.io gitlab.io fly.dev r2.dev blogspot.com blogspot.com.tr wordpress.com wixsite.com weebly.com herokuapp.com firebaseapp.com web.app appspot.com netlify.app vercel.app pages.dev workers.dev onrender.com azurewebsites.net cloudfront.net amazonaws.com elasticbeanstalk.com myshopify.com webnode.page webnode.com.tr sites.google.com zendesk.com atlassian.net sharepoint.com ngrok.io ngrok-free.app duckdns.org ddns.net no-ip.org synology.me trycloudflare.com surge.sh glitch.me repl.co supabase.co notion.site carrd.co substack.com tumblr.com myideasoft.com'.split(' '), GENEL = 'google android app apps mobile mobil web www com net org github gitlab example huawei samsung sec xiaomi expo ionicframework phonegap cordova appyet andromo'.split(' ');
  /** Ülke uzantısı altında ikinci düzey (com.tr, co.uk …); kısa (≤3) etiketler de temkinli olarak uzantı sayılır */
  function ikiParca(ikinci, ulke) { return ulke.length === 2 && (ikinci.length <= 3 || IKINCI.indexOf(ikinci) >= 0); }
  /** Web adresinin kök alan adı; alan adı yoksa (IP, yerel ad, program yolu, başka şema) '' */
  T.kokAlan = function (u) {
    var m = /^(?:https?:\/\/)?([^\/?#]*)/i.exec(String(u || '').trim()), h = m ? m[1] : '';
    h = h.slice(h.lastIndexOf('@') + 1).replace(/:\d*$/, '').replace(/\.$/, '').toLowerCase().replace(/^(?:(?:www|m)\.)+(?=[^.]+\.)/, '');
    if (!/^[^\s\\:\[\]]+$/.test(h) || /^[0-9.]+$/.test(h)) return '';
    var p = h.split('.'); if (p.length < 2 || p.indexOf('') >= 0) return '';
    for (var i = 1; i < p.length - 1; i++) if (ORTAK.indexOf(p.slice(i).join('.')) >= 0) return p.slice(i - 1).join('.');
    var n = ikiParca(p[p.length - 2], p[p.length - 1]) ? 3 : 2;
    return p.length <= n ? h : p.slice(-n).join('.');
  };
  /** Paket adının karşılık geldiği alan adı (com.ornek.app → ornek.com; tr.com.ornek.x → ornek.com.tr); genel adlarda '' */
  T.paketAlan = function (paket) {
    var p = String(paket || '').toLowerCase().split('.'); if (p.length < 2) return '';
    var n = p.length > 2 && ikiParca(p[1], p[0]) ? 3 : 2, ad = p[n - 1], alan = p.slice(0, n).reverse().join('.');
    return !ad || GENEL.indexOf(ad) >= 0 || ORTAK.indexOf(alan) >= 0 ? '' : alan;
  };
  function hizmet(k) {
    var paket = T.androidPaket(k.url).toLowerCase();
    return { kul: String(k.kullanici || '').trim().toLowerCase(), paket: paket, alan: paket ? T.paketAlan(paket) : T.kokAlan(k.url) };
  }
  function ayniHizmet(a, b) {
    if (!a.kul || a.kul !== b.kul) return false;
    if (a.paket && b.paket) return a.paket === b.paket;
    return !!a.alan && a.alan === b.alan;
  }
  /** Kayıtların ({url, kullanici}) hepsi ikişer ikişer aynı hizmet mi? */
  T.tekHizmet = function (kayitlar) {
    var h = kayitlar.map(hizmet);
    // Aynı türden anahtarlar tek temsilciye iner (büyük grupta karşılaştırma sayısı küçük kalır)
    var tek = {}, L = [];
    h.forEach(function (x) { var k = x.kul + '|' + x.paket + '|' + x.alan; if (!x.kul || (!x.paket && !x.alan)) L.push(x); else if (!tek[k]) { tek[k] = 1; L.push(x); } });
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) if (!ayniHizmet(L[i], L[j])) return false;
    return true;
  };
  // Kurtarma şifresi / kurtarma e-postası / kullanılan cihazlar: kaydın şifreli gizli parçasında (telefondaki tur.ts ile aynı)
  T.CIHAZ_HIZLI = ['Pc', 'Vivo 2424', 'Eşimin telefonu'];
  T.CIHAZ_EN = 12;
  T.cihazNorm = function (liste) {
    var gorulen = {}, L = [];
    (Array.isArray(liste) ? liste : []).forEach(function (x) {
      var a = String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60).trim(), k = '.' + a.toLowerCase();
      if (a && !gorulen[k] && L.length < T.CIHAZ_EN) { gorulen[k] = 1; L.push(a); }
    });
    return L;
  };
  T.epostaGecerli = function (e) { return e === '' || (e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)); };
  var EK = {
    kurtarmaParola: function (v) { return String(v == null ? '' : v).slice(0, 1000); },
    kurtarmaEposta: function (v) { return String(v == null ? '' : v).trim().slice(0, 254); },
    cihazlar: T.cihazNorm
  };
  /** Girdide VERİLEN alanlar (verilmeyen alan sonuçta yoktur; boş değer "boşaltıldı" demektir) */
  T.ekAl = function (o) { var y = {}; Object.keys(EK).forEach(function (k) { if (o && o[k] != null) y[k] = EK[k](o[k]); }); return y; };
  /** Düzenleme: verilmeyen alan korunur; hiç doldurulmamış boş alan kayda yazılmaz */
  T.ekBirlestir = function (eski, gelen) {
    var y = T.ekAl(eski), g = T.ekAl(gelen);
    Object.keys(g).forEach(function (k) { if (g[k].length || k in y) y[k] = g[k]; });
    return y;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = T; else kok.KST = T;
})(this);
