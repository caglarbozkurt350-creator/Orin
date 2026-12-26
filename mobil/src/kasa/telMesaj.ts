// Telefonla açma · mesaj biçimi ve şifreleme (protokol v1). SAF modül: React Native, dosya ve ağ yok.
// Masaüstüyle aynı test vektörleri: tools/fixtures/kasa-telefon-vektor.json. Hata metinleri sabittir; anahtar/sır loga ya da hataya yazılmaz.
// Kodlama kuralı: T(a,b,…) her alanı uint32BE(uzunluk)‖bayt olarak dizer; metin UTF-8, ikili ham bayt, sayı ondalık metin.
// JSON'da ikili alanlar standart base64 (eid dahil), QR'da base64url.
import { x25519 } from '@noble/curves/ed25519.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { b64, b64Coz, H, utf8 } from './kripto.ts';
import { kanalCoz, kanalSifrele, OZEL } from './lanEs.ts';

export type Alan = string | number | Uint8Array;
export function T(...alanlar: Alan[]): Uint8Array {
  const p = alanlar.map(a => (a instanceof Uint8Array ? a : utf8(String(a))));
  const o = new Uint8Array(p.reduce((n, x) => n + 4 + x.length, 0)); let i = 0;
  for (const x of p) { new DataView(o.buffer).setUint32(i, x.length, false); o.set(x, i + 4); i += 4 + x.length; }
  return o;
}
const birlestir = (a: Uint8Array, b: Uint8Array) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
const turet = (ikm: Uint8Array, tuz: Uint8Array, bilgi: string) => hkdf(sha256, ikm, tuz, utf8(bilgi), 32);
const mac = (k: Uint8Array, m: Uint8Array) => hmac(sha256, k, m);
const esit = (a: Uint8Array, b: Uint8Array) => { if (a.length !== b.length) return false; let f = 0; for (let i = 0; i < a.length; i++) f |= a[i] ^ b[i]; return f === 0; };
const u32 = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, 4).getUint32(0, false);
const GECERSIZ = 'Bilgisayardan gelen yanıt geçersiz';
function ikili(s: unknown, boy: number): Uint8Array {
  let b: Uint8Array; try { if (typeof s !== 'string') throw 0; b = b64Coz(s); } catch { throw H(GECERSIZ); }
  if (b.length !== boy) throw H(GECERSIZ); return b;
}
const metinAl = (s: unknown) => { if (typeof s !== 'string' || s.length > 200) throw H(GECERSIZ); return s; };
export const acikAnahtar = (ozel: Uint8Array) => x25519.getPublicKey(ozel);
/** X25519 ortak sır; tamamı sıfırsa reddedilir */
export function ortakSir(ozel: Uint8Array, karsi: Uint8Array): Uint8Array {
  let z: Uint8Array; try { z = x25519.getSharedSecret(ozel, karsi); } catch { throw H(GECERSIZ); }
  if (z.every(x => x === 0)) throw H(GECERSIZ); return z;
}

// ---------- QR ----------
const b64url = (s: string, boy: number): Uint8Array | null => {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try { const d = s.replace(/-/g, '+').replace(/_/g, '/'), b = b64Coz(d + '='.repeat((4 - d.length % 4) % 4)); return b.length === boy ? b : null; } catch { return null; }
};
/** Yalnız özel ağ adresleri (en çok 8) */
export const adresSuz = (a: unknown): string[] => (Array.isArray(a) ? a : []).filter((x): x is string => typeof x === 'string' && OZEL.test(x)).slice(0, 8);
const portGecerli = (p: number) => Number.isInteger(p) && p >= 1024 && p <= 65535;
export type AcQr = { ipler: string[]; port: number; eid: Uint8Array };
export type EsQr = AcQr & { q: Uint8Array };
function qrOrtak(p: string[]): AcQr | null {
  const ipler = adresSuz(p[2].split(',')), port = Number(p[3]), eid = b64url(p[4], 16);
  return p[1] === '1' && ipler.length && portGecerli(port) && eid ? { ipler, port, eid } : null;
}
export function esQrCoz(s: string): EsQr | null {
  const p = String(s || '').split(':'); if (p.length !== 6 || p[0] !== 'orvk-tel') return null;
  const o = qrOrtak(p), q = b64url(p[5], 32); return o && q ? { ...o, q } : null;
}
export function acQrCoz(s: string): AcQr | null { const p = String(s || '').split(':'); return p.length === 5 && p[0] === 'orvk-tel-ac' ? qrOrtak(p) : null; }

// ---------- Eşleştirme ----------
export type EsOturum = { eid: Uint8Array; q: Uint8Array; ozel: Uint8Array; epkT: Uint8Array; nT: Uint8Array; telAd: string };
export type EsAnahtar = { th: Uint8Array; kTp: Uint8Array; kPt: Uint8Array; p: Uint8Array; kod: string; pcAd: string };
/** `ozel` 32 B, `nT` 16 B rastgele (çağıran verir) */
export function es1(qr: { eid: Uint8Array; q: Uint8Array }, ozel: Uint8Array, nT: Uint8Array, telAd: string) {
  const o: EsOturum = { eid: qr.eid, q: qr.q, ozel, epkT: acikAnahtar(ozel), nT, telAd: String(telAd).slice(0, 60) };
  const govde = { v: 1, t: 'es1', eid: b64(o.eid), epkT: b64(o.epkT), nT: b64(nT), telAd: o.telAd, mac: b64(mac(o.q, T('es1', o.eid, o.epkT, nT, o.telAd))) };
  return { o, govde };
}
export function es2Isle(o: EsOturum, y: any): EsAnahtar {
  const epkP = ikili(y && y.epkP, 32), nP = ikili(y.nP, 16), pcAd = metinAl(y.pcAd), m = ikili(y.mac, 32);
  if (!esit(m, mac(o.q, T('es2', o.eid, o.epkT, o.nT, o.telAd, epkP, nP, pcAd)))) throw H(GECERSIZ);
  const z = ortakSir(o.ozel, epkP), ikm = birlestir(z, o.q), th = sha256(T(o.eid, o.epkT, o.nT, o.telAd, epkP, nP, pcAd));
  const a: EsAnahtar = { th, kTp: turet(ikm, th, 'orvk-tel-es-tp'), kPt: turet(ikm, th, 'orvk-tel-es-pt'), p: turet(ikm, th, 'orvk-tel-eslesme'), kod: String(u32(turet(ikm, th, 'orvk-tel-kod')) % 1000000).padStart(6, '0'), pcAd };
  z.fill(0); ikm.fill(0); o.ozel.fill(0); return a;
}
export const es3 = (o: EsOturum, a: EsAnahtar, kTel: Uint8Array, telKasaVar: boolean) => ({ v: 1, t: 'es3', eid: b64(o.eid), c: kanalSifrele(a.kTp, T('es3', a.th), { kTel: b64(kTel), telKasaVar: !!telKasaVar }) });
export function es4Isle(a: EsAnahtar, y: any): { kPc: Uint8Array | null; adresler: string[] } {
  const c = kanalCoz(a.kPt, T('es4', a.th), metinAl4(y && y.c));
  if (!c || c.sonuc !== 'tamam') throw H('Bilgisayar eşleştirmeyi onaylamadı');
  return { kPc: c.kPc == null ? null : ikili(c.kPc, 32), adresler: adresSuz(c.adresler) };
}
const metinAl4 = (s: unknown) => { if (typeof s !== 'string' || s.length > 4096) throw H(GECERSIZ); return s; };

// ---------- Açma / kurtarma ----------
export const AMACLAR = ['ac', 'kurtar', 'tel-kurtar'] as const;
export type Amac = (typeof AMACLAR)[number];
export type AcOturum = { eid: Uint8Array; p: Uint8Array; ozel: Uint8Array; epkT: Uint8Array; nT: Uint8Array };
export type AcIstek = { istekId: Uint8Array; amac: Amac; pcAd: string; saat: string; kalanSn: number; sayi: number; th: Uint8Array; kTp: Uint8Array; kPt: Uint8Array };
export function ac1(eid: Uint8Array, p: Uint8Array, ozel: Uint8Array, nT: Uint8Array) {
  const o: AcOturum = { eid, p, ozel, epkT: acikAnahtar(ozel), nT };
  return { o, govde: { v: 1, t: 'ac1', eid: b64(eid), epkT: b64(o.epkT), nT: b64(nT), mac: b64(mac(p, T('ac1', eid, o.epkT, nT))) } };
}
export function ac2Isle(o: AcOturum, y: any): AcIstek {
  const istekId = ikili(y && y.istekId, 16), epkP = ikili(y.epkP, 32), nP = ikili(y.nP, 16), amac = metinAl(y.amac) as Amac, pcAd = metinAl(y.pcAd), m = ikili(y.mac, 32);
  const sayiMi = (x: unknown): x is string | number => (typeof x === 'number' && Number.isFinite(x)) || (typeof x === 'string' && x.length <= 40);
  if (!sayiMi(y.saat) || !sayiMi(y.kalanSn)) throw H(GECERSIZ);
  const alanlar: Alan[] = [o.eid, o.epkT, o.nT, istekId, epkP, nP, amac, pcAd, y.saat, y.kalanSn];
  if (!esit(m, mac(o.p, T('ac2', ...alanlar)))) throw H(GECERSIZ);
  if (!AMACLAR.includes(amac)) throw H('Bilinmeyen istek; Orvane’yi güncelle');
  const z = ortakSir(o.ozel, epkP), ikm = birlestir(z, o.p), th = sha256(T(...alanlar));
  const r: AcIstek = { istekId, amac, pcAd, saat: String(y.saat), kalanSn: Math.max(0, Math.min(120, Math.floor(Number(y.kalanSn)) || 0)), th, kTp: turet(ikm, th, 'orvk-tel-ac-tp'), kPt: turet(ikm, th, 'orvk-tel-ac-pt'), sayi: 10 + (u32(turet(ikm, th, 'orvk-tel-sayi')) % 90) };
  z.fill(0); ikm.fill(0); o.ozel.fill(0); return r;
}
/** `tel-kurtar` isteğinde kTel HİÇ gönderilmez (verilse bile atılır) */
export function ac3(a: AcIstek, karar: 'onay' | 'red', kTel?: Uint8Array | null) {
  const ic: { karar: string; kTel?: string } = { karar };
  if (karar === 'onay' && a.amac !== 'tel-kurtar') { if (!kTel || kTel.length !== 32) throw H('Telefon anahtarı yok'); ic.kTel = b64(kTel); }
  return { v: 1, t: 'ac3', istekId: b64(a.istekId), c: kanalSifrele(a.kTp, T('ac3', a.th, a.amac), ic) };
}
export function ac4Isle(a: AcIstek, y: any): { sonuc: 'tamam' | 'iptal' | 'hata'; kPc: Uint8Array | null } {
  const c = kanalCoz(a.kPt, T('ac4', a.th, a.amac), metinAl4(y && y.c));
  const sonuc = c && (c.sonuc === 'tamam' || c.sonuc === 'iptal') ? c.sonuc : 'hata';
  return { sonuc, kPc: sonuc === 'tamam' && a.amac === 'tel-kurtar' ? ikili(c.kPc, 32) : null };
}

// ---------- Telefon kasasının bilgisayar sarımı (ters kurtarma) ----------
export const masaustuKek = (kPc: Uint8Array, kTel: Uint8Array, tuz: Uint8Array) => { const ikm = birlestir(kPc, kTel), k = turet(ikm, tuz, 'orvk-masaustu-v1'); ikm.fill(0); return k; };
export const masaustuAad = (eid: string) => 'orvk1|dek|masaustu|' + eid;
