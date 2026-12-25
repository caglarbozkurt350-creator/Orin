// Orvane Mobil · dış kaynaklar ve bu telefona özel tercihler (masaüstüyle eşitlenmez).
// • Piyasa: gram altın, dolar, euro (finans.truncgil.com, anahtarsız). 15 dk önbellek.
// • Haber: Google Haberler RSS, takip edilen anahtar kelimelerle. 1 saat önbellek.
// • Oyun: Steam "yakında çıkacak popüler" listesi + çıkış tarihleri. 12 saat önbellek.
// Tercihler: takip edilen oyunlar (zil = çıkış günü hatırlatması), haber anahtar kelimeleri, fiyat alarmları, sessiz saat.
import Storage from 'expo-sqlite/kv-store';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { yenilemeKur, yenileyiciKur, type Haber, type Oyun, type Takip } from '@/lib/disKaynak';
import { zFetch } from '@/lib/zfetch';

// ---------- Küçük kalıcı depo ----------
type Piyasa = { kod: 'GRA' | 'USD' | 'EUR'; ad: string; fiyat: number; degisim: number };
export type Alarm = { yon: 'ust' | 'alt'; sinir: number };
type Tercih = {
  takip: Record<string, Takip>;
  kelime: string[]; alarm: Partial<Record<Piyasa['kod'], Alarm>>; sessiz: boolean; okunan: Record<string, 1>;
};
type Dis = {
  piyasa: { ts: number; liste: Piyasa[]; hata?: string };
  haber: { ts: number; anahtar: string; liste: Haber[]; hata?: string };
  oyun: { ts: number; liste: Oyun[]; hata?: string };
  tercih: Tercih;
};
const ANAHTAR = 'orvane-dis-v1';
const BOS: Dis = { piyasa: { ts: 0, liste: [] }, haber: { ts: 0, anahtar: '', liste: [] }, oyun: { ts: 0, liste: [] }, tercih: { takip: {}, kelime: ['Menemen konut'], alarm: {}, sessiz: true, okunan: {} } };
let D: Dis = (() => { try { const s = Storage.getItemSync(ANAHTAR); if (s) { const d = JSON.parse(s); return { ...BOS, ...d, tercih: { ...BOS.tercih, ...(d.tercih || {}) } }; } } catch {} return BOS; })();
const dn = new Set<() => void>();
function koy(f: (d: Dis) => Dis) { D = f(D); try { Storage.setItemSync(ANAHTAR, JSON.stringify(D)); } catch {} dn.forEach((x) => x()); }
export function useDis<T>(sec: (d: Dis) => T): T { return useSyncExternalStore((cb) => { dn.add(cb); return () => { dn.delete(cb); }; }, () => sec(D)); }
export const disDurum = () => D;
const tercih = (y: Partial<Tercih>) => koy((d) => ({ ...d, tercih: { ...d.tercih, ...y } }));

// ---------- Piyasa ----------
const PIYASA_AD: [Piyasa['kod'], string][] = [['GRA', 'Gram altın'], ['USD', 'Dolar'], ['EUR', 'Euro']];
let _p = false;
export async function piyasaYenile(zorla = false) {
  if (_p || (!zorla && Date.now() - D.piyasa.ts < 15 * 60000)) return; _p = true;
  try {
    const r = await zFetch('https://finans.truncgil.com/v4/today.json'); if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const liste = PIYASA_AD.map(([kod, ad]) => ({ kod, ad, fiyat: +j[kod]?.Selling || 0, degisim: +j[kod]?.Change || 0 })).filter((x) => x.fiyat > 0);
    if (!liste.length) throw new Error('Fiyat bulunamadı');
    koy((d) => ({ ...d, piyasa: { ts: Date.now(), liste } }));
  } catch (e: any) { koy((d) => ({ ...d, piyasa: { ...d.piyasa, hata: 'Fiyatlar alınamadı (' + (e?.message || e) + ')' } })); }
  finally { _p = false; }
}
export const alarmKur = (kod: Piyasa['kod'], a: Alarm | null) => tercih({ alarm: { ...D.tercih.alarm, [kod]: a || undefined } });
/** Kurulu alarmlardan tetiklenenler (fiyat sınırı geçti) */
export function tetiklenen(liste: Piyasa[], alarm: Tercih['alarm']) {
  return liste.filter((p) => { const a = alarm[p.kod]; return a && (a.yon === 'ust' ? p.fiyat >= a.sinir : p.fiyat <= a.sinir); });
}
export const sessizDegis = () => tercih({ sessiz: !D.tercih.sessiz });
/** Sessiz saat 22:00–08:00: bu aralıkta alarm ve haber şeritleri sesli/üstte gösterilmez */
export function sessizMi(d = new Date()) { const h = d.getHours(); return D.tercih.sessiz && (h >= 22 || h < 8); }

// ---------- Haber (Google Haberler RSS) ve Oyun (Steam): mantık lib/disKaynak.ts ----------
export const { haberYenile, oyunYenile } = yenileyiciKur<Dis>({ getir: (u) => zFetch(u), al: () => D, koy, simdi: Date.now });
export function kelimeEkle(k: string) { const t = k.trim().slice(0, 40); if (!t || D.tercih.kelime.some((x) => x.toLocaleLowerCase('tr') === t.toLocaleLowerCase('tr'))) return; tercih({ kelime: [...D.tercih.kelime, t].slice(-5) }); haberYenile(true); }
export function kelimeSil(k: string) { tercih({ kelime: D.tercih.kelime.filter((x) => x !== k) }); koy((d) => ({ ...d, haber: { ...d.haber, liste: d.haber.liste.filter((h) => h.kelime !== k) } })); }
export const haberOku = (id: string) => tercih({ okunan: { ...Object.fromEntries(Object.entries(D.tercih.okunan).slice(-200)), [id]: 1 } });

export function takipDegis(o: { id: string; ad: string; ts: number | null }) {
  const t = { ...D.tercih.takip }; if (t[o.id]) delete t[o.id]; else t[o.id] = { ad: o.ad, ts: o.ts, zil: false }; tercih({ takip: t });
}
export function zilDegis(id: string) { const t = { ...D.tercih.takip }; if (t[id]) { t[id] = { ...t[id], zil: !t[id].zil }; tercih({ takip: t }); } }
export const kalanGun = (ts: number | null) => (ts == null ? null : Math.max(0, Math.ceil((ts - new Date().setHours(0, 0, 0, 0)) / 86400000)));

/** Ekran açıkken kaynakları (önbellek süresi geçtiyse) yeniler: açılışta, 15 dk'da bir ve uygulama öne gelince */
export function useDisYenile(ne: ('piyasa' | 'haber' | 'oyun')[]) {
  useEffect(() => yenilemeKur(() => { if (ne.includes('piyasa')) piyasaYenile(); if (ne.includes('haber')) haberYenile(); if (ne.includes('oyun')) oyunYenile(); }, AppState), [ne.join()]); // eslint-disable-line react-hooks/exhaustive-deps
}
