// Türkçe tutar okuma (tek kural): virgül varsa nokta binliktir; virgül yoksa nokta yalnız binlik kalıbında (1.250, 12.500) silinir (0.500 ondalıktır),
// yoksa ondalıktır (12.50). Test: tools/telefon-151-test.js. Bağımlılığı yok.
/** "9.000", "9000,50", "1,75", "12.50" → sayı; boş → null; okunamazsa NaN */
export function trSayi(x: string): number | null {
  let t = String(x ?? '').replace(/\s|₺/g, ''); if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t); return isFinite(n) ? n : NaN;
}
/** Kuruşa yuvarlanmış tutar; boş ya da okunamayan → 0 */
export const tutarOku = (x: string): number => Math.round((trSayi(x) || 0) * 100) / 100;
