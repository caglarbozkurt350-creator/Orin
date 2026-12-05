// Bildirimler: gerçek veriden türetilir (azalan ilaç stoku, eşitleme durumu). 0.9.24'te ekip/görev/onay bildirimleri kaldırıldı.
// "Okundu" bilgisi yalnız bu telefonda tutulur (masaüstüyle eşitlenmez).
import Storage from 'expo-sqlite/kv-store';
import { useMemo, useSyncExternalStore } from 'react';
import { useVeri } from '@/lib/kullan';
import { kalanStok } from '@/lib/pdf';
import { benKimim, useRol } from '@/lib/rol';

export type Bildirim = { id: string; kanal: 'Sağlık' | 'Sistem'; baslik: string; alt: string; ts: number };

const ANAHTAR = 'orvane-bildirim-okundu-v1';
let OKUNDU: Record<string, 1> = (() => { try { return JSON.parse(Storage.getItemSync(ANAHTAR) || '{}'); } catch { return {}; } })();
const dn = new Set<() => void>();
const kaydet = () => { try { Storage.setItemSync(ANAHTAR, JSON.stringify(OKUNDU)); } catch {} dn.forEach((f) => f()); };
export function okunduYap(ids: string[]) { const y = { ...OKUNDU }; ids.forEach((i) => { y[i] = 1; }); OKUNDU = y; if (Object.keys(OKUNDU).length > 400) OKUNDU = Object.fromEntries(Object.entries(OKUNDU).slice(-300)); kaydet(); }

export function useBildirimler() {
  const { o, senk } = useVeri(), ben = benKimim(useRol());
  const okundu = useSyncExternalStore((cb) => { dn.add(cb); return () => { dn.delete(cb); }; }, () => OKUNDU);
  const liste = useMemo(() => {
    const r: Bildirim[] = [];
    (o.aile?.ilac || []).filter((i) => (i.kim || 'cagla') === ben).forEach((i) => {
      const k = kalanStok(i);
      if (k != null && k <= 7) r.push({ id: 'stok-' + i.id + '-' + k, kanal: 'Sağlık', baslik: i.ad + ' · stok azalıyor', alt: k === 0 ? 'Bitti, yenisini al' : 'Yaklaşık ' + k + ' gün kaldı', ts: i.stokTs || o.ts });
    });
    if (senk.hata) r.push({ id: 'sh-' + senk.hata, kanal: 'Sistem', baslik: 'Eşitleme çalışmıyor', alt: senk.hata, ts: Date.now() });
    return r.sort((a, b) => b.ts - a.ts).slice(0, 14);
  }, [o, ben, senk.hata]);
  return { liste, okundu, okunmamis: liste.filter((b) => !okundu[b.id]).length };
}
