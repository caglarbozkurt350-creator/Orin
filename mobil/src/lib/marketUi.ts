// Menü & Market ekran durumu (yalnız bellek) ve "Geri al"lı kaldırma.
// Kaldırma olayı ~6 sn bekletilir; bu arada uygulama kapanırsa hiçbir şey silinmez.
import { useSyncExternalStore } from 'react';
import { durum } from '@/lib/depo';

export type MarketDurum = {
  /** Menü & Market sayfası açık (alt ekleme çubuğu ve başlık düğmesi için) */
  acik: boolean;
  tab: 'menu' | 'market';
  /** '' ana · ay · tarif · toplu (ekle) · aktar (tarif içe aktar) · plan (Menü Planlayıcı) */
  gor: '' | 'ay' | 'tarif' | 'toplu' | 'aktar' | 'plan';
  /** market gün süzgeci: '' tümü ya da YYYY-AA-GG */
  gun: string;
  /** seçim kipi: seçilen kimlik / gün anahtarı; null = kapalı */
  sec: Record<string, 1> | null;
  /** tarif ayrıntısı */
  tarif: string;
  pencere: boolean;
  gizli: Record<string, 1>;
  geri: string;
};
const BAS: MarketDurum = { acik: false, tab: 'market', gor: '', gun: '', sec: null, tarif: '', pencere: false, gizli: {}, geri: '' };
let D = BAS;
const dinle = new Set<() => void>();
export const marketKoy = (y: Partial<MarketDurum>) => { D = { ...D, ...y }; dinle.forEach((f) => f()); };
export const useMarket = () => useSyncExternalStore((cb) => { dinle.add(cb); return () => { dinle.delete(cb); }; }, () => D);

export const BEKLEME_MS = 6000;
let bekleyen: { yap: () => void; hesap?: string; t: ReturnType<typeof setTimeout> } | null = null;
/** Bekleyen kaldırmayı hemen uygular (hesap değiştiyse uygulamaz) */
export function kaldirBitir() {
  const b = bekleyen; if (!b) return; bekleyen = null; clearTimeout(b.t);
  if (b.hesap === durum().ayar.hesap) b.yap();
  marketKoy({ gizli: {}, geri: '' });
}
export function geriAl() { if (bekleyen) clearTimeout(bekleyen.t); bekleyen = null; marketKoy({ gizli: {}, geri: '' }); }
/** anahtarlar ekranda hemen gizlenir; yap() süre dolunca çalışır */
export function kaldirErtele(yazi: string, anahtarlar: string[], yap: () => void) {
  kaldirBitir();
  bekleyen = { yap, hesap: durum().ayar.hesap, t: setTimeout(kaldirBitir, BEKLEME_MS) };
  marketKoy({ geri: yazi, gizli: Object.fromEntries(anahtarlar.map((a) => [a, 1 as const])) });
}
