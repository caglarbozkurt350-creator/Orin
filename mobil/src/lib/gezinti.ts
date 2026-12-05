// Orvane Mobil · gezinti durumu: alt menü sekmesi, sekme içi bölümler, Ailem'de seçili kategori.
// Ekranlar arası geçiş buradan yapılır. (0.9.24: çalışan menüsü, Görevler ve Ekip sayfaları kaldırıldı)
import { useSyncExternalStore } from 'react';

type Durum = {
  sekme: number; yon: 'r' | 'l';
  kayitBolum: 'gun' | 'izin';
  aile: { kat: string | null };
  onizle: number;
};
let D: Durum = { sekme: 0, yon: 'r', kayitBolum: 'gun', aile: { kat: null }, onizle: 0 };
const dn = new Set<() => void>();
const yay = () => dn.forEach((f) => f());
export const gezinti = () => D;
export function useGezinti<T>(sec: (d: Durum) => T): T { return useSyncExternalStore((cb) => { dn.add(cb); return () => { dn.delete(cb); }; }, () => sec(D)); }
function koy(y: Partial<Durum>) { D = { ...D, ...y }; yay(); }

/** Alt menü (0.9.0): 0 Anasayfa · 1 Ailem · 2 İş Hayatı (ortadaki +) · 3 Bana Özel · 4 Bildirim.
 *  Alt menüde olmayan sayfa: 5 Ayarlar (üstteki profil düğmesi) */
export const SEKME_AYAR = 5;
export function sekmeGit(i: number, o?: { kayit?: Durum['kayitBolum'] }) {
  koy({ sekme: i, yon: i >= D.sekme ? 'r' : 'l', ...(o?.kayit ? { kayitBolum: o.kayit } : {}) });
}
export const kayitBolumu = (b: Durum['kayitBolum']) => koy({ kayitBolum: b });

/** Ailem sekmesi: seçili kategori */
export const aileSec = (id: string | null) => koy({ aile: { kat: id } });
/** Ayarlar › Sekmeler arası geçiş › Önizle: sayfa giriş animasyonunu yeniden oynatır */
export const gecisOnizle = () => koy({ onizle: D.onizle + 1 });
