// Orvane telefon şifre kasası (0.9.59) · masaüstüyle yerel ağ eşitlemesi (istemci). Bulut/internet YOK: yalnız özel ağ adresine (10./172.16-31./192.168.) gidilir.
// QR: orvk-es:1:IP:PORT:ANAHTAR (tek kullanımlık 32 B anahtar, base64url). İstek ve yanıt AES-256-GCM ile, HKDF ile ayrılmış anahtarlarla şifrelenir (ağ düz HTTP olsa da uçtan uca şifreli).
import { gcm } from '@noble/ciphers/aes.js';
import { b64, b64Coz, H, hkdfAl, metinDen, rastgele, utf8 } from './kripto.ts';

// Kanal biçimi (masaüstü Node crypto ile aynı): IV(12) ‖ etiket(16) ‖ şifreli veri. (Kasa dosyasındaki biçim IV ‖ veri ‖ etiket'tir; karışmasın diye ayrı.)
export function kanalSifrele(k: Uint8Array, aad: string | Uint8Array, obj: unknown): string {
  const iv = rastgele(12), c = gcm(k, iv, typeof aad === 'string' ? utf8(aad) : aad).encrypt(utf8(JSON.stringify(obj))), o = new Uint8Array(12 + c.length);
  o.set(iv); o.set(c.subarray(c.length - 16), 12); o.set(c.subarray(0, c.length - 16), 28); return b64(o);
}
export function kanalCoz(k: Uint8Array, aad: string | Uint8Array, s: string): any {
  const b = b64Coz(s); if (b.length < 29) throw H('Yanıt geçersiz');
  const c = new Uint8Array(b.length - 12); c.set(b.subarray(28)); c.set(b.subarray(12, 28), b.length - 28);
  try { return JSON.parse(metinDen(gcm(k, b.subarray(0, 12), typeof aad === 'string' ? utf8(aad) : aad).decrypt(c))); } catch { throw H('Yanıt geçersiz ya da değiştirilmiş'); }
}

export type QrBilgi = { ip: string; port: number; anahtar: Uint8Array };
export const OZEL = /^(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})$/;
export function qrCoz(metin: string): QrBilgi | null {
  const p = String(metin || '').split(':'); if (p.length !== 5 || p[0] !== 'orvk-es' || p[1] !== '1') return null;
  const port = Number(p[3]); if (!OZEL.test(p[2]) || !Number.isInteger(port) || port < 1024 || port > 65535) return null;
  let anahtar: Uint8Array; try { const d = p[4].replace(/-/g, '+').replace(/_/g, '/'); anahtar = b64Coz(d + '='.repeat((4 - d.length % 4) % 4)); } catch { return null; }
  return anahtar.length === 32 ? { ip: p[2], port, anahtar } : null;
}
export const istekGovde = (anahtar: Uint8Array, kayitlar: unknown[]) => JSON.stringify({ n: kanalSifrele(hkdfAl(anahtar, 'orvk-es-istek'), 'orvk-es-istek', { kayitlar }) });
export const yanitCoz = (anahtar: Uint8Array, govde: string): { kayitlar: unknown[] } => kanalCoz(hkdfAl(anahtar, 'orvk-es-yanit'), 'orvk-es-yanit', JSON.parse(govde).n);
export const _kanalSifrele = kanalSifrele;

/** Telefondaki kayıtları gönderir, masaüstünün kayıtlarını alır. İçe aktarma çağıranındır (kasa.esIce). */
export async function esitle(qr: QrBilgi, gonder: unknown[], sureSn = 25): Promise<{ kayitlar: unknown[] }> {
  const kont = new AbortController(), z = setTimeout(() => kont.abort(), sureSn * 1000);
  try {
    const r = await fetch('http://' + qr.ip + ':' + qr.port + '/es', { method: 'POST', headers: { 'content-type': 'application/json' }, body: istekGovde(qr.anahtar, gonder), signal: kont.signal });
    if (r.status === 423) throw H('Masaüstünde kasa kilitli. Önce masaüstünde kasayı aç.');
    if (r.status === 401) throw H('QR eski ya da yanlış. Masaüstünde yeni QR göster.');
    if (!r.ok) throw H('Masaüstü eşitlemeyi kabul etmedi');
    return yanitCoz(qr.anahtar, await r.text());
  } catch (e) { if (e instanceof Error && e.name === 'AbortError') throw H('Masaüstüne ulaşılamadı. Aynı Wi-Fi’de misin? Masaüstünde eşitleme açık mı?'); if (e instanceof H('x').constructor) throw e; throw H('Masaüstüne bağlanılamadı. Aynı Wi-Fi’de olduğundan emin ol.'); } finally { clearTimeout(z); }
}
