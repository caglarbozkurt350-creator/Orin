// Orvane 0.9.60 · Şifre kasası kayıt türleri (masaüstü renderer/js/orv-kasa-tur.js ile aynı tablo). Eski kayıtlar bozulmaz: tür yoksa ya da eski "parola" ise "web".
export type TurId = 'web' | 'uygulama' | 'eposta' | 'banka' | 'wifi' | 'sunucu' | 'veritabani' | 'lisans' | 'not' | 'api';
export type TurBilgi = { id: TurId; ad: string; adres: string; ac: string; yol: string };
export const TURLER: TurBilgi[] = [
  { id: 'web', ad: 'Web sitesi', adres: 'Web adresi', ac: 'Siteyi aç', yol: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>' },
  { id: 'uygulama', ad: 'Uygulama / Program', adres: 'Program yolu ya da web adresi', ac: 'Programı aç', yol: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01"/>' },
  { id: 'eposta', ad: 'E-posta', adres: 'Web adresi', ac: 'Siteyi aç', yol: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>' },
  { id: 'banka', ad: 'Banka / Finans', adres: 'Web adresi', ac: 'Siteyi aç', yol: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>' },
  { id: 'wifi', ad: 'Wi-Fi', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01"/>' },
  { id: 'sunucu', ad: 'Sunucu / SSH', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>' },
  { id: 'veritabani', ad: 'Veritabanı', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>' },
  { id: 'lisans', ad: 'Yazılım lisansı', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4"/>' },
  { id: 'not', ad: 'Güvenli not', adres: 'Adres (isteğe bağlı)', ac: 'Siteyi aç', yol: '<path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/>' },
  { id: 'api', ad: 'API anahtarı', adres: 'Servis adresi', ac: 'Servisi aç', yol: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M14 9l2 2"/>' },
];
export function turNorm(t: unknown): TurId { const b = TURLER.find((x) => x.id === t); return b ? b.id : 'web'; }
export function turBul(t: unknown): TurBilgi { const i = turNorm(t); return TURLER.find((x) => x.id === i) as TurBilgi; }

// 0.9.63 · Platform (türden ayrı). Android amber: "Güncel" yeşiliyle karışmasın. Masaüstü ile aynı tablo.
export type PlatId = 'web' | 'android' | 'masaustu';
export type PlatBilgi = { id: PlatId; ad: string; renk: string; ac: string; yol: string };
export const PLATFORMLAR: PlatBilgi[] = [
  { id: 'web', ad: 'İnternet', renk: '#5aa9ff', ac: 'Siteyi aç', yol: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>' },
  { id: 'android', ad: 'Android uygulaması', renk: '#ffb020', ac: 'Uygulamayı aç', yol: '<path d="M5 17V11a7 7 0 0114 0v6a1 1 0 01-1 1H6a1 1 0 01-1-1zM8 5L6.5 3M16 5l1.5-2M9.5 11h.01M14.5 11h.01"/>' },
  { id: 'masaustu', ad: 'Masaüstü uygulaması', renk: '#b18cff', ac: 'Programı aç', yol: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>' },
];
const PLATLI: string[] = ['web', 'uygulama', 'eposta', 'banka', 'api'];
export const platVar = (tur: unknown): boolean => PLATLI.includes(turNorm(tur));
export const platNorm = (p: unknown): PlatId | '' => (p === 'android' || p === 'masaustu' || p === 'web' ? p : '');
export function platBul(p: unknown): PlatBilgi { const i = platNorm(p) || 'web'; return PLATFORMLAR.find((x) => x.id === i) as PlatBilgi; }
export function androidPaket(u: unknown): string { const m = /^android:\/\/[^@\s]*@([A-Za-z0-9._]+)\/?$/i.exec(String(u || '').trim()); return m ? m[1] : ''; }
export function androidAd(paket: unknown): string {
  let p = String(paket || '').split('.').filter(Boolean); if (!p.length) return '';
  if (p.length > 1 && /^(com|org|net|io|app|de|tr|co|me|uk|ru|fr)$/i.test(p[0])) p = p.slice(1);
  while (p.length > 1 && /^(android|app|apps|mobile|mobil|client|free|lite|prod)$/i.test(p[p.length - 1])) p.pop();
  const s = p[p.length - 1] || ''; if (s.length < 2) return String(paket);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function platTahmin(url: unknown, tur?: unknown): PlatId {
  const u = String(url || '').trim();
  if (androidPaket(u) || /^android:\/\//i.test(u)) return 'android';
  if (/^[A-Za-z]:[\\/]/.test(u) || /\.(exe|lnk)$/i.test(u)) return 'masaustu';
  if (/^https?:\/\//i.test(u)) return 'web';
  return turNorm(tur) === 'uygulama' ? 'masaustu' : 'web';
}
