// Orvane 0.9.127 · Telefonda tam masaüstü: durum.json'un tamamını kullanıcının KENDİ hesabına (orvane_tam) bölüm bölüm yayınlar.
// Eşin okuduğu tablolara karışmaz (orvane_aile, orvane_durum). Kullanıcı kararı 2026-12-24.
// Gitmez: parola, API anahtarı, oturum/token, şifre kasası (kasa.orvk zaten durum.json'da değil), fotoğraf ve belge dosyaları.
// Yalnız değişen bölüm yüklenir. "_" satırı dizindir ({surum, ts, b:{bolum: ozet}}) ve bölümlerle aynı istekte yazılır: telefon yarım veri görmez.
const crypto = require('crypto');

// Ekranların okumadığı eski ekip/Sheets/PocketBase kalıntıları ve bu bilgisayarın eşitleme durumu (veri silinmez, yalnız gönderilmez)
const S_DISI = ['team', 'teamSel', 'jarvis', 'toplanti', 'isler', 'ada', 'news', 'orvPb', 'bulut'];
const UST_DISI = ['Q', 'DR', 'V'];
const GIZLI_AD = /^(sifre|şifre|parola|password|passwd|pass|pwd|pin|secret|token|jwt|bearer|anahtar|api_?anahtar[ıi]?|oturum|session|cookie)$|(api|access|refresh|secret|private|service)[_-]?(key|token|role)|(sifre|şifre|parola|token|secret)(si|sı|ler|lar)?$/i;
const GIZLI_DEGER = /sk-ant-|\bsk-[A-Za-z0-9_-]{20,}|sb_secret_|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_|\bAKIA[0-9A-Z]{16}|\bAIza[0-9A-Za-z_-]{30,}|\beyJ[\w-]{10,}\.[\w-]{10,}\.|-----BEGIN [A-Z ]*PRIVATE KEY/;
// Salt okunur kanallar: telefondaki sayfalar bu sonuçları masaüstünün son gördüğü haliyle gösterir. "sor" olanları yayından önce kendimiz çağırırız (ağ istemez).
const EK_SOR = { 'belge:liste': () => undefined, 'surum:notlar': () => undefined, 'gelistirme:kuyruk': () => undefined, 'data:info': () => undefined, 'notes:list': st => st.S && st.S.npath, 'images:list': st => st.S && st.S.path };
const EK_DINLE = ['piyasa:tcmb', 'piyasa:gecmis', 'piyasa:altin', 'piyasa:alimgucu', 'piyasa:yilbasi', 'piyasa:hisseler', 'piyasa:otomatik', 'gelistirme:oneriler', 'surum:liste'];

const ozet = m => crypto.createHash('sha256').update(m, 'utf8').digest('hex').slice(0, 24);
function suz(v, ad) {
  if (typeof v === 'string') return (ad && GIZLI_AD.test(ad) && v) || GIZLI_DEGER.test(v) ? '' : v.replace(/\u0000/g, '');
  if (Array.isArray(v)) return v.map(x => suz(x, ad));
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(k => { o[k] = suz(v[k], k); }); return o; }
  return v;
}
/** durum.json + ek sonuçlar → { bolum: JSON metni } */
function bolumle(st, ek) {
  const b = {}, koy = (k, v) => { const m = JSON.stringify(suz(v, k.replace(/^(S|ek)\./, ''))); if (m !== undefined && k.length <= 120) b[k] = m; };
  Object.keys(st || {}).forEach(k => { if (k !== 'S' && !UST_DISI.includes(k)) koy(k, st[k]); });
  Object.keys((st && st.S) || {}).forEach(k => { if (!S_DISI.includes(k)) koy('S.' + k, st.S[k]); });
  Object.keys(ek || {}).forEach(k => koy('ek.' + k, k === 'images:list' && ek[k] && ek[k].items ? { ok: ek[k].ok, items: ek[k].items.map(x => ({ name: x.name, klasor: x.klasor })) } : ek[k]));
  return b;
}
/** Uzak dizine göre yüklenecek satırlar ve artık olmayan bölümler. ek.* satırı bu oturumda görülmediyse uzaktaki kalır. */
function fark(b, uzak, surum, ts) {
  const eski = (uzak && uzak.b) || {}, yeni = {}, satir = [];
  Object.keys(eski).forEach(k => { if (k.startsWith('ek.') && !(k in b)) yeni[k] = eski[k]; });
  Object.keys(b).forEach(k => { yeni[k] = ozet(b[k]); if (yeni[k] !== eski[k]) satir.push({ bolum: k, ozet: yeni[k], veri: b[k] }); });
  const sil = Object.keys(eski).filter(k => !(k in yeni));
  if (!satir.length && !sil.length && uzak && uzak.surum === surum) return { satir: [], sil: [], dizin: uzak };
  const dizin = { surum, ts, b: yeni }, m = JSON.stringify(dizin);
  satir.push({ bolum: '_', ozet: ozet(m), veri: m });
  return { satir, sil, dizin };
}

function kur({ bulut, handlers, oku, surum, kapali, bekle = 8000, yineleme = 600000 }) {
  const ek = {}, d = { son: 0, hata: '', bayt: 0 }; let t = null, uzak, uzakUid = null, mesgul = false, tekrar = false;
  const planla = ms => { if (kapali || t) return; t = setTimeout(() => { t = null; calis(); }, ms); if (t.unref) t.unref(); };
  async function calis() {
    if (mesgul) { tekrar = true; return; } mesgul = true;
    try {
      const s = bulut.status(); if (!s.eposta) return;
      const st = oku(); if (!st || !st.S) return; // durum okunamıyorsa boş veri yayınlanmaz
      for (const k of Object.keys(EK_SOR)) { try { const a = EK_SOR[k](st); if (handlers[k] && !(/^(notes|images):/.test(k) && !a)) ek[k] = await handlers[k](null, a); } catch (e) { /* bu ek bu turda gitmez */ } }
      if (handlers['belge:icerik'] && ek['belge:liste'] && ek['belge:liste'].ok) { // klasör içleri: yalnız dosya adı ve bilgisi, içerik değil
        const v = {}; for (const k of ek['belge:liste'].klasorler || []) { try { const r = await handlers['belge:icerik'](null, { klasor: k.ad }); if (r && r.ok) v[k.ad] = r; } catch (e) { /* bu klasör bu turda gitmez */ } }
        ek['belge:icerik'] = { ok: true, v };
      }
      if (uzakUid !== s.eposta) { uzak = await bulut.tamDizin(); uzakUid = s.eposta; }
      const f = fark(bolumle(st, ek), uzak, surum, Date.now());
      if (f.satir.length) { await bulut.tamYaz(f.satir); uzak = f.dizin; d.bayt = f.satir.reduce((n, r) => n + Buffer.byteLength(r.veri), 0); if (f.sil.length) await bulut.tamSil(f.sil); }
      d.son = Date.now(); d.hata = '';
    } catch (e) { d.hata = /orvane_tam|tabloları yok|schema cache/i.test(e.message) ? 'Supabase’de orvane_tam tablosu yok (0927-tam-veri.sql)' : e.message; uzakUid = null; planla(yineleme); } // bağlantı/tablo yoksa 10 dk sonra yeniden; öteki eşitleme etkilenmez
    finally { mesgul = false; if (tekrar) { tekrar = false; planla(bekle); } }
  }
  return { degisti: () => planla(bekle), dinle: (ch, r) => { if (EK_DINLE.includes(ch) && r && r.ok !== false) { ek[ch] = r; planla(bekle); } }, durum: () => ({ ...d }), calis };
}
module.exports = { kur, bolumle, fark, suz, ozet, EK_DINLE, EK_SOR, S_DISI };
