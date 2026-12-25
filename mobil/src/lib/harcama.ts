// Harcama / gelir formunun (bilesen/AileOrtak.tsx › ParaFormu) olayı. Bağımsız modül: tools/telefon-kuyruk-test.js sınar.
export type Harcama = { gelir: boolean; kasa: 'cep' | 'ortak'; kat: string; tutar: number; ad: string; tarih: string };

export function harcamaOlayi(es: boolean, h: Harcama): [string, Record<string, unknown>] {
  const { gelir, kasa, kat, tutar: t, tarih } = h, ad = h.ad.trim();
  if (es) return gelir ? ['es_gelir', { tutar: t, ad, kat: ad || 'Gelir', tarih }] : ['es_harcama', { tutar: t, ad, kasa, kat: kasa === 'ortak' ? kat : 'Cep harçlığı', tarih }];
  return ['finans_kayit', { tur: gelir ? 'gelir' : 'gider', kim: 'cagla', tutar: t, kalem: gelir ? ad || 'Gelir' : kasa === 'cep' ? 'Cep harçlığı · Çağlar' : kat, not: gelir ? '' : ad, tarih, ...(kasa === 'cep' && !gelir ? { hk: 'c' } : {}) }];
}
