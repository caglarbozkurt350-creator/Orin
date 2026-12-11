// 0.9.52 · Yıllık izinde Cumartesi bağlama kuralı (masaüstü renderer/js/orv-izin-cumartesi.js ile aynı hesap; yalnız önizleme).
// Cumartesi işveren iznidir, yıllık izinden düşmez. Yıllık izin hafta sonuna bitişikse (Cuma ya da Pazartesi, araya giren
// tam gün resmî tatil dahil; arife yarım iş günüdür, bağlamayı keser) o Cumartesi de 1 gün düşer; aynı Cumartesi bir kez. Kalan izin yoksa düşülmez. Pazar ve resmî tatil düşmez.

// Resmî tatil ve arifeler (masaüstü data.js HO ile aynı; yıllık güncellenir)
export const RESMI_TATIL = new Set([
  '2026-1-1', '2026-3-19', '2026-3-20', '2026-3-21', '2026-3-22', '2026-4-23', '2026-5-1', '2026-5-19', '2026-5-26', '2026-5-27', '2026-5-28', '2026-5-29', '2026-5-30',
  '2026-7-15', '2026-8-30', '2026-10-28', '2026-10-29', '2027-1-1', '2027-3-8', '2027-3-9', '2027-3-10', '2027-3-11', '2027-4-23', '2027-5-1', '2027-5-15', '2027-5-16',
  '2027-5-17', '2027-5-18', '2027-5-19', '2027-7-15', '2027-8-30', '2027-10-28', '2027-10-29',
]);
/** Arifeler (yarım iş günü): bağlamayı keser, kendisi yıllık izin girildiyse bağlar */
export const ARIFE = new Set(['2026-3-19', '2026-5-26', '2026-10-28', '2027-3-8', '2027-5-15', '2027-10-28']);
/** 1 tam gün tatil, 0.5 arife, 0 değil */
export const tatilDegeri = (k: string) => (ARIFE.has(k) ? 0.5 : RESMI_TATIL.has(k) ? 1 : 0);

const GA = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const pp = (k: string) => { const a = k.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
const kk = (d: Date) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const kay = (k: string, n: number) => { const d = pp(k); d.setDate(d.getDate() + n); return kk(d); };

export type DusumSatir = { k: string; tur: 'is' | 'cts'; dustu: boolean; neden?: 'Cuma' | 'Pazartesi' };

/** gunler: yıllık izin iş günleri; bakiye null = sınır yok. Dönüş sıralı düşüm satırları ve toplam. */
export function cumartesiDusum(gunler: string[], tatilMi: (k: string) => number = tatilDegeri, bakiye: number | null = null) {
  const set = new Set<string>();
  const L = gunler.filter((k) => { const w = pp(k).getDay(); return w > 0 && w < 6 && tatilMi(k) !== 1 && !set.has(k) && !!set.add(k); }).sort((a, b) => pp(a).getTime() - pp(b).getTime());
  const acik = (k: string) => { const w = pp(k).getDay(); return w > 0 && w < 6 && (set.has(k) || tatilMi(k) === 1); };
  const gor = new Set<string>(), sira: DusumSatir[] = [];
  let kal = bakiye, top = 0;
  for (const k of L) {
    top++; if (kal != null) kal--; sira.push({ k, tur: 'is', dustu: true });
    const ad: [string, 'Cuma' | 'Pazartesi'][] = [];
    let d = kay(k, 1); while (acik(d)) d = kay(d, 1); if (pp(d).getDay() === 6) ad.push([d, 'Cuma']);
    let g = kay(k, -1); while (acik(g)) g = kay(g, -1); if (pp(g).getDay() === 0) ad.push([kay(g, -1), 'Pazartesi']);
    for (const [c, neden] of ad) {
      if (gor.has(c) || tatilMi(c)) continue; gor.add(c);
      const ok = kal == null || kal > 0; if (ok) { top++; if (kal != null) kal--; }
      sira.push({ k: c, tur: 'cts', dustu: ok, neden });
    }
  }
  return { toplam: top, sira };
}

/** Yeni izin günlerinin ek düşümü (mevcut yıllık izin günleriyle birlikte; daha önce düşmüş Cumartesi tekrar sayılmaz) */
export function izinOnizleme(yeni: string[], mevcut: string[], tatilMi?: (k: string) => number) {
  const once = new Set(cumartesiDusum(mevcut, tatilMi).sira.filter((s) => s.tur === 'cts').map((s) => s.k)), es = new Set(mevcut);
  const sat = cumartesiDusum(mevcut.concat(yeni), tatilMi).sira.filter((s) => (s.tur === 'is' ? !es.has(s.k) : !once.has(s.k)));
  if (!sat.length) return '';
  const g = (k: string) => pp(k).getDate() + '.' + (pp(k).getMonth() + 1);
  return 'Bu izin ' + sat.length + ' gün düşer: ' + sat.map((s) => GA[pp(s.k).getDay()] + (s.tur === 'cts' ? ' (bağlama)' : '') + ' ' + g(s.k)).join(' + ') +
    (sat.some((s) => s.tur === 'cts') ? ' · kalan izin yoksa Cumartesi düşülmez' : '');
}
