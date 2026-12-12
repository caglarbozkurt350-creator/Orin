// Orvane telefon şifre kasası (0.9.59) · kriptografi. Saf JS (@noble), yerel derleme gerekmez; rastgelelik işletim sisteminden (expo-crypto / WebCrypto).
// AES-256-GCM (12 B rastgele IV + 16 B etiket + AAD), Argon2id ana parola, HKDF-SHA256. Hata metinleri sabittir; parola/anahtar loga yazılmaz.
import { gcm } from '@noble/ciphers/aes.js';
import { argon2idAsync } from '@noble/hashes/argon2.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';

export class KasaHata extends Error {}
export const H = (m: string) => new KasaHata(m);

export function rastgele(n: number): Uint8Array {
  const a = new Uint8Array(n), c: any = (globalThis as any).crypto;
  if (c && c.getRandomValues) { c.getRandomValues(a); return a; }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require('expo-crypto') as { getRandomValues<T extends Uint8Array>(x: T): T }).getRandomValues(a);
}
export const rastgeleInt = (ust: number) => { const a = new Uint32Array(1); let x: number; const sinir = Math.floor(0x100000000 / ust) * ust; do { const b = rastgele(4); a[0] = (b[0] << 24 | b[1] << 16 | b[2] << 8 | b[3]) >>> 0; x = a[0]; } while (x >= sinir); return x % ust; };
export const utf8 = (s: string) => new TextEncoder().encode(s);
export const metinDen = (b: Uint8Array) => new TextDecoder().decode(b);
export function b64(b: Uint8Array): string { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); }
export function b64Coz(s: string): Uint8Array { const x = atob(String(s || '')), b = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i); return b; }
export const hkdfAl = (k: Uint8Array, bilgi: string) => hkdf(sha256, k, undefined, utf8(bilgi), 32);
export const sha = (s: string) => Array.from(sha256(utf8(s)), x => x.toString(16).padStart(2, '0')).join('');

export type Kdf = { ad: 'argon2id'; m: number; t: number; p: number; tuz: string };
// Telefonda saf JS Argon2id: 19 MiB bellek, t=2 (OWASP alt sınırı); masaüstü 64 MiB kullanır ama dosyalar ayrıdır.
export const KDF_VARSAYILAN = { m: 19456, t: 2, p: 1 };
export const yeniKdf = (o?: Partial<{ m: number; t: number; p: number }>): Kdf => Object.assign({ ad: 'argon2id' as const, tuz: b64(rastgele(16)) }, KDF_VARSAYILAN, o || {});
export async function anahtarTuret(parola: string, kdf: Kdf): Promise<Uint8Array> {
  try { return await argon2idAsync(utf8(String(parola).normalize('NFC')), b64Coz(kdf.tuz), { m: kdf.m, t: kdf.t, p: kdf.p, dkLen: 32 }); } catch { throw H('Anahtar türetilemedi'); }
}
export function sifrele(k: Uint8Array, aad: string, obj: unknown): string {
  const iv = rastgele(12), ct = gcm(k, iv, utf8(aad)).encrypt(utf8(JSON.stringify(obj))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64(o);
}
export function coz<T = any>(k: Uint8Array, aad: string, s: string): T {
  const b = b64Coz(s); if (b.length < 29) throw H('Kasa dosyası bozuk ya da değiştirilmiş');
  try { return JSON.parse(metinDen(gcm(k, b.subarray(0, 12), utf8(aad)).decrypt(b.subarray(12)))); } catch { throw H('Kasa dosyası bozuk ya da değiştirilmiş'); }
}
export function sar(k: Uint8Array, aad: string, ham: Uint8Array): string { const iv = rastgele(12), ct = gcm(k, iv, utf8(aad)).encrypt(ham), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64(o); }
export function sarAc(k: Uint8Array, aad: string, s: string): Uint8Array | null { try { const b = b64Coz(s); return gcm(k, b.subarray(0, 12), utf8(aad)).decrypt(b.subarray(12)); } catch { return null; } }

// Kurtarma anahtarı: 30 karakter Base32 (150 bit), 5'li gruplar
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const yeniKurtarma = () => { let s = ''; for (let i = 0; i < 30; i++) s += B32[rastgeleInt(32)]; return s.match(/.{5}/g)!.join('-'); };
export const kurtarmaNorm = (s: string) => String(s || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
export const kurtarmaKek = (anahtar: string, tuz: string) => hkdf(sha256, utf8(kurtarmaNorm(anahtar)), b64Coz(tuz), utf8('orvk-kurtarma'), 32);
export const ipucuNorm = (x: string) => String(x == null ? '' : x).normalize('NFC').toLocaleLowerCase('tr').replace(/\s+/g, '');
/** İpucu parolayı ya da bir parçasını (4+ karakter) içeriyor mu? (masaüstüyle aynı kural) */
export function ipucuParolaIcerir(ipucu: string, parola: string): boolean {
  const i = ipucuNorm(ipucu), p = ipucuNorm(parola); if (!p) return false; if (i.indexOf(p) >= 0) return true;
  for (let k = 0; k + 4 <= p.length; k++) if (i.indexOf(p.slice(k, k + 4)) >= 0) return true; return false;
}
