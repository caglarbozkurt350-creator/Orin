// 0.9.145 · Telefonun yerel durumunu güvenli okuma/yazma (saf çekirdek; depo dışarıdan verilir → tools/telefon-kuyruk-test.js).
// Kural: okunamayan kayıt boş durumla ezilmez. Bozuksa ham hali kenara kopyalanır; okuma hata veriyorsa okunana kadar yazılmaz.
type Saklanan = { ozet: unknown; olaylar: { id: string }[]; ayar: { hesap?: string } };
/** oku: kayıt yoksa null · yaz ve ayir: yazamazsa hata fırlatır */
export type SaklaDepo = { oku(): string | null; yaz(m: string): void; ayir(m: string): void };

export function saklaKur<T extends Saklanan>(depo: SaklaDepo, kur: (ham: any) => T) {
  let okunamadi = false, uyari = '';
  const coz = (m: string | null): T => {
    if (m == null) return kur({});
    try {
      const d = JSON.parse(m);
      if (!d || typeof d !== 'object' || Array.isArray(d) || (d.olaylar != null && !Array.isArray(d.olaylar))) throw new Error('biçim');
      return kur(d);
    } catch {
      depo.ayir(m);
      uyari = 'Telefondaki kayıt dosyası okunamadı; kopyası kenara ayrıldı. Bilgisayara gitmemiş işlemler eksik olabilir, kontrol et.';
      return kur({});
    }
  };
  const oku = (): T => {
    try { const d = coz(depo.oku()); okunamadi = false; return d; }
    catch { okunamadi = true; uyari = 'Telefondaki kayıtlar şu an okunamıyor. Uygulamayı kapatıp yeniden aç.'; return kur({}); }
  };
  /** Yazar; yazılan durumu döner (ilk okuma başarısız olduysa diskteki olaylarla birleştirilmiş). Yazamazsa hata fırlatır. */
  const yaz = (d: T): T => {
    if (okunamadi) {
      const e = coz(depo.oku()), var_ = new Set(d.olaylar.map((o) => o.id));
      d = { ...d, olaylar: [...e.olaylar.filter((o) => !var_.has(o.id)), ...d.olaylar], ozet: d.ozet ?? e.ozet, ayar: { ...e.ayar, ...(d.ayar.hesap ? d.ayar : {}) } };
    }
    depo.yaz(JSON.stringify(d)); okunamadi = false; return d;
  };
  return { oku, yaz, uyari: () => uyari };
}
