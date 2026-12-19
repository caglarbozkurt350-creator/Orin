// Orvane 0.9.99 · Sesle hızlı kayıt kalıpları (saf mantık: ekran/veri yok; metin → niyet).
// Önce KURAL TABANLI eşleme; hiçbir şey doğrudan yazılmaz: sonuç bir onay kartı verisidir.
// Desteklenen 4 kayıt: kilo, ilaç alındı, harcama (tutar + kalem), fazla mesai. Bordro/şirket/eşleşmeyen alanlar → "ekranı açayım".
// Değer YALNIZ söylenenden alınır; eksik/belirsizse kart çıkmaz ("ret" iletisi).
(function (kok) {
  var K = kok.ORV && kok.ORV.SESK || (typeof require === 'function' ? require('./orv-ses-kalip.js') : null);
  var Y = {};
  var norm = function (t) { return K.norm(t); };

  // ---- sayı yazısı → rakam (Whisper "iki saat", "yetmiş sekiz", "iki buçuk" yazabilir) ----
  var TEK = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9 };
  var ONL = { on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 };
  function sayiKelime(w) { return w in TEK || w in ONL || w === 'yuz' || w === 'bin'; }
  Y.rakamla = function (n) {
    var w = n.split(' '), out = [], i = 0;
    while (i < w.length) {
      if (!sayiKelime(w[i])) { out.push(w[i]); i++; continue; }
      var top = 0, cur = 0, j = i;
      while (j < w.length && sayiKelime(w[j])) {
        var x = w[j];
        if (x in TEK) cur += TEK[x]; else if (x in ONL) cur += ONL[x];
        else if (x === 'yuz') cur = (cur || 1) * 100; else if (x === 'bin') { top += (cur || 1) * 1000; cur = 0; }
        j++;
      }
      var v = top + cur;
      if (w[j] === 'bucuk') { v += 0.5; j++; }
      out.push(String(v).replace('.', ','));
      i = j;
    }
    return out.join(' ').replace(/\byarim\b/g, '0,5');
  };
  // "1.250" "1250" "78,5" "78.5" → sayı
  function sayi(s) {
    s = String(s);
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    var v = parseFloat(s); return isFinite(v) ? v : NaN;
  }
  var NUM = '(\\d+(?:[.,]\\d+)*)';

  // ---- tarih ----
  function gunKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function gunEkle(k, n) { var a = k.split('-'), d = new Date(+a[0], +a[1] - 1, +a[2] + n); return gunKey(d); }
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  Y.tarihYazi = function (k) { var a = k.split('-'), d = new Date(+a[0], +a[1] - 1, +a[2]); return +a[2] + ' ' + AY[+a[1] - 1] + ' ' + a[0] + ' ' + GN[d.getDay()]; };
  // 0.9.112: bugün · dün · evvelsi/önceki gün · "N gün önce" (1–31) · "geçen salı" / "salı günü" (en yakın GEÇMİŞ salı; bugün sayılmaz). Anlaşılmazsa bugün.
  var GUNAD = { pazar: 0, pazartesi: 1, sali: 2, carsamba: 3, persembe: 4, cuma: 5, cumartesi: 6 };
  function tarihBul(n, bugun) {
    var m = n.match(/\b(\d{1,2}) gun once\b/);
    if (m && +m[1] >= 1 && +m[1] <= 31) return gunEkle(bugun, -(+m[1]));
    if (/\b(evvelki gun|evvelsi gun|onceki gun|dunden once)\b/.test(n)) return gunEkle(bugun, -2);
    if (/\bdun\b/.test(n)) return gunEkle(bugun, -1);
    var g = n.match(/\b(pazartesi|sali|carsamba|persembe|cumartesi|cuma|pazar)\w*\b/);
    if (g && /\b(gecen|gunu|gunku)\b/.test(n)) {
      var a = bugun.split('-'), bd = new Date(+a[0], +a[1] - 1, +a[2]).getDay(), fark = (bd - GUNAD[g[1]] + 7) % 7 || 7;
      return gunEkle(bugun, -fark);
    }
    return bugun;
  }
  Y.tarihBul = tarihBul;
  Y.sureYazi = function (dk) { dk = Math.round(dk); var s = Math.floor(dk / 60), m = dk % 60; return s ? (s + ' saat' + (m ? ' ' + m + ' dakika' : '')) : (m + ' dakika'); };
  var TL = function (v) { return (Math.round(v * 100) / 100).toLocaleString('tr-TR') + ' ₺'; };

  // ---- yazma niyeti sözcükleri ----
  var YAZ = /\b(kaydet\w*|yaz\w*|ekle\w*|gir\w*|isle\w*)\b/;                  // açık yazma emri
  var YASAK = /\b(bordro\w*|maas\w*|avans\w*|prim\w*|ikramiye\w*|sgk|kredi\w*|sirket\w*|firma\w*|vergi\w*|hisse\w*|altin\w*|doviz\w*|borc\w*)\b/;
  var YASAK_SAYFA = [[/\b(bordro\w*|maas\w*|avans\w*|prim\w*|ikramiye\w*|sgk)\b/, 'bordro'], [/\b(sirket\w*|firma\w*)\b/, 'fuzulev']];

  // ---- harcama kalemi (FN_KALEM listesinden) ----
  var KALEM = [
    ['Market', /\b(market\w*|bakkal\w*|manav\w*|kasap\w*|migros|bim|a101|sok)\b/],
    ['Fatura', /\b(fatura\w*|elektrik\w*|dogalgaz\w*|internet\w*)\b/],
    ['Kira', /\bkira\w*\b/],
    ['Ulaşım', /\b(ulasim\w*|otobus\w*|taksi\w*|benzin\w*|yakit\w*|akbil\w*|metro\w*|dolmus\w*)\b/],
    ['Sağlık', /\b(saglik\w*|doktor\w*|eczane\w*|hastane\w*|ilac\w*)\b/],
    ['Eğitim', /\b(egitim\w*|okul\w*|kurs\w*|kitap\w*)\b/],
    ['Giyim', /\b(giyim\w*|elbise\w*|ayakkabi\w*|kiyafet\w*|pantolon\w*)\b/],
    ['Abonelik', /\b(abonelik\w*|uyelik\w*|netflix\w*|spotify\w*)\b/],
    ['Bakım', /\b(bakim\w*|berber\w*|kuafor\w*)\b/]
  ];

  // ---- ilaç adı eşleme: ctx.ilaclar = [{id, ad, alindi}] ----
  function ilacAdEsle(n, ilaclar) {
    var w = n.split(' ');
    return ilaclar.filter(function (i) {
      var tok = norm(i.ad).split(' ').filter(function (t) { return t.length >= 3; });
      return tok.length && tok.every(function (t) { return w.some(function (x) { return x.indexOf(t) === 0 || (x.length >= 4 && t.indexOf(x) === 0); }); });
    });
  }

  // ---- ana eşleme ----
  // ctx: { bugun:'YYYY-MM-DD', ilaclar:[{id,ad,alindi}], kat: ORV.KAT, ot: (gün)=>dk (mevcut fazla mesai) }
  // → null | {tur:'kart', kind, veri, baslik, satirlar:[[etiket,değer]], konus, git} | {tur:'ekran', id, metin, konus} | {tur:'ret', metin, konus}
  Y.esle = function (metin, ctx) {
    ctx = ctx || {};
    var ham = K.temizle(metin);
    // norm noktalamayı atar: ondalık/binlik ayracını önce koru ("78,5" → "78x5", "1.250" → "1250")
    var n0 = norm(ham.replace(/(\d{1,3})\.(\d{3})(?!\d)/g, '$1$2').replace(/(\d)[.,](\d)/g, '$1x$2')).replace(/(\d)x(\d)/g, '$1,$2');
    if (!n0) return null;
    var n = Y.rakamla(n0).replace(/(\d+) virgul (\d+)/g, '$1,$2'), bugun = ctx.bugun, yaz = YAZ.test(n);
    var rt = function (m, k) { return { tur: 'ret', metin: m, konus: k || m }; };

    // 1) Kilo
    var kiloSoz = /\b(kilo\w*|tarti\w*|kg)\b/.test(n);
    if (kiloSoz && !/\b(kac|ne kadar|goster|ac)\b/.test(n)) {
      if (yaz && !/\d/.test(n)) return rt('Kilo değerini söylemedin. Örn: “Kilomu 78 kaydet”.', 'Kilo değerini söylemedin.');
      var m = n.match(new RegExp('\\b(?:kilo\\w*|tarti\\w*)\\s+(?:su an |bugun |dun )?' + NUM + '\\b')) || n.match(new RegExp(NUM + '\\s*(?:kg|kilo\\w*)\\b'));
      if (m) {
        if (/\b(esim\w*|kubra\w*|karim\w*|hanim\w*)\b/.test(n)) return { tur: 'ekran', id: 'kilo', metin: 'Bunu sesle kaydedemem, ekranı açayım.', konus: 'Bunu sesle kaydedemem, ekranı açayım.' };
        var kg = sayi(m[1]);
        if (!(kg >= 30 && kg <= 300)) return rt('Kilo 30–300 arasında olmalı; “' + m[1] + '” anlaşılamadı.', 'Kilo değerini anlayamadım.');
        kg = Math.round(kg * 100) / 100;
        var kt = tarihBul(n, bugun);
        return { tur: 'kart', kind: 'kilo', veri: { kg: kg, tarih: kt }, baslik: 'Kilo kaydı', satirlar: [['Kilo', String(kg).replace('.', ',') + ' kg'], ['Tarih', Y.tarihYazi(kt)]], konus: 'Kilo ' + String(kg).replace('.', ',') + ' kaydedilsin mi?', git: 'kilo' };
      }
    }

    // 2) İlaç alındı
    var ilacSoz = /\bilac\w*\b/.test(n), alDil = /\b(aldim|ictim|kullandim|alindi|icildi)\b/.test(n);
    var liste = ctx.ilaclar || [], adli = alDil ? ilacAdEsle(n, liste) : [];
    if (alDil && (ilacSoz || adli.length)) {
      var hedef;
      if (adli.length) hedef = adli;
      else {
        var bek = liste.filter(function (i) { return !i.alindi; });
        if (!liste.length) return rt('Bugün için planlı ilaç yok.');
        if (!bek.length) return rt('Bugünkü ilaçların hepsi zaten işaretli.');
        if (/ilaclar\w*/.test(n)) hedef = bek;
        else if (bek.length === 1) hedef = bek;
        else return rt('Hangi ilaç? ' + bek.map(function (i) { return i.ad; }).join(', ') + '. Örn: “' + bek[0].ad + ' ilacımı aldım”.', 'Hangi ilaç? Adını söyle.');
      }
      var yeni = hedef.filter(function (i) { return !i.alindi; });
      if (!yeni.length) return rt('Bu ilaç bugün zaten işaretli.');
      return { tur: 'kart', kind: 'ilac', veri: { idler: yeni.map(function (i) { return i.id; }) }, baslik: 'İlaç alındı', satirlar: [['İlaç', yeni.map(function (i) { return i.ad; }).join(', ')], ['Tarih', Y.tarihYazi(bugun)]], konus: yeni.map(function (i) { return i.ad; }).join(' ve ') + ' alındı olarak işaretlensin mi?', git: 'ilac' };
    }

    // 3) Fazla mesai
    if (/\b(mesai\w*|fazla calis\w*)\b/.test(n)) {
      var dk = 0, ok = false, mm;
      if ((mm = n.match(new RegExp(NUM + '\\s*(?:saat|sa)\\b')))) { dk += sayi(mm[1]) * 60; ok = true; }
      if ((mm = n.match(new RegExp(NUM + '\\s*(?:dakika|dk)\\b')))) { dk += sayi(mm[1]); ok = true; }
      if (ok) {
        dk = Math.round(dk);
        if (!(dk > 0 && dk <= 720)) return rt('Fazla mesai 1 dakika – 12 saat arasında olmalı.', 'Süreyi anlayamadım.');
        var mt = tarihBul(n, bugun), onceki = ctx.ot ? ctx.ot(mt) : 0;
        var sat = [['Fazla mesai', Y.sureYazi(dk)], ['Tarih', Y.tarihYazi(mt)]];
        if (onceki && onceki !== dk) sat.push(['Şu an kayıtlı', Y.sureYazi(onceki) + ' (yerine yazılır)']);
        return { tur: 'kart', kind: 'mesai', veri: { dk: dk, tarih: mt }, baslik: 'Fazla mesai', satirlar: sat, konus: Y.sureYazi(dk) + ' fazla mesai kaydedilsin mi?', git: 'isgunu' };
      }
    }

    // 4) Harcama (tutar + para birimi zorunlu)
    var hm = n.match(new RegExp(NUM + '\\s*(?:lira\\w*|tl|try)\\b'));
    if (hm && /\b(harca\w*|odedim|odeme\w*|verdim|masraf\w*|gider\w*|cikti|tuttu|yaptim)\b/.test(n) && !YASAK.test(n)) {
      var tutar = sayi(hm[1]);
      if (!(tutar > 0 && tutar < 10000000)) return rt('Tutar anlaşılamadı.', 'Tutarı anlayamadım.');
      var kalem = '', bel = false;
      for (var i = 0; i < KALEM.length; i++) if (KALEM[i][1].test(n)) { kalem = KALEM[i][0]; break; }
      if (!kalem) { kalem = 'Diğer'; bel = true; }
      var ht = tarihBul(n, bugun);
      return { tur: 'kart', kind: 'harcama', veri: { tutar: Math.round(tutar * 100) / 100, kalem: kalem, tarih: ht }, baslik: 'Harcama (gider)', satirlar: [['Tutar', TL(tutar)], ['Kalem', kalem + (bel ? ' (söylemedin)' : '')], ['Tarih', Y.tarihYazi(ht)]], konus: TL(tutar) + ' ' + kalem + ' gideri kaydedilsin mi?', git: 'finans' };
    }

    // 5) Yasak / eşleşmeyen alan: yazma niyeti var ama sesle yazılamaz → ekranı aç
    if (yaz || (YASAK.test(n) && /\d/.test(n) && /\b(harca\w*|odedim|aldim|yatti|geldi)\b/.test(n))) {
      for (var j = 0; j < YASAK_SAYFA.length; j++) if (YASAK_SAYFA[j][0].test(n)) return { tur: 'ekran', id: YASAK_SAYFA[j][1], metin: 'Bunu sesle kaydedemem, ekranı açayım.', konus: 'Bunu sesle kaydedemem, ekranı açayım.' };
      if (yaz) {
        var r = K.esle(ham, ctx.kat || []);
        if (r.tur === 'git') return { tur: 'ekran', id: r.id, metin: 'Bunu sesle kaydedemem, ekranı açayım.', konus: 'Bunu sesle kaydedemem, ekranı açayım.' };
      }
    }
    return null;
  };

  kok.ORV = kok.ORV || {}; kok.ORV.SESKY = Y;
  if (typeof module !== 'undefined' && module.exports) module.exports = Y;
})(typeof window !== 'undefined' ? window : globalThis);
