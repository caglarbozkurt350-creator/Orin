// Orvane 0.9.45 · Banka dökümü (Yapı Kredi / Ziraat "Hesap Hareketleri" PDF) ayrıştırma ve sınıflama — SAF işlevler.
// PDF bu bilgisayarda bordro-oku.js (pdfjs-dist) ile satırlara çevrilir; burada satırlar hareketlere ayrılır ve kurallarla sınıflanır.
// Ağ yok, durum yok: aynı dosya hem ekranda (window.BDO) hem ana süreç testinde (require) kullanılır.
// Kişi adı, hesap ve kart numarası koda gömülmez: iç transfer listesi Ayarlar › Veri ve yedek'ten gelir (S.finans.ayar.icTransfer).
(function (kok) {
var BDO = {};
var r2 = function (n) { return Math.round((+n || 0) * 100) / 100; };
var TRK = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
// Küçük harf, Türkçe harfler ASCII, tek boşluk
BDO.norm = function (s) { return String(s == null ? '' : s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/̇/g, '').replace(/[çğıöşüâîû]/g, function (c) { return TRK[c]; }).replace(/\s+/g, ' ').trim(); };

// Tutar: 1.234,56 · -1.234,56 · 1.234,56- · +12,00 · 12,00TL → {v, isaret}
var PARA = /^([+\-−]?)(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})([+\-−]?)(?:tl|try)?$/i;
BDO.para = function (s) { var m = PARA.exec(String(s == null ? '' : s).replace(/\s/g, '')); if (!m) return null; var v = +(m[2].replace(/\./g, '') + '.' + m[3]), isr = m[1] || m[4]; return { v: /[-−]/.test(isr) ? -v : v, isaret: !!isr }; };
var TAR = /^(\d{2})[.\/-](\d{2})[.\/-](\d{4})(?:[ T-]?\d{2}:\d{2}(?::\d{2})?)?$/, SAAT = /^\d{2}:\d{2}(?::\d{2})?$/;
var gecerli = function (t) { var a = +t.slice(5, 7), g = +t.slice(8, 10); return a >= 1 && a <= 12 && g >= 1 && g <= 31; };
// Sayfa başlığı / alt bilgi: hareket açıklamasının devamı sayılmaz
var BAS = /\bsayfa\b|tarih.{0,25}aciklama|aciklama.{0,40}(tutar|bakiye)|islem tarihi|hesap hareketleri|\btoplam\b|devreden|donem (bas|son)|hesap (no|numarasi)|\biban\b|musteri (no|adi)|\bsube\b|ekstre|bu belge/;

BDO.banka = function (metin) { var n = BDO.norm(metin); return /yapi ?kredi/.test(n) ? 'Yapı Kredi' : /ziraat/.test(n) ? 'Ziraat' : ''; };

// satirlar: [[{s, x}]] (bordro-oku.js çıktısı) ya da [['01.11.2026', 'açıklama', '-10,00', '90,00']] ya da ['01.11.2026 açıklama -10,00 90,00']
// Döner: {banka, hareketler: [{tarih:'YYYY-MM-DD', aciklama, tutar (mutlak), yon:'giris'|'cikis', bakiye|null, belirsiz?}]}
BDO.ayristir = function (satirlar) {
  var H = [], cur = null, metin = [];
  (satirlar || []).forEach(function (r) {
    var T = (typeof r == 'string' ? r.split(/\s+/) : (r || []).map(function (w) { return String(w && typeof w == 'object' ? (w.s == null ? '' : w.s) : w); }))
      .join(' ').split(/\s+/).filter(Boolean);
    metin.push(T.join(' '));
    var K = [];
    for (var i = 0; i < T.length; i++) {
      var t = T[i];
      if (/^[+\-−]$/.test(t) && i + 1 < T.length && BDO.para(T[i + 1])) { K.push(t + T[i + 1]); i++; continue; }
      if (/^(tl|try)$/i.test(t) && K.length && BDO.para(K[K.length - 1])) continue;
      K.push(t);
    }
    var tar = null, ti = -1;
    for (var j = 0; j < Math.min(K.length, 3); j++) { var m = TAR.exec(K[j]); if (m) { tar = m[3] + '-' + m[2] + '-' + m[1]; ti = j; break; } }
    var P = [], D = [];
    K.forEach(function (t, j) { if (j == ti || SAAT.test(t)) return; var p = BDO.para(t); if (p) P.push(p); else D.push(t); });
    if (tar && gecerli(tar)) { cur = { tarih: tar, aciklama: D.join(' '), P: P, ek: 0 }; H.push(cur); return; }
    if (!cur) return;
    if (BAS.test(BDO.norm(T.join(' ')))) { cur = null; return; }
    if (!cur.P.length && P.length) { cur.P = P; if (D.length) cur.aciklama = (cur.aciklama + ' ' + D.join(' ')).trim(); return; }
    if (!P.length && D.length && cur.ek < 2) { cur.aciklama = (cur.aciklama + ' ' + D.join(' ')).trim(); cur.ek++; return; }
    if (P.length) cur = null;
  });
  H = H.filter(function (h) { return h.P.length; });
  // Sıra: döküm yeniden eskiye de olabilir. Bakiye zinciri tutar/bakiye sütununu ve işareti doğrular.
  var asc = !(H.length > 1 && H[0].tarih > H[H.length - 1].tarih);
  var onceki = function (i) { return H[asc ? i - 1 : i + 1] || null; };
  var tb = function (h, sw) { var a = h.P[0], z = h.P[h.P.length - 1]; return h.P.length < 2 ? { t: a, b: null } : sw ? { t: z, b: a } : { t: a, b: z }; };
  var puan = function (sw) { var n = 0; H.forEach(function (h, i) { var o = onceki(i), x = tb(h, sw), y = o && tb(o, sw); if (x.b && y && y.b && Math.abs(Math.abs(x.b.v - y.b.v) - Math.abs(x.t.v)) < 0.011) n++; }); return n; };
  var sw = puan(true) > puan(false), isaretli = H.some(function (h) { return tb(h, sw).t.isaret; });
  var out = H.map(function (h, i) {
    var x = tb(h, sw), o = onceki(i), y = o && tb(o, sw), yon = null, ta = Math.abs(x.t.v);
    if (x.t.isaret) yon = x.t.v < 0 ? 'cikis' : 'giris';
    else if (x.b && y && y.b) { var d = r2(x.b.v - y.b.v); if (Math.abs(Math.abs(d) - ta) < 0.011) yon = d < 0 ? 'cikis' : 'giris'; }
    if (!yon && isaretli) yon = 'giris';
    var r = { tarih: h.tarih, aciklama: h.aciklama.replace(/\s+/g, ' ').trim(), tutar: r2(ta), yon: yon || 'cikis', bakiye: x.b ? r2(x.b.v) : null };
    if (!yon) { var n = BDO.norm(r.aciklama); if (/gelen|yatan|yatirma|alacak|maas|iade/.test(n)) r.yon = 'giris'; r.belirsiz = true; }
    return r;
  }).filter(function (h) { return h.tutar > 0; });
  return { banka: BDO.banka(metin.join(' ')), hareketler: out };
};

// İç transfer deseni: büyük/küçük harf ve Türkçe harf fark etmez; "*", "…" ya da "..." araya her şey girebilir demektir (en çok 24 harf).
// Rakam içeren desen boşluksuz metinde de aranır (kart no "6587 **** 4973" gibi yazılabilir).
var kac = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
BDO.eslesir = function (desen, metin) {
  var p = BDO.norm(desen).split(/\*+|…|\.{3,}/).map(function (x) { return x.trim(); }).filter(Boolean); if (!p.length) return false;
  var re = new RegExp(p.map(kac).join('.{0,24}')), n = BDO.norm(metin);
  if (re.test(n)) return true;
  if (/\d/.test(desen)) { var re2 = new RegExp(p.map(function (x) { return kac(x.replace(/\s/g, '')); }).join('.{0,24}')); return re2.test(n.replace(/\s/g, '')); }
  return false;
};
// Kişisel olmayan varsayılan iç transfer desenleri; kişi adları ve numaralar Ayarlar'dan eklenir
BDO.VARSAYILAN = ['QR*para yatır', 'Hesaplarım arası'];

// Kalem tahmini (Aylık Bütçe kalemleri). Önce kullanıcının önceki seçimi (hafıza), sonra sözcükler.
BDO.KAT = [
  ['Market', /migros|\ba ?101\b|\bbim\b|\bsok (market|mag)|carrefour|file market|macro ?center|hakmar|\bmetro\b|market|bakkal|kasap|manav|firin/],
  ['Dışarıda yemek', /yemeksepeti|getir ?yemek|trendyol ?yemek|restoran|restaurant|\bcafe\b|kafe|burger|pizza|kebap|doner|starbucks|simit|lokanta/],
  ['Ulaşım', /opet|shell|petrol ofisi|\bpo\b|\bbp\b|total ?energies|akaryakit|istanbulkart|otopark|\bhgs\b|\bogs\b|taksi|\buber\b|\bmarti\b|pegasus|turk hava/],
  ['Sağlık', /eczane|hastane|klinik|medikal|\bdis\b|poliklinik|saglik/],
  ['Çocuk', /oyuncak|toyzz|bebek|\bokul\b|kirtasiye/],
  ['Ev', /ikea|koctas|bauhaus|tekzen|mobilya|english home|madame coco|karaca|\bevidea\b|\bkira\b/]
];
var FATURA = [['Turkcell', /turkcell/], ['Vodafone', /vodafone/], ['Türk Telekom', /turk ?telekom|ttnet/], ['Türknet', /turknet/], ['Superonline', /superonline/],
  ['Enerjisa', /enerjisa/], ['CK Enerji', /ck (enerji|bogazici)/], ['İGDAŞ', /igdas/], ['Başkentgaz', /baskent ?gaz/], ['İSKİ', /\biski\b/], ['ASKİ', /\baski\b/], ['İZSU', /\bizsu\b/], ['Aksa', /aksa (dogalgaz|gaz)/],
  ['Elektrik', /elektrik/], ['Doğalgaz', /dogal ?gaz/], ['Su', /\bsu (idaresi|faturasi)/]];
var kisa = function (s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 140); };
// Fatura → not: şirket ve hat/abone no
BDO.fatura = function (aciklama) {
  var n = BDO.norm(aciklama), f = FATURA.filter(function (x) { return x[1].test(n); })[0];
  if (!f && !/fatura|otomatik odeme|abone/.test(n)) return null;
  var ham = String(aciklama || ''), no = '', m = /(?:^|\D)(0?5\d{2}) ?(\d{3}) ?(\d{2}) ?(\d{2})(?!\d)/.exec(ham);
  if (m) no = 'hat ' + (m[1].length == 3 ? '0' + m[1] : m[1]) + m[2] + m[3] + m[4];
  else if ((m = /(abone|tesisat|sozlesme|hat|gsm|musteri)\w*\s*(no|numarasi)?\s*:?\s*(\d{5,})/.exec(n))) no = m[1] + ' no ' + m[3];
  else if ((m = /(\d{7,})/.exec(ham.replace(/[\s*]/g, ' ')))) no = 'no ' + m[1];
  var sirket = f ? f[0] : kisa(ham).slice(0, 60);
  return { sirket: sirket, not: (sirket + (no ? ' · ' + no : '')).slice(0, 140) };
};
// Hafıza anahtarı: açıklamanın ilk dört sözcüğü (rakamsız)
BDO.anahtar = function (aciklama) { return BDO.norm(aciklama).replace(/[\d*.,:;\/\\\-_#()]+/g, ' ').split(' ').filter(function (w) { return w.length > 1; }).slice(0, 4).join(' '); };

// Döner: {sinif:'ic'|'gelir'|'gider', kalem, not, neden}
BDO.sinifla = function (h, liste, hafiza) {
  var n = BDO.norm(h.aciklama), R = function (s, k, not, neden) { return { sinif: s, kalem: k || '', not: not || '', neden: neden || '' }; };
  var ic = (liste || []).filter(function (d) { return String(d || '').trim() && BDO.eslesir(d, h.aciklama); })[0];
  if (ic) return R('ic', '', '', 'İç transfer listesi: ' + ic);
  if (h.yon == 'giris') return R('gelir', '', '', 'Gelen para · gelir bordrodan gelir, eklenmez');
  var hk = hafiza && hafiza[BDO.anahtar(h.aciklama)];
  if (hk == 'Kira') hk = 'Ev'; // 0.9.146: eski seçim hafızası yeni satırı "Kira" yapmaz
  if (hk) { var fh = hk == 'Fatura' && BDO.fatura(h.aciklama); return R('gider', hk, fh ? fh.not : kisa(h.aciklama), 'Önceki seçimin'); }
  if (/ucret|masraf|bsmv|komisyon|\bkom\b/.test(n)) return R('gider', 'Banka ücreti', kisa(h.aciklama), 'Banka ücreti / BSMV');
  if (/\batm\b|nakit cek|para cek/.test(n)) return R('gider', 'Nakit çekim', kisa(h.aciklama), 'ATM çekim');
  var f = BDO.fatura(h.aciklama); if (f) return R('gider', 'Fatura', f.not, 'Fatura');
  if (/\bfast\b|\beft\b|havale|para gonder|giden transfer|virman/.test(n)) return R('gider', 'Havale', kisa(h.aciklama), 'Başka kişiye FAST/EFT/havale');
  var k = BDO.KAT.filter(function (x) { return x[1].test(n); })[0];
  return k ? R('gider', k[0], kisa(h.aciklama), 'Anahtar sözcük') : R('gider', 'Diğer', kisa(h.aciklama), 'Eşleşme yok');
};

var hash = function (s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
var gun = function (t) { return Math.round(new Date(t + 'T12:00:00').getTime() / 864e5); };
// Tekrar denetimi: kimlik = tarih + işaretli tutar + açıklama (aynı dosyada aynı hareket birden çoksa sıra numarası eklenir).
// o: {bugunAy, kayitlar: mevcut kayıtlar, silindi(id), liste, hafiza}
BDO.plan = function (H, o) {
  o = o || {}; var say = {}, K = (o.kayitlar || []).filter(function (x) { return x && x.kim != 'sirket'; });
  return (H || []).map(function (h, i) {
    var key = h.tarih + '|' + ((h.yon == 'cikis' ? -1 : 1) * h.tutar).toFixed(2) + '|' + BDO.norm(h.aciklama);
    say[key] = (say[key] || 0) + 1;
    var id = 'bd' + hash(key) + (say[key] > 1 ? '_' + say[key] : ''), c = BDO.sinifla(h, o.liste, o.hafiza), ay = h.tarih.slice(0, 7), durum = 'yeni';
    if (K.some(function (x) { return x.id == id; })) durum = 'var';
    else if (o.silindi && o.silindi(id)) durum = 'silinmis';
    else if (h.yon == 'cikis' && K.some(function (x) { return x.tur == 'gider' && Math.abs((+x.tutar || 0) - h.tutar) < 0.005 && /^\d{4}-\d{2}-\d{2}$/.test(x.tarih || '') && Math.abs(gun(x.tarih) - gun(h.tarih)) <= 1; })) durum = 'benzer';
    var r = { i: i, id: id, ay: ay, buAy: !!o.bugunAy && ay >= o.bugunAy, tarih: h.tarih, aciklama: h.aciklama, tutar: h.tutar, yon: h.yon, bakiye: h.bakiye, belirsiz: !!h.belirsiz, sinif: c.sinif, kalem: c.kalem, not: c.not, neden: c.neden, durum: durum };
    r.ekle = BDO.varsayilanEkle(r);
    return r;
  });
};
// Varsayılan: geçmiş ayın yeni gideri eklenir; içinde bulunulan ay, iç transfer, gelir, olası tekrar eklenmez
BDO.varsayilanEkle = function (r) { return r.sinif == 'gider' && r.durum == 'yeni' && !r.buAy; };
BDO.eklenebilir = function (r) { return r.sinif == 'gider' && r.durum != 'var' && r.durum != 'silinmis'; };
// Önizlemeden kayıt listesi (OA.iceUygula biçimi)
BDO.kayitlar = function (rows) {
  return (rows || []).filter(function (r) { return r.ekle && BDO.eklenebilir(r); }).map(function (r) {
    return { id: r.id, tur: 'gider', kim: 'cagla', kalem: r.kalem || 'Diğer', tutar: r.tutar, tarih: r.tarih, not: r.not || kisa(r.aciklama), kaynak: 'banka' };
  });
};

if (typeof module != 'undefined' && module.exports) module.exports = BDO;
if (kok) kok.BDO = BDO;
})(typeof window != 'undefined' ? window : null);
