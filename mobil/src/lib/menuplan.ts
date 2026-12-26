// 0.9.155 · Menü Planlayıcı'nın telefondaki yazma kuralları (saf; yalnız tip içe aktarır → tools/menuplan-telefon-test.js).
// Ayar/plan/alındı: S.orvA.mplan alan parçaları (useTam(true) "yerel:1" ekler). Menü ve market: var olan menu_yaz / market_ekle.
// Tarifler ve seçim algoritması ortak dosyadadır (veri/orv-menuplan-hesap.js); işlevler onu MH olarak alır.
import type { Parca } from '@/lib/olay';

const KOK = ['S', 'orvA', 'mplan'];
const kopya = <T>(x: T): T => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
const nesne = (x: any) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

/** Ekranda kullanılan ayar: eksik alanlar programın varsayılanıyla (kayda kendiliğinden yazılmaz) */
export function ayarOku(MH: any, ham: any) {
  const v = MH.varsayilan();
  if (!ham) return v;
  const m = { ...v, ...ham };
  m.og = nesne(ham.og); m.dolap = nesne(ham.dolap); m.alindi = nesne(ham.alindi);
  return m;
}
/** Yalnız değişen alanlar gider; kayıt hiç yoksa bütün ayar bir kerede yazılır */
export function mplanP(MH: any, ham: any, degisen: Record<string, unknown>): Parca[] {
  if (!ham) return [{ y: [...KOK], n: kopya({ ...MH.varsayilan(), ...degisen }) }];
  return Object.keys(degisen).filter((k) => JSON.stringify(ham[k]) !== JSON.stringify(degisen[k])).map((k) => {
    const p: Parca = { y: [...KOK, k], n: kopya(degisen[k]) };
    if (ham[k] !== undefined) p.e = kopya(ham[k]);
    return p;
  });
}

type Olay = { tur: string; veri?: any; hesap?: string };
/** Haftalık şablonun bugünkü hali: bilgisayarın tam verisi + özet + henüz gitmemiş menu_yaz olayları */
export function sablonOku(tam: any, ozet: any, olaylar: Olay[]): Record<string, string> {
  const o: Record<string, string> = { ...nesne(tam), ...nesne(ozet) };
  for (const e of olaylar) if (e.tur === 'menu_yaz' && e.veri?.k) o[e.veri.k] = String(e.veri.v || '');
  return o;
}
/** Aktarılacaklar: boş öğünler ve dolu olup farklı olanlar ayrı (aynı yemek yazılıysa gönderilmez) */
export function menuAyir(yeni: Record<string, string>, mevcut: Record<string, string>) {
  const bos: [string, any][] = [], ust: [string, any][] = [];
  Object.keys(yeni).forEach((k) => {
    if (!mevcut[k]) bos.push(['menu_yaz', { k, v: yeni[k] }]);
    else if (mevcut[k] !== yeni[k]) ust.push(['menu_yaz', { k, v: yeni[k] }]);
  });
  return { bos, ust };
}

/** Yineleme denetimi için listedeki adlar (tam liste; özet 80 maddeyle sınırlı ama bekleyenleri taşır) */
export const marketAdlari = (tam: any, ozet: any): string[] => [...(Array.isArray(tam) ? tam : []), ...(Array.isArray(ozet) ? ozet : [])].map((x) => String(x?.ad || ''));

const REYON: Record<string, string> = { 'Et, tavuk ve balık': 'et', 'Süt ürünleri ve yumurta': 'sut', 'Sebze ve meyve': 'sebze', 'Bakliyat ve kuru gıda': 'temel' };
/** market_ekle olayları. Aynı ad iki birimle geçiyorsa tek madde olur, miktarlar yan yana yazılır. */
export function marketOlaylari(MH: any, liste: any[], alindi: any, adlar: string[], kimlik: () => string): [string, any][] {
  const tek = new Map<string, any>();
  for (const x of MH.eklenecek(liste, alindi, adlar)) {
    const mk = MH.miktar(x) as string, v = tek.get(x.ad);
    if (v) { if (mk) v.mk = (v.mk ? v.mk + ' + ' + mk : mk).slice(0, 20); continue; }
    const y: any = { id: kimlik(), ad: String(x.ad).slice(0, 60), mk: mk.slice(0, 20) };
    if (REYON[x.grup]) y.kat = REYON[x.grup];
    tek.set(x.ad, y);
  }
  return [...tek.values()].map((v) => ['market_ekle', v]);
}
