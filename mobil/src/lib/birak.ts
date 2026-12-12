// 0.9.73 · Bırakma / değişiklik geri bildirimi (masaüstü ORV.birak karşılığı): sönük hap, 4 sn kalır, "Geri al". Bileşen: bilesen/BirakHap.tsx
import { useSyncExternalStore } from 'react';

export type Hap = { id: number; metin: string; geriAl?: () => void };
let H: Hap | null = null, sayac = 0, zaman: ReturnType<typeof setTimeout> | null = null;
const dinleyen = new Set<() => void>();
function ilet() { dinleyen.forEach((f) => f()); }
export function birak(metin: string, geriAl?: () => void): void {
  if (zaman) clearTimeout(zaman);
  H = { id: ++sayac, metin, geriAl }; ilet();
  zaman = setTimeout(kapat, 4000);
}
export function kapat() { if (zaman) { clearTimeout(zaman); zaman = null; } H = null; ilet(); }
export function geriAl() { const h = H; kapat(); if (h?.geriAl) { try { h.geriAl(); } catch { /* geri alınamadı */ } } }
export function useHap(): Hap | null { return useSyncExternalStore((cb) => { dinleyen.add(cb); return () => { dinleyen.delete(cb); }; }, () => H); }
