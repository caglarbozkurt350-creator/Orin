// 0.9.147 · Kasa dosyası geçici dosyaya yazılıp yerine taşınır; yarım yazımda eski dosya kalır. Bağımsız modül: tools/telefon-kuyruk-test.js sınar.
import type { Depo } from './cekirdek.ts';

export type DosyaIsi = { varMi(ad: string): boolean; oku(ad: string): Promise<string>; yaz(ad: string, s: string): void; tasi(kaynak: string, hedef: string): void };

export function atomikDepo(f: DosyaIsi, ad: string): Depo {
  const gecici = ad + '.yeni';
  /** Taşıma sırasında kesildiyse asıl dosya yoktur, tam yazılmış geçici dosya vardır. Yarım dosya sayılmaz. */
  const kalan = async () => { if (!f.varMi(gecici)) return null; const s = await f.oku(gecici); try { JSON.parse(s); return s; } catch { return null; } };
  return {
    async oku() { return f.varMi(ad) ? f.oku(ad) : kalan(); },
    async yaz(s: string) {
      if (!f.varMi(ad) && (await kalan()) != null) f.tasi(gecici, ad); // tek sağlam kopyanın üstüne yazılmaz
      f.yaz(gecici, s); f.tasi(gecici, ad);
    },
  };
}
