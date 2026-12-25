// 0.9.135 · Telefondan yazma kuyruğu (saf çekirdek; dosya ve ağ dışarıdan verilir → tools/telefon-kuyruk-test.js).
// Kural: olay önce telefonun diskine yazılır, sonra gönderilir. Bilgisayar "işledim" (S.tel.islendi) diyene kadar kuyrukta kalır.
export type TelOlay = { id: string; ts: number; v: number; p: unknown[] };
type Kayit = { o: TelOlay; gitti?: 1 };
type Hesaplar = Record<string, Kayit[]>;
/** oku: dosya yoksa null. ayir: okunamayan dosyayı silmeden kenara koyar. */
export type KuyrukDepo = { oku(): Promise<string | null>; yaz(m: string): Promise<void>; ayir(): Promise<void> };
export type Gonder = (uid: string, o: TelOlay) => Promise<void>;
export const EN_BUYUK = 900000;

export function kuyrukKur(depo: KuyrukDepo, gonder: Gonder) {
  let h: Hesaplar | null = null, sira: Promise<unknown> = Promise.resolve();
  const gonderiyor: Record<string, Promise<void> | undefined> = {};
  // Bütün okuma/yazma tek sırada: iki kayıt birbirini ezmez
  const kilit = <T>(f: () => Promise<T>): Promise<T> => { const p = sira.then(f, f); sira = p.catch(() => {}); return p; };
  const al = async (): Promise<Hesaplar> => {
    if (h) return h;
    const m = await depo.oku(); if (m == null) return (h = {});
    try { const y = JSON.parse(m); if (!y || typeof y !== 'object' || Array.isArray(y)) throw new Error('biçim'); return (h = y); } catch { await depo.ayir(); return (h = {}); }
  };
  // Bellek ancak dosya yazıldıktan sonra değişir
  const koy = async (y: Hesaplar) => { await depo.yaz(JSON.stringify(y)); h = y; };
  const liste = async (uid: string) => (await al())[uid] || [];

  const bekleyen = (uid: string) => kilit(async () => (await liste(uid)).map((x) => x.o));
  const ekle = (uid: string, o: TelOlay) => kilit(async () => {
    if (!uid || !o || !/^[\w-]{1,64}$/.test(o.id) || !Array.isArray(o.p)) throw new Error('Geçersiz kayıt');
    if (JSON.stringify(o).length > EN_BUYUK) throw new Error('Kayıt çok büyük');
    const L = await liste(uid); if (L.some((x) => x.o.id === o.id)) return;
    await koy({ ...(await al()), [uid]: [...L, { o }] });
  });
  /** Bilgisayarın işlediklerini kuyruktan düşürür. Değiştiyse true */
  const temizle = (uid: string, islendi: Record<string, unknown> | undefined) => kilit(async () => {
    const L = await liste(uid), y = L.filter((x) => !(islendi && Object.prototype.hasOwnProperty.call(islendi, x.o.id)));
    if (y.length === L.length) return false;
    await koy({ ...(await al()), [uid]: y }); return true;
  });
  /** Gönderilmemişleri sırayla gönderir; ilk hatada durur (sıra bozulmaz), kalanlar sonraki turda gider */
  const bosalt = (uid: string): Promise<void> => {
    const var_ = gonderiyor[uid]; if (var_) return var_;
    const p = (async () => {
      for (;;) {
        const s = (await kilit(() => liste(uid))).find((x) => !x.gitti); if (!s) return;
        await gonder(uid, s.o);
        await kilit(async () => koy({ ...(await al()), [uid]: (await liste(uid)).map((x) => (x.o.id === s.o.id ? { ...x, gitti: 1 as const } : x)) }));
      }
    })().finally(() => { delete gonderiyor[uid]; });
    gonderiyor[uid] = p; return p;
  };
  /** Çıkış: sunucuya ulaşanlar telefondan kalkar; gönderilemeyenler hesabına bağlı kalır, aynı hesapla girilince gider. Kalan sayısı döner */
  const cikis = (uid: string) => kilit(async () => {
    const L = await liste(uid), kal = L.filter((x) => !x.gitti), y = { ...(await al()) };
    if (kal.length) y[uid] = kal; else delete y[uid];
    if (kal.length !== L.length || !L.length) await koy(y);
    return kal.length;
  });
  /** Sıradaki disk yazmaları bitince döner (yeniden başlatmadan önce beklenir) */
  const bitir = () => kilit(async () => {});
  return { bekleyen, ekle, temizle, bosalt, cikis, bitir };
}
