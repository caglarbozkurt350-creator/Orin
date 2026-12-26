// Orvane 0.9.54 · Şifre kasası (yalnız masaüstü, yalnız bu bilgisayar)
// Dosya: <veri klasörü>\kasa.orvk — durum.json'dan ayrı. Buluta, Supabase'e, eşe, telefona, yapay zekâya HİÇ gitmez:
//   bu modül ağ modülü (http/https/net, bulut.js, @anthropic-ai) yüklemez; o modüller de bunu yüklemez (smoke testi denetler).
// Zarf şifreleme: kayıtlar rastgele 32 baytlık veri anahtarıyla (DEK) şifrelenir. DEK dosyada iki ayrı sarılı hâlde durur:
//   (a) ana paroladan Argon2id (hash-wasm, m=64 MiB, t=3, p=1; kitaplık yoksa PBKDF2-SHA256 600 000 tur) ile türetilen anahtarla,
//   (b) kurulumda üretilen kurtarma anahtarıyla (30 karakter Base32, 150 bit; HKDF). İsteğe bağlı cihaz bağı açıksa (a) ayrıca
//   Windows safeStorage (DPAPI) ile korunan rastgele sırla birleştirilir: kasa yalnız bu Windows hesabında parola + cihazla açılır.
// Kurtarma anahtarı da kaybolur ve parola unutulursa kurtarma yok. Hata mesajları sabit metindir: parola, kullanıcı adı ya da CSV içeriği hiçbir loga/hataya yazılmaz.
// E-postayla giriş ve TOTP yok (ana sekme kararı): yerel dosyada kriptografik koruma katmaz, buluta bağımlılık getirir.
// Şifreleme: AES-256-GCM, her şifrelemede rastgele 12 bayt IV; kayıt kimliği ve alan adı ek doğrulama verisi (AAD) olarak bağlanır (kayıtlar yer değiştirilemez).
// Her kayıtta iki ayrı şifreli parça: m (site, kullanıcı adı, kategori, etiket, tarihler, güç) ve s (parola, not, parola geçmişi).
// Kasa açılınca yalnız m parçaları main süreç belleğinde çözülür; s parçası yalnız istenen tek kayıt için çözülür. Arayüze kasanın tamamı hiç gitmez.
// Kurtarma anahtarı da kaybolur ve parola unutulursa kurtarma yok. Hata mesajları sabit metindir: parola, kullanıcı adı ya da CSV içeriği hiçbir loga/hataya yazılmaz.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const KTM = require('./kasa-telefon-mesaj.js'); // saf modül: ağ ve dosya yok
const KSG = require('./renderer/js/orv-kasa-guc.js'), KST = require('./renderer/js/orv-kasa-tur.js');
let argon2id = null; try { argon2id = require('hash-wasm').argon2id; } catch (e) { argon2id = null; }

const KDF_VARSAYILAN = { ad: 'argon2id', m: 65536, t: 3, p: 1 };
const PBKDF2_TUR = 600000;
const AYAR_VARSAYILAN = { kilitDk: 5, kucukKilit: true, panoSn: 30, gosterSn: 15, ekranKoru: true, esSor: true };
const AYAR_SECENEK = { kilitDk: [1, 5, 15, 30], panoSn: [15, 30, 60], gosterSn: [10, 15, 30] };
const KATEGORI = ['Banka', 'E-posta', 'Alışveriş', 'Sosyal', 'İş / e-Devlet', 'Diğer'];
const SILINEN_GUN = 30, GECMIS_EN = 5, EN_AZ_PAROLA = 12, CSV_EN_BUYUK = 10 * 1024 * 1024;
// 0.9.156 · Telefonla aç: hata metinleri (sözleşme §6)
const TEL_SURE = 7 * 864e5, TEL_RED = 3, TEL_PAROLA_SN = 120;
const E4 = 'Telefonla açma kapatıldı. Ana parolanla aç.', E5 = 'Bu telefon bu kasayla eşli değil. Ana parolanla açıp yeniden eşleştir.', E6 = 'Ana parolanı unutmaman için bu kez parolayla aç.';
const E7 = 'Telefonla açma yalnız eşleştirdiğin bilgisayar ve Windows hesabında çalışır.', E15 = 'Bu bilgisayarda telefonla açma kullanılamıyor.';
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', KURTARMA_UZ = 30;
const CIHAZ_HATA = 'Bu kasa başka bir bilgisayara ya da Windows hesabına bağlı. Burada yalnız kurtarma anahtarıyla açılabilir.';
const KELIMELER = ('ada agac akil alan altin anahtar armut aslan ayna bahce balik bardak bayrak bilet boya bulut cadde cami canta cicek corba dag damla defter deniz dolap duvar elma ' +
  'emek fener fidan film gemi gezi gol hamur harita hava hediye heykel inci irmak kale kalem kanat kapi kar kartal kazan kedi kemer kent kiraz kitap koltuk kopru kova kum kupa kus lale ' +
  'liman limon mavi masa melek meyve minder mum nehir nar orman oyun pamuk pazar perde pinar portakal radyo resim ruzgar saat sabun sahil salata sandal saray sehir sepet seker simit ' +
  'sinema soba sokak tabak tarla tava tepe toprak tren tuz uzum vapur vazo yaprak yastik yayla yildiz yol yumurta zeytin zil bal balkon baraj bina bocek bora buz ceviz cimen dalga ' +
  'demir dere dut ekmek erik fincan firin gazete gul hali halat ipek kaplan karpuz kasik kaya kepce keman kibrit kilim koza kurek lamba mantar marul mektup menekse mercan misket nane ' +
  'ova oda ordek papatya pasta pencere pul raf roman sakiz sedir sehpa silgi sofra sumak tahta tarak tavuk tencere tohum topac turna uzay vadi yagmur yelken yemek yorgan yufka zambak ' +
  'ahtapot ayva badem bakla bamya biber bugday cay ciftlik davul ebru fasulye fistik gitar havuc incir kabak kahve karanfil kayisi kestane kivi lahana mandalina mercimek nohut patates ' +
  'pirinc seftali sogan tarcin uskumru visne yonca zencefil akasya bulgur cilek dolma ekin felek gecit hilal iklim kavak kumru lokum mendil nergis olta pervane rota sumbul tulum').split(' ');
const SETLER = { buyuk: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', kucuk: 'abcdefghijklmnopqrstuvwxyz', rakam: '0123456789', sembol: '!@#$%^&*()-_=+[]{};:,.?/~' };
const BENZER = /[O0oIl1|]/g;

// 0.9.60 · Adres açma. Yalnız http/https ya da (Uygulama türünde) var olan yerel .exe/.lnk dosyası; ağ yolu, komut satırı argümanı, başka şema yok.
function acilirAdres(u) {
  const t = String(u || '').trim(); if (!t || /[\u0000-\u001f"<>|]/.test(t)) return null;
  const tam = /^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[a-z]:[\\/]/i.test(t) ? (/^https?:\/\//i.test(t) ? t : '') : (/^[a-z]:[\\/]/i.test(t) || t.startsWith('\\\\') ? '' : 'https://' + t.replace(/^\/+/, ''));
  if (!tam || /\s/.test(tam)) return null;
  try { const x = new URL(tam); return (x.protocol === 'http:' || x.protocol === 'https:') && x.hostname ? x.toString() : null; } catch (e) { return null; }
}
function programYolu(u) { // C:\... mutlak yerel yol, .exe/.lnk, var olan dosya; UNC/ağ yolu ve argüman yok
  const t = String(u || '').trim(); if (!/^[a-z]:[\\/]/i.test(t) || /[\u0000-\u001f"<>|*?]/.test(t)) return null;
  const p = path.normalize(t); if (!/\.(exe|lnk)$/i.test(p)) return null;
  try { return fs.statSync(p).isFile() ? p : null; } catch (e) { return null; }
}
class KasaHata extends Error {}
const H = m => new KasaHata(m);

// ---------- kripto yardımcıları ----------
async function anahtarTuret(parola, kdf) {
  const pw = Buffer.from(String(parola).normalize('NFC'), 'utf8');
  try {
    if (kdf.ad === 'argon2id') {
      if (!argon2id) throw H('Argon2id kitaplığı yüklenemedi');
      const out = await argon2id({ password: pw, salt: Buffer.from(kdf.tuz, 'base64'), parallelism: kdf.p, iterations: kdf.t, memorySize: kdf.m, hashLength: 32, outputType: 'binary' });
      const k = Buffer.from(out); out.fill(0); return k;
    }
    if (kdf.ad === 'pbkdf2') return await new Promise((ok, no) => crypto.pbkdf2(pw, Buffer.from(kdf.tuz, 'base64'), kdf.tur, 32, 'sha256', (e, k) => e ? no(H('Anahtar türetilemedi')) : ok(k)));
    throw H('Bilinmeyen kasa biçimi');
  } catch (e) { throw e instanceof KasaHata ? e : H('Anahtar türetilemedi'); } finally { pw.fill(0); }
}
function sifrele(k, aad, obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(aad, 'utf8'));
  const pt = Buffer.from(JSON.stringify(obj), 'utf8'), ct = Buffer.concat([c.update(pt), c.final()]); pt.fill(0);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64');
}
function coz(k, aad, b64) {
  const b = Buffer.from(String(b64 || ''), 'base64'); if (b.length < 29) throw H('Kasa dosyası bozuk ya da değiştirilmiş');
  let pt;
  try { const d = crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0, 12)); d.setAAD(Buffer.from(aad, 'utf8')); d.setAuthTag(b.subarray(12, 28)); pt = Buffer.concat([d.update(b.subarray(28)), d.final()]); }
  catch (e) { throw H('Kasa dosyası bozuk ya da değiştirilmiş'); }
  try { return JSON.parse(pt.toString('utf8')); } catch (e) { throw H('Kasa dosyası bozuk ya da değiştirilmiş'); } finally { pt.fill(0); }
}
function sar(k, aad, buf) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', k, iv); c.setAAD(Buffer.from(aad, 'utf8'));
  const ct = Buffer.concat([c.update(buf), c.final()]); return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64');
}
function ac_(k, aad, b64) { // sarılı anahtarı açar; yanlış anahtar/değiştirilmiş veri → null
  const b = Buffer.from(String(b64 || ''), 'base64'); if (b.length < 29) return null;
  try { const d = crypto.createDecipheriv('aes-256-gcm', k, b.subarray(0, 12)); d.setAAD(Buffer.from(aad, 'utf8')); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]); }
  catch (e) { return null; }
}
const hkdf = (k, tuz, bilgi) => Buffer.from(crypto.hkdfSync('sha256', k, tuz || Buffer.alloc(0), bilgi, 32));
const aadM = id => 'orvk1|' + id + '|m', aadS = id => 'orvk1|' + id + '|s', AAD_P = 'orvk2|dek|parola', AAD_K = 'orvk2|dek|kurtarma', AAD_SD = 'orvk2|son-disa';
function yeniKurtarma() { let s = ''; for (let i = 0; i < KURTARMA_UZ; i++) s += B32[crypto.randomInt(32)]; return s.match(/.{5}/g).join('-'); }
const kurtarmaNorm = s => String(s || '').toUpperCase().replace(/0/g, 'O').replace(/1/g, 'I').replace(/8/g, 'B').replace(/[^A-Z2-7]/g, '');
function kurtarmaKek(s, tuz) {
  const n = kurtarmaNorm(s); if (n.length !== KURTARMA_UZ) throw H('Kurtarma anahtarı ' + KURTARMA_UZ + ' karakter olmalı (6 grup × 5)');
  const b = Buffer.from(n, 'utf8'); try { return hkdf(b, Buffer.from(tuz, 'base64'), 'orvk-kurtarma'); } finally { b.fill(0); }
}
// Güvenli silme: dosya aynı boyda rastgele baytla üzerine yazılır, diske işlenir (fsync), sonra kalıcı silinir (çöp kutusuna DEĞİL).
function guvenliSil(f) {
  let st; try { st = fs.lstatSync(f); } catch (e) { throw H('Dosya bulunamadı; zaten silinmiş olabilir'); }
  if (!st.isFile()) throw H('Yalnız sıradan bir dosya silinebilir');
  try {
    const fd = fs.openSync(f, 'r+');
    try { const blok = Buffer.alloc(64 * 1024); let poz = 0; while (poz < st.size) { const n = Math.min(blok.length, st.size - poz); crypto.randomFillSync(blok, 0, n); fs.writeSync(fd, blok, 0, n, poz); poz += n; } fs.fsyncSync(fd); }
    finally { fs.closeSync(fd); }
    fs.unlinkSync(f);
  } catch (e) { throw H('Dosya güvenli silinemedi; elle silmelisin'); }
  return { ok: true, ad: path.basename(f) };
}
// İpucu parolayı ya da bir parçasını (4+ karakter) içeriyor mu? Büyük/küçük harf ve boşluk önemsiz.
const ipucuNorm = x => String(x == null ? '' : x).normalize('NFC').toLocaleLowerCase('tr').replace(/\s+/g, '');
function ipucuParolaIcerir(ipucu, parola) { const i = ipucuNorm(ipucu), p = ipucuNorm(parola); if (!p) return false; if (i.indexOf(p) >= 0) return true; for (let k = 0; k + 4 <= p.length; k++) if (i.indexOf(p.slice(k, k + 4)) >= 0) return true; return false; }
const sha = s => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
function yeniKdf(ozel) {
  const tuz = crypto.randomBytes(16).toString('base64');
  if (ozel) return Object.assign({}, ozel, { tuz });
  return argon2id ? Object.assign({}, KDF_VARSAYILAN, { tuz }) : { ad: 'pbkdf2', tur: PBKDF2_TUR, tuz };
}

// ---------- dosya ----------
function dosyaOku(f) {
  let s; try { s = fs.readFileSync(f, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw H('Kasa dosyası okunamadı'); }
  let d; try { d = JSON.parse(s); } catch (e) { throw H('Kasa dosyası okunamadı (bozuk)'); }
  if (!d || d.orvk !== 2 || !d.kdf || !d.sar || !d.sar.parola || !d.sar.kurtarma || !d.sar.kurtarmaTuz || !d.kayitlar || typeof d.kayitlar !== 'object') throw H('Kasa dosyası tanınmadı');
  if (!d.cihaz) d.cihaz = { acik: false, sir: null };
  return d;
}
function dosyaYaz(f, d) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = f + '.yaz', fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(d), null, 'utf8'); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, f);
}

// ---------- CSV (Google Şifre Yöneticisi / Chrome: name,url,username,password,note) ----------
function csvAyristir(s) {
  s = String(s).replace(/^﻿/, '');
  const satirlar = []; let alan = '', satir = [], q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { alan += '"'; i++; } else q = false; } else alan += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { satir.push(alan); alan = ''; }
    else if (ch === '\n') { satir.push(alan); satirlar.push(satir); satir = []; alan = ''; }
    else if (ch !== '\r') alan += ch;
  }
  if (alan !== '' || satir.length) { satir.push(alan); satirlar.push(satir); }
  return satirlar.filter(r => r.some(x => x !== ''));
}
const csvAlan = v => { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) || /^\s|\s$/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function csvSatirlari(metin) {
  const r = csvAyristir(metin); if (!r.length) throw H('CSV dosyası boş');
  const bas = r[0].map(x => String(x).trim().toLowerCase()), sut = a => bas.findIndex(x => a.indexOf(x) >= 0);
  const ix = { site: sut(['name', 'title', 'ad']), url: sut(['url', 'website', 'adres']), kullanici: sut(['username', 'login', 'kullanıcı adı', 'kullanici']), parola: sut(['password', 'parola', 'şifre']), not: sut(['note', 'notes', 'not']) };
  if (ix.parola < 0 || (ix.url < 0 && ix.site < 0) || ix.kullanici < 0) throw H('CSV sütunları tanınmadı (name, url, username, password beklenir)');
  const al = (s, k) => ix[k] >= 0 ? String(s[ix[k]] == null ? '' : s[ix[k]]) : '';
  return r.slice(1).map(s => ({ site: al(s, 'site').trim(), url: al(s, 'url').trim(), kullanici: al(s, 'kullanici').trim(), parola: al(s, 'parola'), not: al(s, 'not') }));
}
function host(u) { try { return new URL(/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) { return ''; } }
const eslesme = (site, url, kul) => (host(url) || String(site || '').trim().toLowerCase()) + '|' + String(kul || '').trim().toLowerCase();

// ---------- kayıt türü / kaynak (0.9.56) ----------
// Tür: 'parola' ya da 'api' (API anahtarı: servis=site, anahtar adı=kullanici, değer=parola alanında şifreli). Kaynak: hangi Google hesabından geldiği; elle eklenen "Elle".
// Eski kasa (0.9.54) kayıtlarında tür/kaynak yoktur ya da kaynak "CSV"dir: açılırken "parola" + "Elle" sayılır (bellekte; dosya kayıt düzenlenince yeni biçimle yazılır), veri kaybı yok.
const TUR = KST.IDS, ORTAM = ['canli', 'test'];
const GUN_TARIH = /^\d{4}-\d{2}-\d{2}$/;
const kaynakAd = v => { const k = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60); return !k || k === 'CSV' ? 'Elle' : k; };
function metaYukselt(m) { if (!m || typeof m !== 'object') return m; m.tur = KST.norm(m.tur); m.platform = KST.platNorm(m.platform) || KST.platTahmin(m.url, m.tur); m.kaynak = kaynakAd(m.kaynak); return m; }
const gunTarih = v => GUN_TARIH.test(String(v || '')) && !isNaN(Date.parse(v)) ? String(v) : '';

// ---------- doğrulama ----------
const metin = (v, en) => String(v == null ? '' : v).slice(0, en);
const KIMLIK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function kimlikDenetle(id) { if (!KIMLIK.test(String(id || ''))) throw H('Kayıt bulunamadı'); return id; }

// ========== Kasa ==========
// secenek: { dosya: () => yol|null, simdi?: () => ms, pano?: {yaz(s), oku()}, zamanla?: (fn, ms) => any, kilitlendi?: () => void,
//            cihaz?: { var(): bool, sifrele(Buffer) => metin, coz(metin) => Buffer } }  (Electron'da safeStorage / DPAPI)
function olustur(secenek) {
  const sec = Object.assign({ simdi: () => Date.now(), zamanla: (fn, ms) => { const t = setTimeout(fn, ms); if (t.unref) t.unref(); return t; } }, secenek);
  let A = null, PH = null, D = null, META = new Map(), sonEtkin = 0, panoH = null, CSV = null, disaKlasor = null;
  const yol = () => { const f = sec.dosya(); if (!f) throw H('Veri klasörü kullanılamıyor; kasa açılamaz'); return f; };
  const acikMi = () => !!A;
  const ister = () => { if (!A) throw H('Kasa kilitli'); sonEtkin = sec.simdi(); };
  const ayar = () => Object.assign({}, AYAR_VARSAYILAN, D && D.ayar || {});
  const bekleSn = d => { const n = d && d.hata && d.hata.n || 0; if (n < 5) return 0; const sure = Math.min(3600, 30 * Math.pow(2, n - 5)) * 1000, kalan = d.hata.son + sure - sec.simdi(); return kalan > 0 ? Math.ceil(kalan / 1000) : 0; };
  const kaydet = () => dosyaYaz(yol(), D);
  let parolaZamani = 0, BD = null; // son parolalı giriş (bellek); telefonla kurtarmada bekleyen DEK
  const bdSil = () => { if (BD) BD.dek.fill(0); BD = null; };
  // Parolayla giriş/değişim: eşli kasada dosyaya da yazılır; eşli olmayan (eski) kasaya alan eklenmez
  const parolaIzi = () => { parolaZamani = sec.simdi(); if (!D.telefon) return false; D.sonParola = parolaZamani; D.telefon.red = 0; return true; };
  // 0.9.149 · Telefona geçmemiş yerel değişiklikler: yalnız kayıt kimlikleri (kasa dosyasında). Eşitlemeyle GELEN kayıt eklenmez.
  const esD = () => D.es || (D.es = { son: '', bek: [] });
  const degisti = id => { const e = esD(); if (e.bek.indexOf(id) < 0) e.bek.push(id); };
  const gunAdi = () => { const t = new Date(sec.simdi()); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const phHesap = p => crypto.createHmac('sha256', PH).update(String(p), 'utf8').digest('hex');

  function metaYaz(id, m) { D.kayitlar[id] = Object.assign({}, D.kayitlar[id], { m: sifrele(A, aadM(id), m) }); META.set(id, m); }
  function gizliOku(id) { const r = D.kayitlar[id]; if (!r || !META.has(id)) throw H('Kayıt bulunamadı'); return coz(A, aadS(id), r.s); }
  function gizliYaz(id, s) { D.kayitlar[id] = Object.assign({}, D.kayitlar[id], { s: sifrele(A, aadS(id), s) }); }
  const cihazVar = () => { try { return !!(sec.cihaz && sec.cihaz.var()); } catch (e) { return false; } };
  function cihazSir() {
    if (!sec.cihaz) throw H(CIHAZ_HATA);
    let b; try { b = sec.cihaz.coz(D.cihaz.sir); } catch (e) { b = null; }
    if (!b || b.length !== 32) throw H(CIHAZ_HATA); return b;
  }
  // Parola sarımının anahtarı: Argon2id(parola); cihaz bağı açıksa HKDF(Argon2id(parola) ‖ cihaz sırrı)
  async function parolaKek(parola, kdf) {
    const k = await anahtarTuret(String(parola == null ? '' : parola), kdf || D.kdf);
    if (!D.cihaz || !D.cihaz.acik) return k;
    let sir; try { sir = cihazSir(); } catch (e) { k.fill(0); throw e; }
    const b = Buffer.concat([k, sir]); k.fill(0); sir.fill(0);
    try { return hkdf(b, null, 'orvk-cihaz'); } finally { b.fill(0); }
  }
  async function parolaDogru(parola) {
    let k; try { k = await parolaKek(parola); } catch (e) { return false; }
    const d = ac_(k, AAD_P, D.sar.parola); k.fill(0); if (!d) return false; d.fill(0); return true;
  }
  async function parolaSar(parola, dek) { // yeni tuzla Argon2id; PBKDF2 kasası Argon2id'ye geçer
    const kdf = yeniKdf(argon2id ? { ad: 'argon2id', m: (D.kdf && D.kdf.ad === 'argon2id' ? D.kdf : KDF_VARSAYILAN).m, t: (D.kdf && D.kdf.ad === 'argon2id' ? D.kdf : KDF_VARSAYILAN).t, p: (D.kdf && D.kdf.ad === 'argon2id' ? D.kdf : KDF_VARSAYILAN).p } : null);
    const k = await parolaKek(parola, kdf); try { D.kdf = kdf; D.sar.parola = sar(k, AAD_P, dek); } finally { k.fill(0); }
  }
  function kurtarmaSar(dek) { const anahtar = yeniKurtarma(), tuz = crypto.randomBytes(16).toString('base64'), k = kurtarmaKek(anahtar, tuz); try { D.sar.kurtarma = sar(k, AAD_K, dek); D.sar.kurtarmaTuz = tuz; } finally { k.fill(0); } return anahtar; }
  function hataSay() { D.hata = { n: (D.hata && D.hata.n || 0) + 1, son: sec.simdi() }; kaydet(); return bekleSn(D); }
  function acilis(dek, parolali) { // DEK elde; meta parçaları çöz, eski silinenleri temizle
    A = dek; PH = hkdf(A, null, 'orvk-ph'); META = new Map();
    for (const id of Object.keys(D.kayitlar)) { try { META.set(id, metaYukselt(coz(A, aadM(id), D.kayitlar[id].m))); } catch (e) { K.kilitle(); throw H('Kasa dosyası bozuk ya da değiştirilmiş'); } }
    const sinir = sec.simdi() - SILINEN_GUN * 864e5; let degisti = !!(D.hata && D.hata.n);
    for (const [id, m] of META) if (m.silindi && Date.parse(m.silindi) < sinir) { delete D.kayitlar[id]; META.delete(id); degisti = true; }
    D.hata = { n: 0, son: 0 }; if (parolali && parolaIzi()) degisti = true; if (degisti) kaydet();
    sonEtkin = sec.simdi();
  }
  function panoTemizle(zorla) {
    if (!panoH || !sec.pano) return; let su = ''; try { su = sec.pano.oku() || ''; } catch (e) {}
    if (zorla === 'hep' || sha(su) === panoH) { try { sec.pano.yaz(''); } catch (e) {} }
    panoH = null;
  }

  // Aynı site + kullanıcı adı: önce aynı kaynaktaki kayıt; yoksa başka kaynaktaki (API anahtarları çakışmaya girmez)
  function csvMevcut(kaynak) {
    const harita = new Map();
    for (const [id, m] of META) { if (m.silindi || m.tur === 'api') continue; const e = eslesme(m.site, m.url, m.kullanici), x = harita.get(e); if (!x || (!x.ayni && m.kaynak === kaynak)) harita.set(e, { id, ayni: m.kaynak === kaynak }); }
    return e => harita.get(e) || null;
  }
  // ---------- telefonla açma: dosya yardımcıları ----------
  const telOku = () => { if (A) return D; const d = dosyaOku(yol()); if (!d) throw H('Kasa henüz kurulmadı'); return d; };
  const telVar = d => !!(d.telefon && d.telefon.v === 1 && d.telefon.eid && d.sar.telefon && d.sar.telefon.v === 1);
  const sureDoldu = d => !d.sonParola || sec.simdi() - d.sonParola > TEL_SURE;
  function telSirCoz(d) { // safeStorage(P‖S_pc) → 64 bayt
    if (!telVar(d)) throw H(E5);
    let b = null; try { if (sec.cihaz) b = sec.cihaz.coz(d.telefon.sirlar); } catch (e) { b = null; }
    if (!b || b.length !== 64) throw H(E7); return b;
  }
  // Yeni kopya diske yazılmadan bellekteki D değişmez; yazma hatasında eski dosya ve eski D kalır
  function telYaz(degistir) { const y = JSON.parse(JSON.stringify(telOku())); degistir(y); dosyaYaz(yol(), y); D = y; }
  function yedekAlZorunlu(hedef) {
    if (!hedef) throw H('Yedek alınamadı; kasa değiştirilmedi');
    try { fs.mkdirSync(path.dirname(hedef), { recursive: true }); fs.copyFileSync(yol(), hedef, fs.constants.COPYFILE_EXCL); } catch (e) { throw H('Yedek alınamadı; kasa değiştirilmedi'); }
  }
  // kTel ile DEK'i açar (çağıran sıfırlar); parola deneme sayacına dokunmaz
  function telDek(d, kTel) {
    if (!Buffer.isBuffer(kTel) || kTel.length !== 32) throw H(E5);
    const sir = telSirCoz(d), kek = KTM.telefonKek(kTel, sir.subarray(32), Buffer.from(String(d.sar.telefon.tuz || ''), 'base64')); sir.fill(0);
    const dek = ac_(kek, KTM.telefonAad(d.telefon.eid), d.sar.telefon.veri); kek.fill(0);
    if (!dek) throw H(E5); return dek;
  }

  const K = {
    KATEGORI, AYAR_SECENEK,
    // --- Telefonla aç (0.9.156): yalnız ana süreç. Anahtar döndüren işlevler (telSirlar, telEkle, telKPc) arayüze bağlanmaz. ---
    telDurum() {
      const d = telOku(); if (!telVar(d)) return { esli: false };
      const t = d.telefon; return { esli: true, ad: t.ad, eid: t.eid, olusturma: t.olusturma, adresler: (t.adresler || []).slice(), red: t.red || 0, kapali: (t.red || 0) >= TEL_RED, sureDoldu: sureDoldu(d) };
    },
    telSirlar() { const d = telOku(), sir = telSirCoz(d), p = Buffer.from(sir.subarray(0, 32)); sir.fill(0); return { eid: d.telefon.eid, p }; },
    async parolaDenetle(parola) { ister(); return (await parolaDogru(parola)) ? { ok: true } : { hata: 'Ana parola yanlış' }; },
    // o: { kTel(32), p(32), eid(16), ad, adresler, telKasaVar }. Eşleştirmede eskisinin üstüne yazar. kPc yalnız telefonda kasa varsa döner.
    telEkle(o, yedekYolu) {
      ister(); o = o || {};
      const b = (x, n) => Buffer.isBuffer(x) && x.length === n;
      if (!b(o.kTel, 32) || !b(o.p, 32) || !b(o.eid, 16)) throw H('Eşleştirme tamamlanmadı. Yeni QR ile yeniden dene.');
      if (!cihazVar()) throw H(E15);
      const eid = o.eid.toString('base64'), sPc = crypto.randomBytes(32), tuz = crypto.randomBytes(16), ikili = Buffer.concat([o.p, sPc]);
      const kek = KTM.telefonKek(o.kTel, sPc, tuz), kPc = o.telKasaVar ? crypto.randomBytes(32) : null;
      try {
        let sirlar; try { sirlar = sec.cihaz.sifrele(ikili); } catch (e) { throw H(E15); }
        const telefon = { v: 1, eid, ad: metin(o.ad, 60), olusturma: new Date(sec.simdi()).toISOString(), adresler: (Array.isArray(o.adresler) ? o.adresler : []).map(x => metin(x, 45)).slice(0, 8), sirlar, red: 0 };
        if (kPc) telefon.ters = sar(A, KTM.tersAad(eid), kPc);
        const sarim = { v: 1, tuz: tuz.toString('base64'), veri: sar(kek, KTM.telefonAad(eid), A) };
        yedekAlZorunlu(yedekYolu);
        telYaz(y => { y.telefon = telefon; y.sar.telefon = sarim; if (parolaZamani) y.sonParola = parolaZamani; });
        return { ok: true, kPc };
      } catch (e) { if (kPc) kPc.fill(0); throw e; } finally { sPc.fill(0); kek.fill(0); ikili.fill(0); }
    },
    async telKaldir(parola) {
      ister(); if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      telYaz(y => { delete y.telefon; delete y.sar.telefon; });
      return { ok: true };
    },
    // Kullanıcı reddi ya da ac2 sonrası zaman aşımı
    telRed() { if (!telVar(telOku())) return { red: 0, kapali: false }; telYaz(y => { y.telefon.red = Math.min(TEL_RED, (y.telefon.red || 0) + 1); }); return { red: D.telefon.red, kapali: D.telefon.red >= TEL_RED }; },
    // Ters kurtarma anahtarı: yalnız açık kasada; yoksa null. Çağıran sıfırlar.
    telKPc() { ister(); if (!telVar(D) || !D.telefon.ters) return null; const k = ac_(A, KTM.tersAad(D.telefon.eid), D.telefon.ters); if (!k) throw H(E5); return k; },
    telAc(kTel) {
      if (A) throw H('Kasa zaten açık');
      const d = telOku(); if (!telVar(d)) throw H(E5);
      if ((d.telefon.red || 0) >= TEL_RED) throw H(E4);
      if (sureDoldu(d)) throw H(E6);
      const dek = telDek(d, kTel); D = d; bdSil(); acilis(dek);
      return { ok: true };
    },
    // Telefonla kurtarma, 1. adım: telefon onayı geldi. DEK 120 sn bellekte; dosya değişmez. 7 gün sınırı uygulanmaz.
    telKurtarHazirla(kTel) {
      if (A) throw H('Kasa zaten açık');
      const d = telOku(); if (!telVar(d)) throw H(E5);
      if ((d.telefon.red || 0) >= TEL_RED) throw H(E4);
      const dek = telDek(d, kTel); bdSil();
      const bd = BD = { dek, son: sec.simdi() + TEL_PAROLA_SN * 1000 };
      sec.zamanla(() => { if (BD === bd) bdSil(); }, TEL_PAROLA_SN * 1000);
      return { ok: true, sn: TEL_PAROLA_SN };
    },
    // 2. adım: bilgisayardaki son onaydan SONRA çağrılır. Yedek → yalnız parola sarımı yenilenir → açılır.
    async telYeniParola(yeni, yedekYolu) {
      yeni = String(yeni || ''); if (yeni.length < EN_AZ_PAROLA) throw H('Yeni ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
      if (!BD || sec.simdi() > BD.son) { bdSil(); throw H('Süre doldu. Telefonla yeniden onayla.'); }
      const d = dosyaOku(yol()); if (!d || !telVar(d)) { bdSil(); throw H(E5); }
      yedekAlZorunlu(yedekYolu);
      const bd = BD, dek = Buffer.from(bd.dek); D = d;
      try {
        await parolaSar(yeni, dek);
        if (BD !== bd) throw H('İşlem iptal edildi'); // bu arada kilit/iptal
        delete D.ipucu; parolaIzi(); D.hata = { n: 0, son: 0 }; kaydet();
      } catch (e) { dek.fill(0); D = null; throw e; }
      bdSil(); acilis(dek);
      return { ok: true };
    },
    telIptal() { bdSil(); return { ok: true }; },
    acikMi,
    durum() {
      let f; try { f = sec.dosya(); } catch (e) { f = null; }
      if (!f) return { kurulu: false, engel: true, acik: false };
      if (!A) { try { D = dosyaOku(f); } catch (e) { return { kurulu: true, bozuk: true, hata: e instanceof KasaHata ? e.message : 'Kasa dosyası okunamadı', acik: false }; } }
      return { kurulu: !!D, acik: acikMi(), ayar: ayar(), bekleSn: bekleSn(D), kdf: D ? D.kdf.ad : null, argon: !!argon2id, cihaz: !!(D && D.cihaz && D.cihaz.acik), cihazVar: cihazVar(), ipucu: (D && D.ipucu) || '',
        esBekle: acikMi() && D.es ? D.es.bek.length : 0, esSon: (D && D.es && D.es.son) || '', esErtelendi: !!(D && D.es && D.es.ertele === gunAdi()) };
    },
    async kur(parola, ozelKdf) {
      const f = yol(); if (fs.existsSync(f)) throw H('Bu bilgisayarda zaten bir kasa var');
      parola = String(parola || ''); if (parola.length < EN_AZ_PAROLA) throw H('Ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
      const kdf = yeniKdf(ozelKdf), k = await anahtarTuret(parola, kdf), dek = crypto.randomBytes(32);
      D = { orvk: 2, olusturma: new Date(sec.simdi()).toISOString(), kdf, sar: { parola: sar(k, AAD_P, dek) }, cihaz: { acik: false, sir: null }, ayar: Object.assign({}, AYAR_VARSAYILAN), hata: { n: 0, son: 0 }, kayitlar: {} };
      k.fill(0); const kurtarma = kurtarmaSar(dek);
      dosyaYaz(f, D); parolaZamani = sec.simdi();
      A = dek; PH = hkdf(A, null, 'orvk-ph'); META = new Map(); sonEtkin = sec.simdi();
      return { ok: true, kdf: kdf.ad, kurtarma }; // kurtarma anahtarı yalnız bu yanıtta bir kez döner; hiçbir yere yazılmaz
    },
    async ac(parola) {
      const f = yol(); D = dosyaOku(f); if (!D) throw H('Kasa henüz kurulmadı');
      const b = bekleSn(D); if (b) return { hata: 'Çok fazla hatalı deneme. ' + b + ' sn sonra yeniden dene.', bekleSn: b };
      let k; try { k = await parolaKek(parola); } catch (e) { if (e instanceof KasaHata && e.message === CIHAZ_HATA) return { hata: CIHAZ_HATA, cihaz: true }; throw e; }
      const dek = ac_(k, AAD_P, D.sar.parola); k.fill(0);
      if (!dek) { const b2 = hataSay(); return { hata: 'Ana parola yanlış' + (b2 ? '. ' + b2 + ' sn beklemelisin.' : ''), bekleSn: b2, deneme: D.hata.n }; }
      bdSil(); acilis(dek, true);
      return { ok: true };
    },
    // Parolamı unuttum: kurtarma anahtarı DEK'i açar, yeni ana parolayla yalnız DEK yeniden sarılır.
    // Başka bilgisayarda (cihaz sırrı açılamıyorsa) cihaz bağı kapatılır ve uyarı döner.
    async kurtarmaIleAc(anahtar, yeni) {
      const f = yol(); D = dosyaOku(f); if (!D) throw H('Kasa henüz kurulmadı');
      yeni = String(yeni || ''); if (yeni.length < EN_AZ_PAROLA) throw H('Yeni ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
      const b = bekleSn(D); if (b) return { hata: 'Çok fazla hatalı deneme. ' + b + ' sn sonra yeniden dene.', bekleSn: b };
      const k = kurtarmaKek(anahtar, D.sar.kurtarmaTuz), dek = ac_(k, AAD_K, D.sar.kurtarma); k.fill(0);
      if (!dek) { const b2 = hataSay(); return { hata: 'Kurtarma anahtarı yanlış' + (b2 ? '. ' + b2 + ' sn beklemelisin.' : ''), bekleSn: b2 }; }
      let uyari = null;
      if (D.cihaz && D.cihaz.acik) { try { cihazSir().fill(0); } catch (e) { D.cihaz = { acik: false, sir: null }; uyari = 'Kasa başka bir bilgisayardan ya da Windows hesabından açıldı; cihaz bağı kapatıldı. İstersen Ayarlar’dan bu bilgisayar için yeniden aç.'; } }
      try { await parolaSar(yeni, dek); } catch (e) { dek.fill(0); throw e; }
      kaydet(); bdSil(); acilis(dek, true);
      return { ok: true, uyari };
    },
    kilitle() {
      panoTemizle(); bdSil();
      if (A) A.fill(0); if (PH) PH.fill(0); A = null; PH = null; META = new Map(); CSV = null; disaKlasor = null;
      try { if (sec.kilitlendi) sec.kilitlendi(); } catch (e) {}
      return { ok: true };
    },
    etkin() { if (A) sonEtkin = sec.simdi(); return { ok: true }; },
    denetle() { if (A && sec.simdi() - sonEtkin > ayar().kilitDk * 60000) { K.kilitle(); return true; } return false; },
    liste() {
      ister(); const say = {};
      const kk = {}; // aynı site + kullanıcı adı kaç farklı kaynakta
      for (const m of META.values()) { if (m.silindi || m.tur === 'api') continue; if (m.ph) (say[m.ph] || (say[m.ph] = [])).push(m); const e = eslesme(m.site, m.url, m.kullanici); (kk[e] = kk[e] || new Set()).add(m.kaynak); }
      // "Tekrar": aynı parola yalnız FARKLI hizmetlerde kullanılıyorsa
      const tekrarli = new Set(Object.keys(say).filter(p => say[p].length > 1 && !KST.tekHizmet(say[p])));
      const simdi = sec.simdi(), bugun = Date.parse(new Date(simdi).toISOString().slice(0, 10));
      return [...META.entries()].map(([id, m]) => ({ id, site: m.site, url: m.url, kullanici: m.kullanici, kategori: m.kategori, etiketler: m.etiketler || [], olusturma: m.olusturma, degisim: m.degisim,
        parolaDegisim: m.parolaDegisim || m.olusturma, guc: m.tur === 'api' ? null : m.guc, tekrar: m.tur !== 'api' && !m.silindi && !!m.ph && tekrarli.has(m.ph),
        eski: m.tur !== 'api' && Date.parse(m.parolaDegisim || m.olusturma) < simdi - 365 * 864e5,
        ikiKaynak: m.tur !== 'api' && !m.silindi && (kk[eslesme(m.site, m.url, m.kullanici)] || new Set()).size > 1,
        tur: m.tur, platform: KST.platNorm(m.platform) || KST.platTahmin(m.url, m.tur), paket: KST.androidPaket(m.url), dogrulandi: m.dogrulandi || '', ortam: m.tur === 'api' ? (m.ortam || 'canli') : undefined, sonKullanma: m.tur === 'api' ? (m.sonKullanma || '') : undefined,
        kalanGun: m.tur === 'api' && m.sonKullanma ? Math.round((Date.parse(m.sonKullanma) - bugun) / 864e5) : null,
        kaynak: m.kaynak, silindi: m.silindi || null }))
        .sort((a, b) => String(a.site).localeCompare(String(b.site), 'tr'));
    },
    kayitAc(id) { ister(); kimlikDenetle(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); const s = gizliOku(id); return Object.assign({ id }, m, { ph: undefined, not: s.not || '', gecmisSay: (s.gecmis || []).length,
      kurtarmaParolaVar: !!s.kurtarmaParola, kurtarmaEposta: s.kurtarmaEposta || '', cihazlar: s.cihazlar || [] }); }, // kurtarma şifresi yalnız göster/kopyala ile verilir
    parolaGoster(id, alan) { ister(); kimlikDenetle(id); const s = gizliOku(id); return { parola: (alan === 'kurtarma' ? s.kurtarmaParola : s.parola) || '', sn: ayar().gosterSn }; },
    async gecmis(id, parola) {
      ister(); kimlikDenetle(id); if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      return { gecmis: (gizliOku(id).gecmis || []).map(x => ({ parola: x.parola, tarih: x.tarih })) };
    },
    kaydetKayit(o) {
      ister(); o = o || {};
      const site = metin(o.site, 200).trim(); if (!site) throw H('Site adı boş olamaz');
      const yeni = !o.id, id = yeni ? crypto.randomUUID() : kimlikDenetle(o.id);
      if (!yeni && !META.has(id)) throw H('Kayıt bulunamadı');
      const eskiM = META.get(id) || {}, eskiS = yeni ? { parola: '', not: '', gecmis: [] } : gizliOku(id), tarih = new Date(sec.simdi()).toISOString();
      // 0.9.62 · düzenlemede boş parola "değiştirme" demektir (eski parolayı sessizce silmez)
      const parola = o.parola == null || (!yeni && o.parola === '') ? eskiS.parola : metin(o.parola, 1000);
      if (yeni && !parola) throw H(o.tur === 'api' ? 'Anahtar değeri boş olamaz' : 'Parola boş olamaz');
      const gecmis = (eskiS.gecmis || []).slice();
      if (!yeni && o.parola != null && parola !== eskiS.parola && eskiS.parola) gecmis.unshift({ parola: eskiS.parola, tarih: eskiM.parolaDegisim || eskiM.olusturma || tarih });
      const kat = KATEGORI.indexOf(o.kategori) >= 0 ? o.kategori : 'Diğer';
      const tur = yeni ? KST.norm(o.tur) : KST.norm(eskiM.tur); // tür kayıt oluşunca sabit
      const kaynak = o.kaynak != null ? kaynakAd(o.kaynak) : (eskiM.kaynak || 'Elle');
      const urlSon = o.url == null ? (eskiM.url || '') : metin(o.url, 2000).trim(); // 0.9.63 · platform: elle seçilen > kayıttaki > adresten tahmin
      const platform = KST.platNorm(o.platform) || (yeni ? KST.platTahmin(urlSon, tur) : (KST.platNorm(eskiM.platform) || KST.platTahmin(urlSon, tur)));
      const etiketler = (Array.isArray(o.etiketler) ? o.etiketler : []).map(x => metin(x, 40).trim()).filter(Boolean).slice(0, 20);
      const m = { site, url: o.url == null ? (eskiM.url || '') : metin(o.url, 2000).trim(), kullanici: metin(o.kullanici, 300).trim(), kategori: kat, etiketler, olusturma: eskiM.olusturma || tarih, degisim: tarih,
        parolaDegisim: parola !== eskiS.parola || yeni ? tarih : (eskiM.parolaDegisim || eskiM.olusturma || tarih), guc: KSG.hesap(parola).seviye, ph: phHesap(parola), kaynak, tur, platform };
      // 0.9.61 · "Güncel" işareti: parola ya da kullanıcı adı değişince kendiliğinden kalkar
      if (!yeni && eskiM.dogrulandi && parola === eskiS.parola && m.kullanici === (eskiM.kullanici || '')) m.dogrulandi = eskiM.dogrulandi;
      if (tur === 'api') { m.ortam = ORTAM.indexOf(o.ortam) >= 0 ? o.ortam : (eskiM.ortam || 'canli'); m.anahtarTarih = o.anahtarTarih != null ? gunTarih(o.anahtarTarih) : (eskiM.anahtarTarih || ''); m.sonKullanma = o.sonKullanma != null ? gunTarih(o.sonKullanma) : (eskiM.sonKullanma || ''); }
      const ek = KST.ekBirlestir(eskiS, o);
      if (o.kurtarmaEposta != null && ek.kurtarmaEposta && !KST.epostaGecerli(ek.kurtarmaEposta)) throw H('Kurtarma e-postası geçerli bir adres değil');
      gizliYaz(id, Object.assign({ parola, not: o.not == null ? (eskiS.not || '') : metin(o.not, 5000), gecmis: gecmis.slice(0, GECMIS_EN) }, ek));
      metaYaz(id, m); degisti(id); kaydet();
      return { ok: true, id };
    },
    // 0.9.61 · "✓ Çalışıyor / Güncel": doğrulama tarihi şifreli kayıt meta verisinde; açık=false işareti kaldırır. degisim ilerler ki eşitlemede kazansın.
    dogrula(id, acik) {
      ister(); kimlikDenetle(id); const m = META.get(id); if (!m || m.silindi) throw H('Kayıt bulunamadı');
      const t = new Date(sec.simdi()).toISOString(), y = Object.assign({}, m, { degisim: t }); if (acik === false) delete y.dogrulandi; else y.dogrulandi = t;
      metaYaz(id, y); degisti(id); kaydet(); return { ok: true, dogrulandi: y.dogrulandi || '' };
    },
    sil(id) { ister(); kimlikDenetle(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); metaYaz(id, Object.assign({}, m, { silindi: new Date(sec.simdi()).toISOString(), degisim: new Date(sec.simdi()).toISOString() })); degisti(id); kaydet(); return { ok: true }; },
    geriAl(id) { ister(); kimlikDenetle(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); const y = Object.assign({}, m, { degisim: new Date(sec.simdi()).toISOString() }); delete y.silindi; metaYaz(id, y); degisti(id); kaydet(); return { ok: true }; },
    // 0.9.59 · Ana parola ipucu: kilit açılmadan okunabilmesi için ŞİFRESİZ saklanır (dosya başlığında). Parolayı ya da bir parçasını içeremez.
    // Yazmak/silmek için kasa açık olmalı; yazarken ana parola yeniden sorulur ve ipucuyla karşılaştırılır (parola loga/hataya yazılmaz).
    async ipucuYaz(metinGirdi, parola) {
      ister(); const t = String(metinGirdi == null ? '' : metinGirdi).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
      if (!t) { delete D.ipucu; kaydet(); return { ok: true, ipucu: '' }; }
      if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      if (ipucuParolaIcerir(t, parola)) return { hata: 'İpucu parolanı ele veriyor. Başka bir şey yaz.' };
      D.ipucu = t; kaydet(); return { ok: true, ipucu: t };
    },
    // 0.9.59 · Telefonla eşitleme (kasa-lan.js): kayıtlar yalnız açık kasadan, ana süreçte, uçtan uca şifreli kanala verilir. Parola dışında log yok.
    esBekleyen() { return acikMi() && D.es ? D.es.bek.slice() : []; },
    // Başarılı eşitleme: başlarken bekleyen kimlikler düşer
    esTamam(idler) { if (!D) return; const e = esD(), s = new Set(idler || []); e.bek = e.bek.filter(x => !s.has(x)); e.son = new Date(sec.simdi()).toISOString(); delete e.ertele; kaydet(); },
    esErtele() { ister(); esD().ertele = gunAdi(); kaydet(); return { ok: true }; },
    esDisa() {
      ister(); return [...META.entries()].map(([id, m]) => ({ id, m: Object.assign({}, m, { ph: undefined }), s: gizliOku(id) }));
    },
    // Gelen kayıtlar: kimlik+biçim denetlenir; aynı kimlikte daha yeni değişiklik kazanır; farklı kimlikli ama aynı site+kullanıcı+kaynak+tür+parola kayıt tekrar eklenmez.
    esIce(liste) {
      ister(); let yeni = 0, guncel = 0, atla = 0;
      if (!Array.isArray(liste)) throw H('Eşitleme verisi geçersiz');
      const parmak = (m, s) => eslesme(m.site, m.url, m.kullanici) + '|' + m.kaynak + '|' + m.tur + '|' + sha(String(s.parola || ''));
      const var_ = new Map(); for (const [id, m] of META) { try { var_.set(parmak(m, gizliOku(id)), id); } catch (e) {} }
      for (const r of liste.slice(0, 20000)) {
        if (!r || !KIMLIK.test(String(r.id || '')) || !r.m || typeof r.m !== 'object' || !r.s || typeof r.s !== 'object') { atla++; continue; }
        const m = metaYukselt({ site: metin(r.m.site, 200).trim(), url: metin(r.m.url, 2000).trim(), kullanici: metin(r.m.kullanici, 300).trim(), kategori: KATEGORI.indexOf(r.m.kategori) >= 0 ? r.m.kategori : 'Diğer',
          etiketler: (Array.isArray(r.m.etiketler) ? r.m.etiketler : []).map(x => metin(x, 40).trim()).filter(Boolean).slice(0, 20), olusturma: metin(r.m.olusturma, 40), degisim: metin(r.m.degisim, 40),
          parolaDegisim: metin(r.m.parolaDegisim, 40), kaynak: r.m.kaynak, tur: r.m.tur, platform: r.m.platform });
        if (r.m.dogrulandi && !isNaN(Date.parse(r.m.dogrulandi)) && !(Date.parse(r.m.dogrulandi) < Date.parse(m.parolaDegisim || 0))) m.dogrulandi = String(r.m.dogrulandi).slice(0, 40);
        if (!m.site || isNaN(Date.parse(m.degisim))) { atla++; continue; }
        if (m.tur === 'api') { m.ortam = ORTAM.indexOf(r.m.ortam) >= 0 ? r.m.ortam : 'canli'; m.anahtarTarih = gunTarih(r.m.anahtarTarih); m.sonKullanma = gunTarih(r.m.sonKullanma); }
        if (r.m.silindi && !isNaN(Date.parse(r.m.silindi))) m.silindi = String(r.m.silindi);
        const s = { parola: metin(r.s.parola, 1000), not: metin(r.s.not, 5000), gecmis: (Array.isArray(r.s.gecmis) ? r.s.gecmis : []).slice(0, GECMIS_EN).map(x => ({ parola: metin(x && x.parola, 1000), tarih: metin(x && x.tarih, 40) })) };
        m.guc = m.tur === 'api' ? undefined : KSG.hesap(s.parola).seviye; m.ph = phHesap(s.parola);
        const eski = META.get(r.id), ek = KST.ekAl(r.s); // karşı tarafın hiç bilmediği alan (eski sürüm) silme sayılmaz
        if (eski) {
          const fark = Date.parse(m.degisim) - Date.parse(eski.degisim || 0);
          if (fark > 0) { gizliYaz(r.id, Object.assign(s, KST.ekAl(gizliOku(r.id)), ek)); metaYaz(r.id, m); guncel++; continue; }
          if (fark === 0) { const y = gizliOku(r.id), eksik = Object.keys(ek).filter(k => !(k in y)); if (eksik.length) { eksik.forEach(k => { y[k] = ek[k]; }); gizliYaz(r.id, y); guncel++; continue; } }
          atla++; continue;
        }
        const p = parmak(m, s); if (var_.has(p)) { atla++; continue; }
        gizliYaz(r.id, Object.assign(s, ek)); metaYaz(r.id, m); var_.set(p, r.id); yeni++;
      }
      if (yeni || guncel) kaydet();
      return { yeni, guncel, atla };
    },
    uret(o) {
      o = o || {};
      if (o.mod === 'kelime') {
        const n = Math.max(4, Math.min(8, +o.kelime || 6)), w = [];
        for (let i = 0; i < n; i++) { let x = KELIMELER[crypto.randomInt(KELIMELER.length)]; if (o.buyuk !== false && i === 0) x = x[0].toUpperCase() + x.slice(1); w.push(x); }
        let p = w.join('-'), bit = n * Math.log2(KELIMELER.length);
        if (o.rakam !== false) { p += '-' + String(crypto.randomInt(100)).padStart(2, '0'); bit += Math.log2(100); }
        return { parola: p, bit: Math.round(bit), seviye: bit < 36 ? 1 : bit < 60 ? 2 : bit < 80 ? 3 : 4 };
      }
      const L = Math.max(8, Math.min(64, Math.round(+o.uzunluk || 20)));
      let setler = ['buyuk', 'kucuk', 'rakam', 'sembol'].filter(k => o[k] !== false).map(k => o.benzersiz ? SETLER[k].replace(BENZER, '') : SETLER[k]);
      if (!setler.length) setler = [SETLER.kucuk];
      const havuz = setler.join(''), c = [];
      setler.forEach(s => c.push(s[crypto.randomInt(s.length)]));
      while (c.length < L) c.push(havuz[crypto.randomInt(havuz.length)]);
      for (let i = c.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); const t = c[i]; c[i] = c[j]; c[j] = t; }
      const bit = Math.round(L * Math.log2(havuz.length));
      return { parola: c.join(''), bit, seviye: bit < 28 ? 0 : bit < 36 ? 1 : bit < 60 ? 2 : bit < 80 ? 3 : 4 };
    },
    _panoya(deger) {
      if (!sec.pano) throw H('Pano kullanılamıyor');
      sec.pano.yaz(deger); const h = sha(deger); panoH = h; const sn = ayar().panoSn;
      sec.zamanla(() => { if (panoH !== h) return; panoTemizle(); }, sn * 1000);
      return { ok: true, sn };
    },
    kopyala(id, alan) { ister(); kimlikDenetle(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); return K._panoya(alan === 'kullanici' ? (m.kullanici || '') : ((alan === 'kurtarma' ? gizliOku(id).kurtarmaParola : gizliOku(id).parola) || '')); },
    // "Siteyi aç / Programı aç": önce parola ana süreçte panoya (30 sn sonra temizlenir), sonra adres/program açılır. Parola arayüze, adrese ve loga gitmez.
    async siteAc(id) {
      ister(); kimlikDenetle(id); const m = META.get(id); if (!m) throw H('Kayıt bulunamadı'); if (m.silindi) throw H('Kayıt silinmiş');
      if (KST.platNorm(m.platform) === 'android' || KST.androidPaket(m.url)) throw H('Android uygulaması masaüstünde açılmaz; telefondan aç');
      const prog = m.tur === 'uygulama' ? programYolu(m.url) : null, web = prog ? null : acilirAdres(m.url);
      if (!prog && !web) throw H(m.tur === 'uygulama' ? 'Program yolu bulunamadı ya da geçerli değil (yalnız var olan yerel .exe/.lnk)' : 'Bu kaydın geçerli bir web adresi yok (yalnız http/https)');
      if (!sec.ac) throw H('Açma bu ortamda kullanılamıyor');
      K._panoya(gizliOku(id).parola || '');
      if (prog) { const hata = await sec.ac.yol(prog); if (hata) throw H('Program açılamadı'); } else await sec.ac.url(web);
      return { ok: true, tur: prog ? 'program' : 'adres' };
    },
    panoYaz(deger) { ister(); return K._panoya(metin(deger, 1000)); },
    ayarYaz(a) {
      ister(); a = a || {}; const y = ayar();
      for (const k of Object.keys(AYAR_SECENEK)) if (a[k] != null && AYAR_SECENEK[k].indexOf(+a[k]) >= 0) y[k] = +a[k];
      for (const k of ['kucukKilit', 'ekranKoru', 'esSor']) if (typeof a[k] === 'boolean') y[k] = a[k];
      D.ayar = y; kaydet(); return { ok: true, ayar: y };
    },
    async parolaDegistir(eski, yeni) {
      ister(); yeni = String(yeni || ''); if (yeni.length < EN_AZ_PAROLA) throw H('Yeni ana parola en az ' + EN_AZ_PAROLA + ' karakter olmalı');
      if (!(await parolaDogru(eski))) return { hata: 'Eski ana parola yanlış' };
      await parolaSar(yeni, A); parolaIzi(); kaydet(); // kayıtlar yeniden şifrelenmez
      return { ok: true };
    },
    // Yeni kurtarma anahtarı: ana parola ister; eskisi geçersiz olur. Yeni anahtar yalnız bu yanıtta bir kez döner.
    async kurtarmaYenile(parola) {
      ister(); if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      const kurtarma = kurtarmaSar(A); kaydet(); return { ok: true, kurtarma };
    },
    // Cihaz bağı (isteğe bağlı, varsayılan kapalı): parola sarımı ayrıca bu Windows hesabının safeStorage sırrına bağlanır.
    async cihazBag(acik, parola) {
      ister(); acik = acik === true;
      if (acik && !cihazVar()) throw H('Cihaz bağı bu bilgisayarda kullanılamıyor (Windows şifreleme hizmeti yok)');
      if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      const eski = D.cihaz;
      if (acik) { const sir = crypto.randomBytes(32); try { D.cihaz = { acik: true, sir: sec.cihaz.sifrele(sir) }; } catch (e) { throw H('Cihaz sırrı oluşturulamadı'); } finally { sir.fill(0); } }
      else D.cihaz = { acik: false, sir: null };
      try { await parolaSar(parola, A); } catch (e) { D.cihaz = eski; throw e; }
      kaydet(); return { ok: true, cihaz: acik };
    },
    // --- CSV içe aktarma: dosya yalnız main süreçte okunur; önizlemeye parola girmez ---
    // Akış olarak okunur; hiçbir yere kopyalanmaz, geçici dosya yazılmaz; okunan Buffer'lar iş bitince sıfırlanır (fill(0)).
    async csvOku(dosyaYolu, kaynak) {
      ister(); kaynak = kaynakAd(kaynak); let st; try { st = fs.lstatSync(dosyaYolu); } catch (e) { throw H('CSV dosyası açılamadı'); }
      if (!st.isFile() || st.size > CSV_EN_BUYUK) throw H('CSV dosyası çok büyük ya da geçersiz');
      const parca = [];
      try {
        await new Promise((ok, no) => { let top = 0; const r = fs.createReadStream(dosyaYolu, { highWaterMark: 64 * 1024 });
          r.on('data', c => { top += c.length; parca.push(c); if (top > CSV_EN_BUYUK) { r.destroy(); no(H('CSV dosyası çok büyük ya da geçersiz')); } });
          r.on('error', () => no(H('CSV dosyası açılamadı'))); r.on('end', ok); });
      } catch (e) { parca.forEach(c => c.fill(0)); throw e instanceof KasaHata ? e : H('CSV dosyası açılamadı'); }
      const tam = Buffer.concat(parca); parca.forEach(c => c.fill(0));
      let satirlar; try { satirlar = csvSatirlari(tam.toString('utf8')); } finally { tam.fill(0); }
      const mevcutBul = csvMevcut(kaynak), gorulen = {};
      const onizleme = satirlar.map((r, i) => {
        const e = eslesme(r.site, r.url, r.kullanici), mv = mevcutBul(e), durum = !r.parola ? 'bos' : mv ? 'var' : gorulen[e] ? 'tekrar' : 'yeni'; gorulen[e] = 1;
        return { i, site: r.site || host(r.url) || '(adsız)', url: r.url, kullanici: r.kullanici, durum, mevcut: mv ? mv.id : null, ayniKaynak: mv ? mv.ayni : null, mevcutKaynak: mv ? META.get(mv.id).kaynak : null };
      });
      CSV = { yol: dosyaYolu, satirlar, kaynak, uygulandi: false };
      const say = d => onizleme.filter(x => x.durum === d).length;
      return { ad: path.basename(dosyaYolu), kaynak, satir: onizleme.length, onizleme, sayi: { yeni: say('yeni'), var: say('var'), bos: say('bos'), tekrar: say('tekrar') } };
    },
    csvUygula(o) {
      ister(); if (!CSV || !CSV.satirlar) throw H('Önce bir CSV dosyası seç');
      o = o || {}; const secilen = new Set((Array.isArray(o.secilen) ? o.secilen : []).map(Number)), cak = o.cakisma || {};
      const kaynak = CSV.kaynak || 'Elle'; let mevcutBul = csvMevcut(kaynak);
      const sonuc = { eklenen: 0, guncellenen: 0, atlanan: 0, ayri: 0 };
      CSV.satirlar.forEach((r, i) => {
        if (!secilen.has(i) || !r.parola) { sonuc.atlanan++; return; }
        // Varsayılan: aynı kaynak → atla; farklı kaynak → ikisini tut. Üzerine yaz her zaman seçilebilir. Mevcut kayıt silinmez.
        const e = eslesme(r.site, r.url, r.kullanici), mv = mevcutBul(e), mevcut = mv && mv.id, karar = mv ? (['atla', 'yaz', 'ikisi'].indexOf(cak[i]) >= 0 ? cak[i] : (mv.ayni ? 'atla' : 'ikisi')) : 'yeni';
        const androidPk = KST.androidPaket(r.url), site = androidPk && (!r.site || /^[A-Za-z0-9._]+$/.test(r.site) && r.site.indexOf('.') > 0) ? KST.androidAd(androidPk) : (r.site || host(r.url) || '(adsız)');
        if (karar === 'atla') { sonuc.atlanan++; return; }
        if (karar === 'yaz') {
          const m = META.get(mevcut), s = gizliOku(mevcut), tarih = new Date(sec.simdi()).toISOString(), gecmis = (s.gecmis || []).slice();
          if (s.parola && s.parola !== r.parola) gecmis.unshift({ parola: s.parola, not: s.not || '', tarih: m.parolaDegisim || m.olusturma || tarih });
          gizliYaz(mevcut, Object.assign({}, s, { parola: r.parola, not: r.not || s.not || '', gecmis: gecmis.slice(0, GECMIS_EN) }));
          metaYaz(mevcut, Object.assign({}, m, { url: r.url || m.url, degisim: tarih, parolaDegisim: s.parola !== r.parola ? tarih : m.parolaDegisim, guc: KSG.hesap(r.parola).seviye, ph: phHesap(r.parola) }));
          sonuc.guncellenen++; degisti(mevcut); return;
        }
        const id = crypto.randomUUID(), tarih = new Date(sec.simdi()).toISOString();
        gizliYaz(id, { parola: r.parola, not: r.not || '', gecmis: [] });
        metaYaz(id, { site: karar === 'ikisi' && mv.ayni ? site + ' (içe aktarılan)' : site, url: r.url, kullanici: r.kullanici, kategori: 'Diğer', etiketler: [], olusturma: tarih, degisim: tarih, parolaDegisim: tarih,
          guc: KSG.hesap(r.parola).seviye, ph: phHesap(r.parola), kaynak, tur: 'web', platform: KST.platTahmin(r.url, 'web') });
        degisti(id);
        if (karar === 'ikisi') sonuc.ayri++; else { sonuc.eklenen++; mevcutBul = csvMevcut(kaynak); }
      });
      kaydet(); CSV.satirlar = null; CSV.uygulandi = true;
      return Object.assign({ ok: true }, sonuc);
    },
    // CSV'yi güvenli sil: YALNIZ kullanıcı düğmeye basıp onaylayınca; yol main'in kendi dosya seçim penceresinden gelir (arayüzden yol alınmaz).
    // Çöp kutusuna gönderilmez (orada düz metin kalırdı): üzerine rastgele bayt + fsync + kalıcı silme.
    csvSil() {
      if (!CSV || !CSV.yol) throw H('Silinecek CSV dosyası yok');
      const r = guvenliSil(CSV.yol); CSV = null; return r;
    },
    csvVazgec() { CSV = null; return { ok: true }; },
    // --- CSV dışa aktarma (Google biçimi) ---
    _disaKlasorAyarla(k) { ister(); disaKlasor = k || null; return { ok: !!k, klasor: disaKlasor }; },
    async disaAktar(o) {
      ister(); o = o || {};
      if (!disaKlasor) throw H('Önce kayıt klasörünü seç');
      if (!(await parolaDogru(o.parola))) return { hata: 'Ana parola yanlış' };
      if (o.onay !== true) throw H('Dosyanın şifresiz olduğunu onaylamalısın');
      const kat = Array.isArray(o.kategoriler) && o.kategoriler.length ? new Set(o.kategoriler) : null;
      const kay = Array.isArray(o.kaynaklar) && o.kaynaklar.length ? new Set(o.kaynaklar.map(kaynakAd)) : null;
      const satir = ['name,url,username,password,note']; let apiHaric = 0;
      for (const [id, m] of META) { if (m.silindi || (kat && !kat.has(m.kategori)) || (kay && !kay.has(m.kaynak))) continue; if (m.tur === 'api') { apiHaric++; continue; /* Google biçiminde API anahtarına yer yok */ } const s = gizliOku(id); satir.push([m.site, m.url, m.kullanici, s.parola, s.not].map(csvAlan).join(',')); }
      const d = new Date(sec.simdi()), p2 = n => String(n).padStart(2, '0'), ad = 'orvane-kasa-' + d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
      let f = path.join(disaKlasor, ad + '.csv');
      for (let i = 2; fs.existsSync(f) && i < 100; i++) f = path.join(disaKlasor, ad + '-' + i + '.csv');
      try { fs.writeFileSync(f, satir.join('\n') + '\n', { encoding: 'utf8', flag: 'wx' }); } catch (e) { throw H('Dosya yazılamadı; klasöre yazma izni yok olabilir'); }
      disaKlasor = null; D.sonDisa = sifrele(A, AAD_SD, { yol: f, tarih: new Date(sec.simdi()).toISOString() }); kaydet(); // yol kasada şifreli durur
      return { ok: true, dosya: f, kayit: satir.length - 1, apiHaric };
    },
    // Son dışa aktarılan dosya (Ayarlar'da "Güvenli sil" için). Yol arayüze gitmez; yalnız ad ve durum.
    disaDurum() {
      ister(); if (!D.sonDisa) return { yok: true };
      let o; try { o = coz(A, AAD_SD, D.sonDisa); } catch (e) { return { yok: true }; }
      return { ad: path.basename(o.yol), tarih: o.tarih, var: fs.existsSync(o.yol) };
    },
    disaSil() {
      ister(); if (!D.sonDisa) throw H('Silinecek dışa aktarma dosyası yok');
      const o = coz(A, AAD_SD, D.sonDisa);
      if (!/^orvane-kasa-[0-9-]+\.csv$/.test(path.basename(o.yol))) throw H('Dosya tanınmadı');
      let r; if (fs.existsSync(o.yol)) r = guvenliSil(o.yol); else r = { ok: true, yok: true, ad: path.basename(o.yol) };
      delete D.sonDisa; kaydet(); return r;
    },
    // --- yedek / geri yükleme (dosya şifreli olduğu gibi kopyalanır) ---
    yedekle(hedef) { const f = yol(); if (!fs.existsSync(f)) return { ok: false, yok: true }; fs.mkdirSync(path.dirname(hedef), { recursive: true }); fs.copyFileSync(f, hedef); return { ok: true, file: hedef }; },
    // Kasayı sil: ana parola + onay; dosya önce Yedekler'e (şifreli) kopyalanır, sonra kaldırılır. Yedek silinmez.
    async kasaSil(parola, yedekYolu) {
      ister(); if (!(await parolaDogru(parola))) return { hata: 'Ana parola yanlış' };
      const f = yol(); fs.mkdirSync(path.dirname(yedekYolu), { recursive: true }); fs.copyFileSync(f, yedekYolu);
      K.kilitle(); fs.unlinkSync(f); D = null; return { ok: true, yedek: yedekYolu };
    },
    geriYukle(kaynak, oncekiYedek) {
      const f = yol(); dosyaOku(kaynak); // geçerli kasa dosyası mı (şifre çözülmez)
      if (path.resolve(kaynak) === path.resolve(f)) throw H('Seçilen dosya zaten kullanılan kasa');
      let once = null; if (fs.existsSync(f)) { fs.mkdirSync(path.dirname(oncekiYedek), { recursive: true }); fs.copyFileSync(f, oncekiYedek); once = oncekiYedek; }
      K.kilitle(); const tmp = f + '.yaz'; fs.copyFileSync(kaynak, tmp); fs.renameSync(tmp, f); D = null;
      return { ok: true, onceki: once };
    }
  };
  return K;
}

// ---------- IPC (Electron ana süreç) ----------
// Her kanal try/catch ile sarılır: KasaHata sabit metniyle döner, başka hata "Beklenmeyen hata" olur (asıl ileti hiçbir yere yazılmaz).
function guvenli(fn) { return async (...a) => { try { return await fn(...a); } catch (e) { return { hata: e instanceof KasaHata ? e.message : 'Beklenmeyen hata' }; } }; }
function ipcBagla(o) {
  const { ipcMain, BrowserWindow, dialog, clipboard, powerMonitor, safeStorage } = o;
  let sayfada = false, zorKoru = false;
  const pencereler = () => BrowserWindow.getAllWindows().filter(w => !w.isDestroyed());
  const koru = () => { const a = (K.acikMi() && sayfada && K.durum().ayar && K.durum().ayar.ekranKoru) || zorKoru; pencereler().forEach(w => { try { w.setContentProtection(!!a); } catch (e) {} }); };
  // Cihaz bağı sırrı Windows safeStorage (DPAPI) ile korunur: yalnız bu Windows hesabı çözebilir.
  const cihaz = safeStorage ? { var: () => safeStorage.isEncryptionAvailable(), sifrele: b => safeStorage.encryptString(b.toString('base64')).toString('base64'), coz: m => Buffer.from(safeStorage.decryptString(Buffer.from(m, 'base64')), 'base64') } : null;
  const K = olustur({ ac: o.shell ? { url: u => o.shell.openExternal(u), yol: p => o.shell.openPath(p) } : null, dosya: o.dosya, pano: { yaz: s => clipboard.writeText(s), oku: () => clipboard.readText() }, cihaz,
    kilitlendi: () => { pencereler().forEach(w => { try { w.setContentProtection(false); w.webContents.send('kasa:kilitlendi'); } catch (e) {} }); } });
  const h = (ad, fn) => ipcMain.handle('kasa:' + ad, guvenli(fn));
  h('durum', () => K.durum());
  h('kur', async (e, p) => { const r = await K.kur(p); koru(); return r; });
  h('ac', async (e, p) => { const r = await K.ac(p); koru(); return r; });
  h('kilitle', () => K.kilitle());
  h('etkin', () => K.etkin());
  h('sayfa', (e, v) => { sayfada = !!v; koru(); return { ok: true }; });
  h('liste', () => K.liste());
  h('kayit', (e, id) => K.kayitAc(id));
  h('goster', (e, x) => x && typeof x === 'object' ? K.parolaGoster(x.id, x.alan) : K.parolaGoster(x));
  h('gecmis', (e, x) => K.gecmis(x && x.id, x && x.parola));
  h('kaydet', (e, x) => K.kaydetKayit(x));
  h('sil', (e, id) => K.sil(id));
  h('geriAl', (e, id) => K.geriAl(id));
  h('uret', (e, x) => K.uret(x));
  h('kopyala', (e, x) => K.kopyala(x && x.id, x && x.alan));
  h('panoYaz', (e, s) => K.panoYaz(s));
  h('ayar', (e, a) => { const r = K.ayarYaz(a); koru(); return r; });
  h('parolaDegistir', (e, x) => K.parolaDegistir(x && x.eski, x && x.yeni));
  h('kurtarmaAc', async (e, x) => { const r = await K.kurtarmaIleAc(x && x.anahtar, x && x.yeni); koru(); return r; });
  h('kurtarmaYenile', (e, p) => K.kurtarmaYenile(p));
  h('cihazBag', (e, x) => K.cihazBag(x && x.acik, x && x.parola));
  h('koruZorla', (e, v) => { zorKoru = !!v; koru(); return { ok: true }; }); // kurtarma anahtarı gösterilirken ekran görüntüsü koruması
  h('ipucu', (e, x) => K.ipucuYaz(x && x.metin, x && x.parola));
  if (o.esBagla) o.esBagla(K, h);
  h('siteAc', (e, id) => K.siteAc(id));
  h('dogrula', (e, x) => K.dogrula(x && x.id, !x || x.acik !== false));
  h('programSec', async e => {
    const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'Program seç (.exe / .lnk)', filters: [{ name: 'Program', extensions: ['exe', 'lnk'] }], properties: ['openFile'] });
    return r.canceled || !r.filePaths[0] ? { iptal: true } : { yol: r.filePaths[0] };
  });
  h('csvSec', async (e, x) => {
    if (!K.acikMi()) return { hata: 'Kasa kilitli' };
    const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'Google Şifre Yöneticisi / Chrome CSV dosyası', filters: [{ name: 'CSV', extensions: ['csv'] }], properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return { iptal: true };
    return await K.csvOku(r.filePaths[0], x && x.kaynak); // yol yalnız bu pencerenin sonucundan; arayüzden yol kabul edilmez
  });
  h('csvUygula', (e, x) => K.csvUygula(x));
  h('csvSil', () => K.csvSil());
  h('csvVazgec', () => K.csvVazgec());
  h('klasorSec', async e => {
    if (!K.acikMi()) return { hata: 'Kasa kilitli' };
    const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'Dışa aktarılan CSV nereye kaydedilsin?', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { iptal: true };
    return K._disaKlasorAyarla(r.filePaths[0]);
  });
  h('disaAktar', (e, x) => K.disaAktar(x));
  h('disaDurum', () => K.disaDurum());
  h('disaSil', () => K.disaSil());
  h('yedekle', () => { if (!K.acikMi()) return { hata: 'Kasa kilitli' }; return o.yedekAl ? o.yedekAl('elle') : { hata: 'Yedek alınamadı' }; });
  h('kasaSil', (e, x) => K.kasaSil(x && x.parola, path.join(o.yedekDizin(), 'kasa-silme-oncesi-' + damga() + '.orvk')));
  // Geri yükleme kasa kilitliyken de yapılabilir (dosya bozulduysa); mevcut kasa.orvk üzerine yazılmadan önce Yedekler'e kopyalanır.
  h('geriYukle', async e => {
    const r = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: 'Geri yüklenecek kasa yedeği (.orvk)', defaultPath: o.yedekDizin ? o.yedekDizin() : undefined, filters: [{ name: 'Orvane kasa', extensions: ['orvk'] }], properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return { iptal: true };
    const sonuc = K.geriYukle(r.filePaths[0], path.join(o.yedekDizin(), 'kasa-geri-yukleme-oncesi-' + damga() + '.orvk')); koru(); return sonuc;
  });
  // Otomatik kilit: boşta kalma (15 sn'de bir bakılır), pencere küçülünce (ayar açıksa), Windows ekran kilidi / uyku, çıkış.
  const t = setInterval(() => { if (K.denetle()) koru(); }, 15000); if (t.unref) t.unref();
  if (powerMonitor) { try { powerMonitor.on('lock-screen', () => K.kilitle()); powerMonitor.on('suspend', () => K.kilitle()); } catch (e) {} }
  K.pencereBagla = w => { w.on('minimize', () => { const d = K.durum(); if (K.acikMi() && d.ayar && d.ayar.kucukKilit) K.kilitle(); }); };
  return K;
}
function damga(d) { d = d || new Date(); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + '-' + p(d.getMinutes()) + '-' + p(d.getSeconds()); }

module.exports = { acilirAdres, programYolu, ipucuParolaIcerir, olustur, ipcBagla, KasaHata, guvenliSil, kurtarmaNorm, csvAyristir, csvSatirlari, csvAlan, damga, KATEGORI, AYAR_VARSAYILAN, KDF_VARSAYILAN, _argon: () => !!argon2id };
