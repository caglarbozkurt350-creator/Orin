// Orvane Mobil · gezinti durumu: alt menü sekmesi, sekme içi bölümler, Ailem'de seçili kategori.
// Ekranlar arası geçiş buradan yapılır. (0.9.24: çalışan menüsü, Görevler ve Ekip sayfaları kaldırıldı)
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { acilisSayfaAl } from '@/lib/tema';

type Durum = {
  sekme: number; yon: 'r' | 'l';
  kayitBolum: 'ozet' | 'gun' | 'izin';
  /** Merkez: Ayarlar sayfasının bölümü (0.9.85) */
  ayarBolum: 'ayar' | 'esit' | 'guncel';
  aile: { kat: string | null };
  onizle: number;
  /** Masaüstü menüsünde (0.9.49) son dokunulan öğe; lib/menu.ts › aktifOge */
  oge: string | null;
};
// Açılış sayfası (0.9.48): varsayılan her açılışta 0 Anasayfa; Ayarlar'da “Son açılan” seçiliyse son alt menü sekmesi (0-4) açılır.
const SON_ANAHTAR = 'orvane-son-sekme';
function acilisSekmesi(): number {
  if (acilisSayfaAl() !== 'son') return 0;
  try { const n = Number(Storage.getItemSync(SON_ANAHTAR)); return Number.isInteger(n) && n >= 0 && n <= 4 ? n : 0; } catch { return 0; }
}
let D: Durum = { sekme: acilisSekmesi(), yon: 'r', kayitBolum: 'gun', ayarBolum: 'ayar', aile: { kat: null }, onizle: 0, oge: null };
const dn = new Set<() => void>();
const yay = () => dn.forEach((f) => f());
export const gezinti = () => D;
export function useGezinti<T>(sec: (d: Durum) => T): T { return useSyncExternalStore((cb) => { dn.add(cb); return () => { dn.delete(cb); }; }, () => sec(D)); }
function koy(y: Partial<Durum>) { D = { ...D, ...y }; yay(); }

/** Alt menü (0.9.0): 0 Anasayfa · 1 Ailem · 2 İş Hayatı (ortadaki +) · 3 Bana Özel · 4 Bildirim.
 *  Alt menüde olmayan sayfa: 5 Ayarlar (üstteki profil düğmesi) */
export const SEKME_AYAR = 5;
export function sekmeGit(i: number, o?: { kayit?: Durum['kayitBolum']; ayar?: Durum['ayarBolum'] }) {
  if (i >= 0 && i <= 4) { try { Storage.setItemSync(SON_ANAHTAR, String(i)); } catch {} }
  koy({ sekme: i, yon: i >= D.sekme ? 'r' : 'l', ...(o?.kayit ? { kayitBolum: o.kayit } : {}), ...(i === SEKME_AYAR ? { ayarBolum: o?.ayar || 'ayar' } : {}) });
}
export const ogeSec = (id: string | null) => koy({ oge: id });
export const kayitBolumu = (b: Durum['kayitBolum']) => koy({ kayitBolum: b });

/** Ailem sekmesi: seçili kategori */
export const aileSec = (id: string | null) => koy({ aile: { kat: id } });
/** Ayarlar › Sekmeler arası geçiş › Önizle: sayfa giriş animasyonunu yeniden oynatır */
export const gecisOnizle = () => koy({ onizle: D.onizle + 1 });

/** Finans › Bütçe'yi açar (hangi bölüm kaldıysa o değil) */
export const butceyeGit = () => { aileSec('butce'); ogeSec('butce'); sekmeGit(1); };
/** Tek Sağlık sayfası (0.9.150): ilaç, şeker, spor, kilo ve bant */
export const saglikaGit = () => { aileSec('saglik'); ogeSec('saglik'); sekmeGit(1); };
