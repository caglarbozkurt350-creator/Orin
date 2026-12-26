// 0.9.154 · Telefondan düzeltme olaylarının parçaları (saf; çalışma anında içe aktarma yok → tools/telefon-olay-test.js).
// Her parçada yerel:1 bulunur; kuralları bilgisayar ayrıca denetler (renderer/js/orv-tel-yaz.js).
import type { Parca } from './olay';

const kopya = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const KD = /^Kayıt dışı (harcama|gelir)$/;

/** 'tam': düzelt ve sil · 'not': yalnız not ve kişi (bordro maaşı) · 'yok': programın ürettiği ya da şirket kaydı */
export function butceKural(r: any): 'tam' | 'not' | 'yok' {
  if (r.kim === 'sirket') return 'yok';
  if (/^br\d{4}-\d{2}$/.test(String(r.id || ''))) return 'not';
  return r.kd || r.kaynak === 'bakiye' || (r.kaynak === 'banka' && !r.elle && KD.test(r.kalem || '')) ? 'yok' : 'tam';
}

export type ButceForm = { tutar: number; tarih: string; kalem: string; not: string; tur: string; kisi?: string; hk: string | null };
/** Yalnız değişen alanlar: ad → [eski (yoksa null), yeni]. Değişiklik yoksa null. */
export function butceDuzeltP(r: any, f: ButceForm): Parca | null {
  if (butceKural(r) === 'yok') return null;
  const yalniz = butceKural(r) === 'not', alan: Record<string, [unknown, unknown]> = {}, tam = kopya(r);
  for (const ad of yalniz ? ['not', 'kisi'] : ['tutar', 'tarih', 'kalem', 'not', 'tur', 'kisi', 'hk']) {
    const n = (f as any)[ad], e = r[ad];
    if (n === undefined || (ad === 'tutar' ? Number(e) === n : ad === 'not' ? (e || '') === n : ad === 'hk' ? (e || null) === n : e === n)) continue;
    alan[ad] = [e === undefined ? null : e, n];
    if (n === null) delete tam[ad]; else tam[ad] = n;
  }
  return Object.keys(alan).length ? { y: ['S', 'finans', 'kayit', { id: String(r.id) }], alan, tam, yerel: 1 } : null;
}
export const butceSilP = (r: any): Parca | null =>
  butceKural(r) === 'tam' ? { y: ['S', 'finans', 'kayit', { id: String(r.id) }], e: kopya(r), yok: 1, yerel: 1 } : null;

/** İş günü anahtarı SIFIRSIZ 'YYYY-A-G' */
export const isGunu = (d: Date) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();

/** Fazla mesai; dk null = sil */
export function mesaiP(gun: string, eski: unknown, dk: number | null): Parca {
  const p: Parca = { y: ['OT', gun], yerel: 1 };
  if (eski !== undefined) p.e = eski;
  if (dk === null) p.yok = 1; else p.n = dk;
  return p;
}
export const isKaydiP = (gun: string, u: string, k: { kod: string; is: string; dk: number; du?: string }): Parca =>
  ({ y: ['E', gun], k: u, ekle: { u, k: k.kod, i: k.is, d: k.dk, st: 1, src: 'telefon', ...(k.du ? { du: k.du } : {}) }, yerel: 1 });

/** İlaç işareti: gün SIFIRLI 'YYYY-AA-GG'. eski doluysa kaldırır, değilse o günün planlı saatiyle işaretler. */
export function ilacP(gun: string, ilac: { id: string; saat?: string }, eski: unknown): Parca {
  const y = ['S', 'orvA', 'ilacAl', gun + '|' + ilac.id];
  if (eski !== undefined) return { y, e: eski, yok: 1, yerel: 1 };
  const [ya, ay, g] = gun.split('-').map(Number), [sa, dk] = String(ilac.saat || '12:00').split(':').map(Number);
  return { y, n: new Date(ya, ay - 1, g, sa || 0, dk || 0).getTime(), yerel: 1 };
}

/** Bordro, Araç/Ev, Tasarruf/Fatura, Yaklaşan parçaları. "Geri koy" ve çakışma kararı (TEL.*) işaretsiz kalır. */
export const yerelP = (p: Parca[]): Parca[] => p.map((x) => (x.k && !x.y && x.k.startsWith('TEL.') ? x : { ...x, yerel: 1 }));

/** Proje silme (masaüstü delProj ile aynı kapsam: proje, ona girilmiş kayıtlar, durum ve plan satırları).
 *  yerel YOK: bilgisayar genel yoldan işler (yerel denetimi yalnız dört işi kabul eder). */
export function projeSilP(st: any, kod: string): { p: Parca[]; kayit: number } {
  const p: Parca[] = [], sil = (y: any[], e: unknown) => { p.push({ y, e: kopya(e), yok: 1 }); };
  let kayit = 0;
  for (const g of Object.keys(st?.E || {})) {
    const L: any[] = st.E[g] || [], giden = L.filter((e) => e.k === kod), kim = (e: any) => String(e.u || e.pid || '');
    if (!giden.length) continue;
    kayit += giden.length;
    if (giden.every((e) => kim(e) && L.filter((x) => kim(x) === kim(e)).length === 1)) giden.forEach((e) => sil(['E', g, { id: kim(e) }], e));
    else if (giden.length === L.length) sil(['E', g], L);
    else p.push({ y: ['E', g], e: kopya(L), n: kopya(L.filter((e) => e.k !== kod)) });
  }
  for (const m of Object.keys(st?.PR || {})) {
    const L: any[] = st.PR[m] || [], x = L.find((r) => r[0] === kod);
    if (!x) continue;
    if (L.length === 1 && st.UM?.[m] !== undefined) { sil(['PR', m], L); sil(['UM', m], st.UM[m]); }
    else sil(['PR', m, { id: kod }], x);
  }
  for (const b of ['UP', 'PS']) if (st?.[b]?.[kod] !== undefined) sil([b, kod], st[b][kod]);
  const pt: any[] = st?.PT || [], kalan = pt.filter((x) => x[0] !== kod);
  if (kalan.length !== pt.length) p.push({ y: ['PT'], e: kopya(pt), n: kopya(kalan) });
  return { p, kayit };
}
