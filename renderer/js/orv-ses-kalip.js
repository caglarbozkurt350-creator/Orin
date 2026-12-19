// Orvane 0.9.98 · Sesli komut kalıpları (saf mantık: ekran/veri yok; metin → niyet). Yalnız OKUMA komutları: gezinme + soru.
// 0.9.112: bulanık eşleme (Whisper'ın yanlış duyduğu adlar → "Şunu mu demek istedin?" önerisi, doğrudan açmaz), yeni okuma soruları, daha çok eş anlamlı.
// Tasarım (ECC regex-vs-llm-structured-text): önce kural/regex (hızlı, kesin, çevrimdışı); güven düşükse (bulanık) kullanıcıya SORULUR; yapay zekâ kullanılmaz.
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
    saglik: ['saglik', 'sagligim'], ilac: ['ilac', 'ilaclar', 'ilac plani', 'ilaclarim', 'hap'],
    market: ['market', 'menu', 'alisveris', 'menu ve market', 'yemek menusu', 'market listesi'], satinalma: ['satin alma', 'satin alinacaklar', 'alinacaklar', 'alisveris listesi'], evisleri: ['ev isleri', 'ev isi', 'ev isleri listesi'],
    butce: ['aile butcesi', 'butce', 'harcamalar', 'giderler', 'harcamalarim'], aylikbutce: ['aylik butce', 'bu ayin butcesi'], bordro: ['bordro', 'maas bordrosu', 'bordrom'], yatirim: ['yatirim', 'yatirimlar', 'borsa', 'piyasa', 'hisseler', 'doviz'], altin: ['altin', 'altin hesabim'],
    ozet: ['ozet', 'is gunleri ozeti'], gunluk: ['gunluk', 'gunluk kayit', 'gunluk is', 'bugunun kaydi'], projeler: ['proje', 'projeler'], gorseller: ['gorsel', 'gorseller', 'resimler'], izinler: ['yillik izin', 'yillik izinler', 'izin', 'izinler', 'izinlerim', 'izin takvimi', 'tatil'],
    bildirimler: ['bildirim', 'bildirimler'], esitleme: ['esitleme', 'senkron'], guncellemeler: ['guncelleme', 'guncellemeler'], ayarlar: ['ayar', 'ayarlar', 'ayarlari', 'tercihler'], kasa: ['sifre kasasi', 'kasa', 'sifreler'], zamanlanmis: ['zamanlanmis isler', 'zamanlanmis', 'otomatik isler'],
    aile: ['ailem', 'aile'], finans: ['finans', 'para'], isgunu: ['is gunleri', 'is gunlerim', 'calisma gunleri', 'calisma saatleri', 'mesai'], merkez: ['merkez'], home: ['anasayfa', 'ana sayfa']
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
  // Bulanık eşleme (yalnız öneri için): kelime başı farkı en çok 1 (≥6 harf: 2) harf; kısa kelimelerde (<5) yok.
  function lev(a, b, mx) {
    if (Math.abs(a.length - b.length) > mx) return mx + 1;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  SES.lev = lev;
  function bulanikKelime(w, t) {
    if (t.length < 5 || w.length < 4) return false;
    var mx = t.length >= 8 ? 2 : 1, a = w.length > t.length ? w.slice(0, t.length) : w; // çekim eki taşan kısmı at
    return lev(a, t, mx) <= mx || lev(w, t, mx) <= mx;
  }
  function bulanikIfade(words, tok) {
    var used = [];
    for (var i = 0; i < tok.length; i++) {
      var ok = false;
      for (var j = 0; j < words.length; j++) { if (used.indexOf(j) < 0 && (kelimeEsle(words[j], tok[i]) || bulanikKelime(words[j], tok[i]))) { used.push(j); ok = true; break; } }
      if (!ok) return 0;
    }
    return tok.join('').length;
  }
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
    ['dun-calisma', /\bdun\b.*\b(ne kadar|kac saat|kac dakika|kac dk)\b.*\b(calis|yazd|girdi)|\bdun ne kadar calis/],
    ['hafta-calisma', /\b(bu hafta|haftalik|haftada)\b.*\b(ne kadar|kac saat|toplam)\b.*\b(calis|yazd)|\bbu hafta ne kadar calis/],
    ['bugun-kalan', /\bbugun\b.*\b(calismam|hedefe|hedefim)\b.*\b(kald|kalan|eksik)|\b(gunluk )?hedefe\b.*\b(ne kadar|kac)\b.*\bkald|\bhedefime ne kadar kald/],
    ['ilac-bekleyen', /\b(hangi )?ilac\w*\b.*\b(kald|almadim|icmedim|bekl|almam|icmem|icecegim)|\bbugun\b.*\bilac\w*\b.*\b(var|ne)/],
    ['kilo-son', /\b(son|guncel)\b.*\bkilo\w*|\bkilom\w*\b.*\b(kac|ne kadar|kactir)|\bkac kiloyum\b|\bkac kilo\b/],
    ['ay-net', /\b(bu ay)\b.*\b(net|ne kadar kaldi|artan|gelir gider fark|gelirden gider)|\bgelir gider fark/],
    ['bugun-hedef', /\bbugun\b.*\bkac (saat|dakika|dk)\b.*\b(calismam|calismaliyim|calisacagim|calisirim)\b|\bkac (saat|dakika) calismam\b|\bbugun\b.*\bcalisma (suresi|hedefi)\b/],
    ['bugun-calisma', /\bbugun\b.*\b(ne kadar|kac saat|kac dakika|kac dk)\b.*\b(calis|yazd|girdi)|\bcalis\w*\b.*\bbugun\b.*\b(ne kadar|kac)|\bbugun ne kadar calis/],
    ['izin-kalan', /\bkac gun\b.*\b(izin|iznim|izni)\w*\b.*\bkal|\b(izin|iznim|izni)\w*\b.*\b(kac gun|kalan|kaldi|kalmis)\b|\bkalan (yillik )?izin/],
    ['harcama-gecen', /\bgecen ay\b.*\b(harca|gider|masraf)|\b(harca|gider|masraf)\w*\b.*\bgecen ay\b/],
    ['gelir-ay', /\b(bu ay|aylik)\b.*\b(gelir|kazan|maas)\w*|\bne kadar (gelir|kazan)/],
    ['harcama-ay', /\b(harca|gider|masraf)\w*\b.*\b(ne kadar|kac|toplam|tutar)\b|\b(ne kadar|kac|toplam)\b.*\b(harca|gider|masraf)|\bbu ay\b.*\b(harca|gider|masraf)/],
    ['tarih', /\bbugun\b.*\b(gunlerden|tarih|hangi gun|kacinda|ayin kaci)|\b(tarih|gunlerden) ne\b|\bbugunun tarihi\b/],
    ['saat', /\bsaat kac\b|\bsaati soyle\b/]
  ];
  // Soru anahtarları (öneri için): [düzenli ifade, soru kodu, örnek cümle]
  var SORU_ANAHTAR = [
    [/\b(izin\w*|iznim)\b/, 'izin-kalan', 'Kaç gün iznim kaldı?'],
    [/\b(harca\w*|gider\w*|masraf\w*)\b/, 'harcama-ay', 'Bu ay ne kadar harcadım?'],
    [/\b(gelir\w*|kazanc\w*)\b/, 'gelir-ay', 'Bu ay gelirim ne kadar?'],
    [/\b(calis\w*|mesai\w*)\b/, 'bugun-calisma', 'Bugün ne kadar çalıştım?'],
    [/\b(ilac\w*)\b/, 'ilac-bekleyen', 'Bugün hangi ilaçlarım kaldı?'],
    [/\b(kilo\w*)\b/, 'kilo-son', 'Son kilom kaç?'],
    [/\b(tarih\w*|gunlerden)\b/, 'tarih', 'Bugün günlerden ne?']
  ];
  // 0.9.115: yazılı giriş çubuğunun öneri listesi için örnek soru cümleleri (kod → cümle) ve kayıt komutu şablonları. Değer içermez.
  SES.SORU_METIN = { 'bugun-hedef': 'Bugün kaç saat çalışmalıyım?', 'bugun-calisma': 'Bugün ne kadar çalıştım?', 'dun-calisma': 'Dün ne kadar çalıştım?', 'hafta-calisma': 'Bu hafta ne kadar çalıştım?', 'bugun-kalan': 'Bugün çalışmam ne kadar kaldı?', 'izin-kalan': 'Kaç gün iznim kaldı?', 'harcama-gecen': 'Geçen ay ne kadar harcadım?', 'gelir-ay': 'Bu ay gelirim ne kadar?', 'ay-net': 'Bu ay gelir gider farkı ne kadar?', 'harcama-ay': 'Bu ay ne kadar harcadım?', 'ilac-bekleyen': 'Bugün hangi ilaçlarım kaldı?', 'kilo-son': 'Son kilom kaç?', 'tarih': 'Bugün günlerden ne?', 'saat': 'Saat kaç?' };
  SES.KAYIT_SABLON = [
    { ad: 'Kilo kaydı', yaz: 'Kilomu ', son: ' kaydet', ipucu: 'kilo kaydet tartı', ornek: 'Kilomu ‹değer› kaydet' },
    { ad: 'İlaç alındı', yaz: 'İlacımı aldım', son: '', ipucu: 'ilaç aldım içtim hap', ornek: 'İlacımı aldım' },
    { ad: 'Harcama', yaz: '', son: ' lira harcadım', ipucu: 'harcama harcadım market masraf', ornek: '‹tutar› lira harcadım' },
    { ad: 'Fazla mesai', yaz: 'Bugün ', son: ' saat fazla mesai', ipucu: 'fazla mesai', ornek: 'Bugün ‹süre› saat fazla mesai' }
  ];
  SES.ORNEK = ['“Bordroyu aç”', '“Ailem’e git”', '“Yıllık izinleri göster”', '“Bu ay ne kadar harcadım”', '“Kaç gün iznim kaldı”', '“Bugün ne kadar çalıştım”', '“Bugün hangi ilaçlarım kaldı”', '“Son kilom kaç”', '“Bu hafta ne kadar çalıştım”'];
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
    // Kesin eşleşme yok → bulanık: doğrudan AÇMA, "Şunu mu demek istedin?" diye sor (yanlış ekran açmayı önler)
    var fz = null, fs = 0;
    if (n.length >= 4 && words.length <= 6) SES.hedefler(kat).forEach(function (h) {
      h.ph.forEach(function (p) {
        var sc = bulanikIfade(words, p.tok);
        if (!sc || (!verb && words.length > p.tok.length + 1)) return;
        sc = sc * 10 + (h.tur === 'alt' ? 1 : 0);
        if (sc > fs) { fs = sc; fz = h; }
      });
    });
    if (fz) return { tur: 'oner', id: fz.id, ad: fz.ad, duyulan: duyulan };
    // Soru önerisi: anahtar sözcüğe göre en yakın hazır soru
    for (var q = 0; q < SORU_ANAHTAR.length; q++) if (SORU_ANAHTAR[q][0].test(n) && !/\b(kaydet|yaz|ekle)\w*\b/.test(n)) return { tur: 'oner', kod: SORU_ANAHTAR[q][1], ornek: SORU_ANAHTAR[q][2], duyulan: duyulan };
    return { tur: 'yok', duyulan: duyulan };
  };
  kok.ORV = kok.ORV || {}; kok.ORV.SESK = SES;
  if (typeof module !== 'undefined' && module.exports) module.exports = SES;
})(typeof window !== 'undefined' ? window : globalThis);
