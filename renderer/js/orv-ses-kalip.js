// Orvane 0.9.98 · Sesli komut kalıpları (saf mantık: ekran/veri yok; metin → niyet). Yalnız OKUMA komutları: gezinme + soru.
// Gezinme kalıpları mevcut menü/alt sekme adlarından (ORV.KAT) üretilir; eşanlamlılar aşağıdaki küçük tabloda.
(function (kok) {
  var SES = {};
  // Küçük harf + Türkçe harfleri ASCII'ye indir + noktalama at. Whisper çıktısı ("Bordroyu aç.") ve menü adları aynı biçime gelir.
  SES.norm = function (t) {
    var s = String(t == null ? '' : t);
    try { s = s.toLocaleLowerCase('tr'); } catch (e) { s = s.toLowerCase(); }
    s = s.replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİ]/g, 'i').replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u').replace(/[âÂ]/g, 'a').replace(/[îÎ]/g, 'i').replace(/[ûÛ]/g, 'u');
    s = s.replace(/̇/g, ''); // "İ" küçültme kalıntısı (i + birleşik nokta)
    return s.replace(/&/g, ' ve ').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  };
  // Çoğul eki toleransı: "izinler" → "izin"; "bordroyu", "ailemde" gibi çekim ekleri önek eşlemesiyle yakalanır.
  function kok1(w) { return w.length > 5 ? w.replace(/(ler|lar)$/, '') : w; }
  var VERB = /\b(ac|acar misin|acin|git|gidelim|gider misin|goster|gosterir misin|gostersene|goruntule|getir|gec|gotur)\b/;
  // Alt sekme / kategori kimliği → ek söyleniş biçimleri (menü adına ek)
  var EK = {
    anasayfa: ['ana sayfa', 'ana ekran', 'baslangic'],
    saglik: ['saglik'], ilac: ['ilac', 'ilaclar', 'ilac plani'],
    market: ['market', 'menu', 'alisveris', 'menu ve market'], satinalma: ['satin alma', 'satin alinacaklar'], evisleri: ['ev isleri', 'ev isi'],
    butce: ['aile butcesi', 'butce'], aylikbutce: ['aylik butce'], bordro: ['bordro', 'maas bordrosu', 'bordrom'], yatirim: ['yatirim', 'yatirimlar', 'borsa', 'piyasa'], altin: ['altin', 'altin hesabim'],
    ozet: ['ozet', 'is gunleri ozeti'], gunluk: ['gunluk', 'gunluk kayit'], projeler: ['proje', 'projeler'], gorseller: ['gorsel', 'gorseller', 'resimler'], izinler: ['yillik izin', 'yillik izinler', 'izin', 'izinler', 'izinlerim'],
    bildirimler: ['bildirim', 'bildirimler'], esitleme: ['esitleme', 'senkron'], guncellemeler: ['guncelleme', 'guncellemeler'], ayarlar: ['ayar', 'ayarlar'], kasa: ['sifre kasasi', 'kasa', 'sifreler'], zamanlanmis: ['zamanlanmis isler', 'zamanlanmis', 'otomatik isler'],
    aile: ['ailem', 'aile'], finans: ['finans', 'para'], isgunu: ['is gunleri', 'is gunlerim', 'calisma gunleri'], merkez: ['merkez'], home: ['anasayfa', 'ana sayfa']
  };

  function kalipGir(h, ad) { var n = SES.norm(ad); if (n) h.push({ tok: n.split(' ').map(kok1) }); }
  // kat: ORV.KAT biçimi [{id,ad,kisa?,giris?,alt:[{id,ad,kisa?}]}]. Her hedef: {id (ORV.git0 kimliği), ad, tur, ph:[{tok}]}
  SES.hedefler = function (kat) {
    var L = [];
    (kat || []).forEach(function (k) {
      var alt = k.alt || [], giris = k.giris || (alt[0] && alt[0].id) || k.id;
      var h = { id: giris, ad: k.ad, tur: 'kat', ph: [] };
      [k.ad, k.kisa].concat(EK[k.id] || []).forEach(function (a) { if (a) kalipGir(h.ph, a); });
      L.push(h);
      alt.forEach(function (a) {
        var t = { id: a.id, ad: a.ad, tur: 'alt', ph: [] };
        [a.ad, a.kisa].concat(EK[a.id] || []).forEach(function (x) { if (x) kalipGir(t.ph, x); });
        L.push(t);
      });
    });
    return L;
  };
  function kelimeEsle(w, t) { return t.length < 4 ? w === t : (w.indexOf(t) === 0 || (w.length >= 4 && t.indexOf(w) === 0 && w.length >= t.length - 1)); }
  function ifadeEsle(words, tok) {
    var used = [];
    for (var i = 0; i < tok.length; i++) {
      var ok = false;
      for (var j = 0; j < words.length; j++) { if (used.indexOf(j) < 0 && kelimeEsle(words[j], tok[i])) { used.push(j); ok = true; break; } }
      if (!ok) return 0;
    }
    return tok.join('').length;
  }

  // Sorular: [kod, düzenli ifade (normalize metin üstünde)]. Sıra önemli (özelden genele).
  var SORU = [
    ['bugun-hedef', /\bbugun\b.*\bkac (saat|dakika|dk)\b.*\b(calismam|calismaliyim|calisacagim|calisirim)\b|\bkac (saat|dakika) calismam\b|\bbugun\b.*\bcalisma (suresi|hedefi)\b/],
    ['bugun-calisma', /\bbugun\b.*\b(ne kadar|kac saat|kac dakika|kac dk)\b.*\b(calis|yazd|girdi)|\bcalis\w*\b.*\bbugun\b.*\b(ne kadar|kac)|\bbugun ne kadar calis/],
    ['izin-kalan', /\bkac gun\b.*\b(izin|iznim|izni)\w*\b.*\bkal|\b(izin|iznim|izni)\w*\b.*\b(kac gun|kalan|kaldi|kalmis)\b|\bkalan (yillik )?izin/],
    ['harcama-gecen', /\bgecen ay\b.*\b(harca|gider|masraf)|\b(harca|gider|masraf)\w*\b.*\bgecen ay\b/],
    ['gelir-ay', /\b(bu ay|aylik)\b.*\b(gelir|kazan|maas)\w*|\bne kadar (gelir|kazan)/],
    ['harcama-ay', /\b(harca|gider|masraf)\w*\b.*\b(ne kadar|kac|toplam|tutar)\b|\b(ne kadar|kac|toplam)\b.*\b(harca|gider|masraf)|\bbu ay\b.*\b(harca|gider|masraf)/],
    ['tarih', /\bbugun\b.*\b(gunlerden|tarih|hangi gun|kacinda|ayin kaci)|\b(tarih|gunlerden) ne\b|\bbugunun tarihi\b/],
    ['saat', /\bsaat kac\b|\bsaati soyle\b/]
  ];
  SES.ORNEK = ['“Bordroyu aç”', '“Ailem’e git”', '“Yıllık izinleri göster”', '“Bu ay ne kadar harcadım”', '“Kaç gün iznim kaldı”', '“Bugün ne kadar çalıştım”'];
  SES.SORULAR = SORU.map(function (s) { return s[0]; });
  // Whisper boş/uydurma çıktıları ("[BLANK_AUDIO]", "(müzik)", altyazı kalıntıları) boş sayılır
  SES.temizle = function (t) {
    var s = String(t == null ? '' : t).replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(altyaz[ıi]\b|izledi[ğg]iniz i[çc]in te[şs]ekk[üu]rler)/i.test(s)) return '';
    return s;
  };

  // metin → {tur:'soru',kod} | {tur:'git',id,ad} | {tur:'yok',duyulan}
  SES.esle = function (metin, kat) {
    var duyulan = SES.temizle(metin), n = SES.norm(duyulan);
    if (!n) return { tur: 'yok', duyulan: '' };
    for (var i = 0; i < SORU.length; i++) if (SORU[i][1].test(n)) return { tur: 'soru', kod: SORU[i][0] };
    var words = n.split(' '), verb = VERB.test(n), best = null, bs = 0;
    SES.hedefler(kat).forEach(function (h) {
      h.ph.forEach(function (p) {
        var sc = ifadeEsle(words, p.tok);
        if (!sc) return;
        if (!verb && words.length > p.tok.length + 1) return; // fiil yoksa cümle neredeyse yalnız hedef adı olmalı
        sc = sc * 10 + (h.tur === 'alt' ? 1 : 0);
        if (sc > bs) { bs = sc; best = h; }
      });
    });
    if (best) return { tur: 'git', id: best.id, ad: best.ad };
    return { tur: 'yok', duyulan: duyulan };
  };
  kok.ORV = kok.ORV || {}; kok.ORV.SESK = SES;
  if (typeof module !== 'undefined' && module.exports) module.exports = SES;
})(typeof window !== 'undefined' ? window : globalThis);
