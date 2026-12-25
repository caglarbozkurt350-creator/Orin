// 0.9.82 · Banka dökümü: yerel ayrıştırma ve sınıflama. Masaüstü renderer/js/orv-dokum-oku.js (BDO) ile AYNI kurallar; birini değiştirirken ötekini de güncelle.
// Ham döküm hiçbir yere gitmez: dosya telefonda okunur, yalnız kullanıcının onayladığı gider satırları finans_kayit olayı olur.
// Kurallar: iç transfer ve gelen para kaydedilmez · içinde bulunulan aya yalnız işaretlenirse eklenir · mükerrer atlanır · geçmiş ay net 0'ı masaüstü hesaplar.
export type Hareket = { tarih: string; aciklama: string; tutar: number; yon: 'giris' | 'cikis'; bakiye: number | null; belirsiz?: boolean };
export type Sinif = 'ic' | 'gelir' | 'gider';
export type Satir = {
  i: number; id: string; ay: string; buAy: boolean; tarih: string; aciklama: string; tutar: number; yon: 'giris' | 'cikis'; bakiye: number | null; belirsiz: boolean;
  sinif: Sinif; kalem: string; not: string; neden: string; durum: 'yeni' | 'var' | 'silinmis' | 'benzer'; ekle: boolean;
};
export type DokumKural = { ic: string[]; devir: string; kim: string[]; sil: string[]; hafiza: Record<string, string> };
type Para = { v: number; isaret: boolean };

const r2 = (n: number) => Math.round((+n || 0) * 100) / 100;
const TRK: Record<string, string> = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
export const norm = (s: unknown) => String(s == null ? '' : s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/̇/g, '').replace(/[çğıöşüâîû]/g, (c) => TRK[c]).replace(/\s+/g, ' ').trim();
const PARA = /^([+\-−]?)(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})([+\-−]?)(?:tl|try)?$/i;
export function para(s: string): Para | null {
  const m = PARA.exec(String(s == null ? '' : s).replace(/\s/g, '')); if (!m) return null;
  const v = +(m[2].replace(/\./g, '') + '.' + m[3]), isr = m[1] || m[4];
  return { v: /[-−]/.test(isr) ? -v : v, isaret: !!isr };
}
const TAR = /^(\d{2})[.\/-](\d{2})[.\/-](\d{4})(?:[ T-]?\d{2}:\d{2}(?::\d{2})?)?$/, SAAT = /^\d{2}:\d{2}(?::\d{2})?$/;
const gecerli = (t: string) => { const a = +t.slice(5, 7), g = +t.slice(8, 10); return a >= 1 && a <= 12 && g >= 1 && g <= 31; };
const BAS = /\bsayfa\b|tarih.{0,25}aciklama|aciklama.{0,40}(tutar|bakiye)|islem tarihi|hesap hareketleri|\btoplam\b|devreden|donem (bas|son)|hesap (no|numarasi)|\biban\b|musteri (no|adi)|\bsube\b|ekstre|bu belge/;
export const banka = (metin: string) => { const n = norm(metin); return /yapi ?kredi/.test(n) ? 'Yapı Kredi' : /ziraat/.test(n) ? 'Ziraat' : ''; };

type Ham = { tarih: string; aciklama: string; P: Para[]; ek: number };
/** satirlar: her satır sözcük/hücre dizisi ya da düz metin */
export function ayristir(satirlar: (string | string[])[]): { banka: string; hareketler: Hareket[] } {
  let H: Ham[] = [], cur: Ham | null = null; const metin: string[] = [];
  (satirlar || []).forEach((r) => {
    const T = (typeof r == 'string' ? r.split(/\s+/) : (r || []).map((w) => String(w ?? ''))).join(' ').split(/\s+/).filter(Boolean);
    metin.push(T.join(' '));
    const K: string[] = [];
    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      if (/^[+\-−]$/.test(t) && i + 1 < T.length && para(T[i + 1])) { K.push(t + T[i + 1]); i++; continue; }
      if (/^(tl|try)$/i.test(t) && K.length && para(K[K.length - 1])) continue;
      K.push(t);
    }
    let tar: string | null = null, ti = -1;
    for (let j = 0; j < Math.min(K.length, 3); j++) { const m = TAR.exec(K[j]); if (m) { tar = m[3] + '-' + m[2] + '-' + m[1]; ti = j; break; } }
    const P: Para[] = [], D: string[] = [];
    K.forEach((t, j) => { if (j == ti || SAAT.test(t)) return; const p = para(t); if (p) P.push(p); else D.push(t); });
    if (tar && gecerli(tar)) { cur = { tarih: tar, aciklama: D.join(' '), P, ek: 0 }; H.push(cur); return; }
    if (!cur) return;
    if (BAS.test(norm(T.join(' ')))) { cur = null; return; }
    if (!cur.P.length && P.length) { cur.P = P; if (D.length) cur.aciklama = (cur.aciklama + ' ' + D.join(' ')).trim(); return; }
    if (!P.length && D.length && cur.ek < 2) { cur.aciklama = (cur.aciklama + ' ' + D.join(' ')).trim(); cur.ek++; return; }
    if (P.length) cur = null;
  });
  H = H.filter((h) => h.P.length);
  // Sıra: döküm yeniden eskiye de olabilir. Bakiye zinciri tutar/bakiye sütununu ve işareti doğrular.
  const asc = !(H.length > 1 && H[0].tarih > H[H.length - 1].tarih);
  const onceki = (i: number) => H[asc ? i - 1 : i + 1] || null;
  const tb = (h: Ham, sw: boolean) => { const a = h.P[0], z = h.P[h.P.length - 1]; return h.P.length < 2 ? { t: a, b: null as Para | null } : sw ? { t: z, b: a } : { t: a, b: z }; };
  const puan = (sw: boolean) => { let n = 0; H.forEach((h, i) => { const o = onceki(i), x = tb(h, sw), y = o && tb(o, sw); if (x.b && y && y.b && Math.abs(Math.abs(x.b.v - y.b.v) - Math.abs(x.t.v)) < 0.011) n++; }); return n; };
  const sw = puan(true) > puan(false), isaretli = H.some((h) => tb(h, sw).t.isaret);
  const out = H.map((h, i) => {
    const x = tb(h, sw), o = onceki(i), y = o && tb(o, sw), ta = Math.abs(x.t.v); let yon: 'giris' | 'cikis' | null = null;
    if (x.t.isaret) yon = x.t.v < 0 ? 'cikis' : 'giris';
    else if (x.b && y && y.b) { const d = r2(x.b.v - y.b.v); if (Math.abs(Math.abs(d) - ta) < 0.011) yon = d < 0 ? 'cikis' : 'giris'; }
    if (!yon && isaretli) yon = 'giris';
    const r: Hareket = { tarih: h.tarih, aciklama: h.aciklama.replace(/\s+/g, ' ').trim(), tutar: r2(ta), yon: yon || 'cikis', bakiye: x.b ? r2(x.b.v) : null };
    if (!yon) { const n = norm(r.aciklama); if (/gelen|yatan|yatirma|alacak|maas|iade/.test(n)) r.yon = 'giris'; r.belirsiz = true; }
    return r;
  }).filter((h) => h.tutar > 0);
  return { banka: banka(metin.join(' ')), hareketler: out };
}

const kac = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** İç transfer deseni: "*", "…" ya da "..." araya her şey girebilir demektir (en çok 24 harf). Rakam içeren desen boşluksuz metinde de aranır. */
export function eslesir(desen: string, metin: string) {
  const p = norm(desen).split(/\*+|…|\.{3,}/).map((x) => x.trim()).filter(Boolean); if (!p.length) return false;
  const re = new RegExp(p.map(kac).join('.{0,24}')), n = norm(metin);
  if (re.test(n)) return true;
  if (/\d/.test(desen)) { const re2 = new RegExp(p.map((x) => kac(x.replace(/\s/g, ''))).join('.{0,24}')); return re2.test(n.replace(/\s/g, '')); }
  return false;
}
export const VARSAYILAN_IC = ['QR*para yatır', 'Hesaplarım arası'];
export const KALEM = ['Banka ücreti', 'Havale', 'Nakit çekim', 'Fatura', 'Market', 'Ev', 'Çocuk', 'Sağlık', 'Ulaşım', 'Dışarıda yemek', 'Diğer'];
const KAT: [string, RegExp][] = [
  ['Market', /migros|\ba ?101\b|\bbim\b|\bsok (market|mag)|carrefour|file market|macro ?center|hakmar|\bmetro\b|market|bakkal|kasap|manav|firin/],
  ['Dışarıda yemek', /yemeksepeti|getir ?yemek|trendyol ?yemek|restoran|restaurant|\bcafe\b|kafe|burger|pizza|kebap|doner|starbucks|simit|lokanta/],
  ['Ulaşım', /opet|shell|petrol ofisi|\bpo\b|\bbp\b|total ?energies|akaryakit|istanbulkart|otopark|\bhgs\b|\bogs\b|taksi|\buber\b|\bmarti\b|pegasus|turk hava/],
  ['Sağlık', /eczane|hastane|klinik|medikal|\bdis\b|poliklinik|saglik/],
  ['Çocuk', /oyuncak|toyzz|bebek|\bokul\b|kirtasiye/],
  ['Ev', /ikea|koctas|bauhaus|tekzen|mobilya|english home|madame coco|karaca|\bevidea\b|\bkira\b/]];
const FATURA: [string, RegExp][] = [['Turkcell', /turkcell/], ['Vodafone', /vodafone/], ['Türk Telekom', /turk ?telekom|ttnet/], ['Türknet', /turknet/], ['Superonline', /superonline/],
  ['Enerjisa', /enerjisa/], ['CK Enerji', /ck (enerji|bogazici)/], ['İGDAŞ', /igdas/], ['Başkentgaz', /baskent ?gaz/], ['İSKİ', /\biski\b/], ['ASKİ', /\baski\b/], ['İZSU', /\bizsu\b/], ['Aksa', /aksa (dogalgaz|gaz)/],
  ['Elektrik', /elektrik/], ['Doğalgaz', /dogal ?gaz/], ['Su', /\bsu (idaresi|faturasi)/]];
const kisa = (s: unknown) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 140);
export function fatura(aciklama: string): { sirket: string; not: string } | null {
  const n = norm(aciklama), f = FATURA.filter((x) => x[1].test(n))[0];
  if (!f && !/fatura|otomatik odeme|abone/.test(n)) return null;
  const ham = String(aciklama || ''); let no = '', m = /(?:^|\D)(0?5\d{2}) ?(\d{3}) ?(\d{2}) ?(\d{2})(?!\d)/.exec(ham);
  if (m) no = 'hat ' + (m[1].length == 3 ? '0' + m[1] : m[1]) + m[2] + m[3] + m[4];
  else if ((m = /(abone|tesisat|sozlesme|hat|gsm|musteri)\w*\s*(no|numarasi)?\s*:?\s*(\d{5,})/.exec(n))) no = m[1] + ' no ' + m[3];
  else if ((m = /(\d{7,})/.exec(ham.replace(/[\s*]/g, ' ')))) no = 'no ' + m[1];
  const sirket = f ? f[0] : kisa(ham).slice(0, 60);
  return { sirket, not: (sirket + (no ? ' · ' + no : '')).slice(0, 140) };
}
export const anahtar = (aciklama: string) => norm(aciklama).replace(/[\d*.,:;\/\\\-_#()]+/g, ' ').split(' ').filter((w) => w.length > 1).slice(0, 4).join(' ');

export function sinifla(h: Pick<Hareket, 'aciklama' | 'yon'>, liste: string[], hafiza: Record<string, string>) {
  const n = norm(h.aciklama), R = (sinif: Sinif, kalem?: string, not?: string, neden?: string) => ({ sinif, kalem: kalem || '', not: not || '', neden: neden || '' });
  const ic = (liste || []).filter((d) => String(d || '').trim() && eslesir(d, h.aciklama))[0];
  if (ic) return R('ic', '', '', 'İç transfer listesi: ' + ic);
  if (h.yon == 'giris') return R('gelir', '', '', 'Gelen para · gelir bordrodan gelir, eklenmez');
  let hk = hafiza && hafiza[anahtar(h.aciklama)];
  if (hk === 'Kira') hk = 'Ev'; // 0.9.146: eski seçim hafızası yeni satırı "Kira" yapmaz
  if (hk) { const fh = hk == 'Fatura' && fatura(h.aciklama); return R('gider', hk, fh ? fh.not : kisa(h.aciklama), 'Önceki seçimin'); }
  if (/ucret|masraf|bsmv|komisyon|\bkom\b/.test(n)) return R('gider', 'Banka ücreti', kisa(h.aciklama), 'Banka ücreti / BSMV');
  if (/\batm\b|nakit cek|para cek/.test(n)) return R('gider', 'Nakit çekim', kisa(h.aciklama), 'ATM çekim');
  const f = fatura(h.aciklama); if (f) return R('gider', 'Fatura', f.not, 'Fatura');
  if (/\bfast\b|\beft\b|havale|para gonder|giden transfer|virman/.test(n)) return R('gider', 'Havale', kisa(h.aciklama), 'Başka kişiye FAST/EFT/havale');
  const k = KAT.filter((x) => x[1].test(n))[0];
  return k ? R('gider', k[0], kisa(h.aciklama), 'Anahtar sözcük') : R('gider', 'Diğer', kisa(h.aciklama), 'Eşleşme yok');
}

const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const gun = (t: string) => Math.round(new Date(t + 'T12:00:00').getTime() / 864e5);
/** islem: özetteki son işlemler [tarih, kalem, not, gelir?, tutar] (benzer kayıt uyarısı için) */
export function plan(H: Hareket[], o: { bugunAy: string; kural: DokumKural; islem?: [string, string, string, 0 | 1, number][] }): Satir[] {
  const say: Record<string, number> = {}, kim = new Set(o.kural.kim), sil = new Set(o.kural.sil);
  return (H || []).map((h, i) => {
    const key = h.tarih + '|' + ((h.yon == 'cikis' ? -1 : 1) * h.tutar).toFixed(2) + '|' + norm(h.aciklama);
    say[key] = (say[key] || 0) + 1;
    const id = 'bd' + hash(key) + (say[key] > 1 ? '_' + say[key] : ''), c = sinifla(h, o.kural.ic, o.kural.hafiza), ay = h.tarih.slice(0, 7);
    let durum: Satir['durum'] = 'yeni';
    if (kim.has(id)) durum = 'var';
    else if (sil.has(id)) durum = 'silinmis';
    else if (h.yon == 'cikis' && (o.islem || []).some((x) => !x[3] && Math.abs((+x[4] || 0) - h.tutar) < 0.005 && /^\d{4}-\d{2}-\d{2}$/.test(x[0] || '') && Math.abs(gun(x[0]) - gun(h.tarih)) <= 1)) durum = 'benzer';
    const r: Satir = { i, id, ay, buAy: !!o.bugunAy && ay >= o.bugunAy, tarih: h.tarih, aciklama: h.aciklama, tutar: h.tutar, yon: h.yon, bakiye: h.bakiye, belirsiz: !!h.belirsiz, sinif: c.sinif, kalem: c.kalem, not: c.not, neden: c.neden, durum, ekle: false };
    r.ekle = varsayilanEkle(r); return r;
  });
}
/** Varsayılan: geçmiş ayın yeni gideri eklenir; içinde bulunulan ay, iç transfer, gelir, olası tekrar eklenmez */
export const varsayilanEkle = (r: Satir) => r.sinif == 'gider' && r.durum == 'yeni' && !r.buAy;
export const eklenebilir = (r: Satir) => r.sinif == 'gider' && r.durum != 'var' && r.durum != 'silinmis';

/** CSV (; , ya da sekme ayraçlı) → satırlar. Tarih ISO ise gg.aa.yyyy, noktalı ondalık virgüle çevrilir. */
export function csvSatirlar(metin: string): string[][] {
  const t = metin.replace(/^﻿/, ''), ilk = t.split(/\r?\n/).find((x) => x.trim()) || '';
  const ay = [';', '\t', ','].map((c) => [c, ilk.split(c).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const S: string[][] = []; let r: string[] = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ay) { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some((x) => x.trim())) S.push(r); r = []; }
    else c += ch;
  }
  r.push(c); if (r.some((x) => x.trim())) S.push(r);
  return S.map((row) => row.map((x) => {
    x = x.trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(x); if (m) return m[3] + '.' + m[2] + '.' + m[1] + m[4];
    if (/^[+\-−]?\d+\.\d{2}$/.test(x)) return x.replace('.', ',');
    return x;
  }));
}

/** Onaylanan satırlardan finans_kayit olayı verisi (kaynak 'dokum': masaüstü banka kaydı olarak ekler, geçmiş ayı net 0'a eşitler) */
export const olayVeri = (r: Satir) => ({ tur: 'gider', kim: 'cagla', tutar: r.tutar, kalem: r.kalem || 'Diğer', tarih: r.tarih, not: r.not || kisa(r.aciklama), kaynak: 'dokum', bid: r.id });
