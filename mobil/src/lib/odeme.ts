// 0.9.153 · Araçlarım, Evim ve Bütçe "Yaklaşan masraflar": ödeme / gider olaylarının parçaları.
// Masaüstündeki OA.odendi (orv-butce-kural, orv-arac-ev), VR.giderKaydet ve FT.ode ile aynı iş. Gider + ödeme + sonraki vade TEK olaydır (bölünmez).
// Bakiye gönderilmez; kayıttaki bakDus / bakEk işaretine göre bilgisayar işler.
import { alanP, ekleP, Parca, yeniKimlik } from '@/lib/olay';

export const OH = require('@/veri/orv-ortak-hesap.js') as any;
export const bugunKey = (): string => OH.iso(new Date());
const dizi = (a: any): any[] => (Array.isArray(a) ? a : []);
const odemeler = (S: any) => dizi(S?.orvA?.odeme);
const giderBul = (S: any, id: string) => dizi(S?.finans?.kayit).find((k) => k && k.id == id);
const DEVIR = '2026-11'; // orv-butce-denetim.js BKD.DEVIR

const KAYIT_Y = ['S', 'finans', 'kayit'];
/** Masaüstündeki fnKaydet kaydı */
const giderKaydi = (o: { tutar: number; kalem: string; tarih: string; not: string }) => ({
  id: 'fn' + yeniKimlik(), tur: 'gider', kim: 'cagla', tutar: Math.round(o.tutar * 100) / 100,
  kalem: String(o.kalem || 'Diğer').slice(0, 40), tarih: o.tarih, not: o.not.slice(0, 200), ts: Date.now(), kaynak: 'masaustu',
}) as Record<string, any>;

/** Kaydın düzeltilen alanları (tam: bilgisayarda silinmişse geri konabilsin diye yeni hali).
 *  Değişmeyen alan gönderilmez: bilgisayar onu "zaten uygulanmış" sayıp bölünmez olayı çakışmaya düşürür. */
export function degis(yol: string[], eski: any, yeni: Record<string, unknown>): Parca[] {
  const tam = { ...eski, ...yeni };
  return Object.keys(yeni).filter((k) => JSON.stringify(eski[k]) !== JSON.stringify(yeni[k])).map((k) => ({ ...alanP([...yol, { id: String(eski.id) }, k], eski[k], yeni[k]), tam }));
}
const odemeDegis = (o: any, yeni: Record<string, unknown>) => degis(['S', 'orvA', 'odeme'], o, yeni);

/** Ödeme kapanır; gruplu ve tekrarlıysa sonraki vade açılır. odenYaz: FT.odemeKapat grupsuz ödemede de tarihi yazar */
function kapat(S: any, o: any, tarih: string, odenYaz = false): Parca[] {
  const yeni: Record<string, unknown> = { odendi: true };
  if (o.grup || odenYaz) yeni.odenTarih = tarih;
  let sonraki: any = null;
  if (o.grup && o.tekrar) {
    yeni.tekrarId = o.tekrarId || o.id;
    const liste = odemeler(S).map((x) => (x.id == o.id ? { ...x, ...yeni } : x));
    sonraki = OH.sonrakiOdeme(liste, { ...o, ...yeni }, yeniKimlik());
  }
  const p = odemeDegis(o, yeni);
  if (sonraki) p.push(ekleP(['S', 'orvA', 'odeme'], sonraki, sonraki.id));
  return p;
}

/** FT.odemeKapat: gider yazmadan beklenen ödemeyi kapatır */
export function odemeKapatParca(S: any, id: string, tarih: string): Parca[] {
  const o = odemeler(S).find((x) => x.id == id);
  return o && !o.odendi ? kapat(S, o, tarih, true) : [];
}

/** Beklenen ödemeyi öde: gider yazılır. Tutar yoksa masaüstü gibi yalnız işaretlenir. */
function odemeOde(S: any, o: any, tarih: string): { p: Parca[]; giderId: string } {
  const p: Parca[] = []; let giderId = '';
  if (+o.tutar > 0) {
    const r = giderKaydi({ tutar: +o.tutar, kalem: o.ad, tarih, not: 'Beklenen ödeme' });
    const B = S?.orvA?.bak || {};
    if (B.aile) r.bakDus = 'aile'; else if (B.cagla) r.bakDus = 'cagla';
    if (o.grup) { r.odemeId = o.id; r.varlikId = o.varlikId; r.grup = o.grup; }
    giderId = r.id; p.push(ekleP(KAYIT_Y, r, r.id));
  }
  return { p: [...p, ...kapat(S, o, tarih)], giderId };
}

export type Benzer = { tip: 'odeme' | 'gider'; id: string; ad: string; tutar: number; tarih: string };
/** FT.benzerler'in gider kayıtları: aynı tutar, dönemden en çok iki ay sonra, başka faturaya bağlı değil */
export function benzerler(S: any, f: any, odemeDe: boolean): Benzer[] {
  const es = (a: unknown) => Math.abs((+(a as number) || 0) - f.tutar) < 0.01, bagli: Record<string, 1> = {};
  dizi(S?.tasarruf?.fatura).forEach((x) => { if (x.id != f.id && x.bag) bagli[x.bag.tip + ':' + x.bag.id] = 1; if (x.id != f.id && x.giderId) bagli['gider:' + x.giderId] = 1; });
  const son = String(OH.ekleAy(f.donem + '-01', 2)).slice(0, 7);
  return [
    ...(odemeDe ? odemeler(S).filter((o) => !o.odendi && es(o.tutar) && !bagli['odeme:' + o.id]).map((o) => ({ tip: 'odeme' as const, id: String(o.id), ad: o.ad || 'Beklenen ödeme', tarih: o.tarih || '', tutar: +o.tutar })) : []),
    ...dizi(S?.finans?.kayit).filter((k) => {
      if (!k || k.tur != 'gider' || k.kim == 'sirket' || !es(k.tutar) || k.id == f.giderId || bagli['gider:' + k.id]) return false;
      const ay = String(k.tarih || '').slice(0, 7); return ay >= f.donem && ay <= son;
    }).map((k) => ({ tip: 'gider' as const, id: String(k.id), ad: (k.kalem || 'Gider') + (k.not ? ' · ' + k.not : ''), tarih: k.tarih || '', tutar: +k.tutar })),
  ];
}

export type OdeSonuc = { p: Parca[] } | { soru: Benzer[]; fatura: string } | { hata: string };
/** Fatura "ödendi" (FT.ode): gider bir kez yazılır. Benzer kayıt varsa ve ayri değilse soru döner, hiçbir şey yazılmaz. */
export function faturaOde(S: any, f: any, ayri = false, tarih = ''): OdeSonuc {
  const bugun = OH.tarOk(tarih) ? tarih : OH.tarOk(f.odemeTarih) ? f.odemeTarih : bugunKey(), gecerli = OH.faturaBagli(S, f), bag = gecerli ? f.bag : null;
  const gid = bag?.tip == 'gider' ? bag.id : f.giderId && giderBul(S, f.giderId) ? f.giderId : '';
  const yaz = (yeni: Record<string, unknown>) => degis(['S', 'tasarruf', 'fatura'], f, { ...yeni, durum: 'odendi' });
  const od = bag?.tip == 'odeme' ? odemeler(S).find((x) => x.id == bag.id) : null;
  if (gid) {
    const g = giderBul(S, gid); if (!g) return { hata: 'Gider kaydı bulunamadı' };
    const t = OH.tarOk(g.tarih) ? g.tarih : bugun;
    return { p: [...yaz({ giderId: g.id, odemeTarih: t, bag: { tip: 'gider', id: g.id } }), ...(od && !od.odendi ? kapat(S, od, t, true) : [])] };
  }
  if (!ayri) { const B = benzerler(S, f, !bag); if (B.length) return { soru: B, fatura: String(f.id) }; }
  if (od) {
    if (od.odendi) return { p: yaz({ odemeTarih: bugun }) };
    const r = odemeOde(S, od, bugun); // FT.coz: ödeme fatura tarihiyle ödenir
    return { p: [...r.p, ...yaz(r.giderId ? { odemeTarih: bugun, giderId: r.giderId } : { odemeTarih: bugun })] };
  }
  if (!(+f.tutar > 0)) return { hata: 'Faturada tutar yok: gider yazılamaz.' };
  const ay = OH.ayAd(f.donem);
  const r = giderKaydi({ tutar: +f.tutar, kalem: 'Fatura', tarih: bugun, not: OH.turAd(f.tur) + ' faturası · ' + ay + (f.kurum ? ' · ' + f.kurum : '') });
  return { p: [ekleP(KAYIT_Y, r, r.id), ...yaz({ giderId: r.id, odemeTarih: bugun, ...(f.bag ? { bag: null } : {}) })] }; // buraya gelen bağ geçersizdir
}

/** Yaklaşan listesindeki ✓ (beklenen ödeme ya da 'ft:' fatura satırı) */
export function odendi(S: any, id: string, ayri = false): OdeSonuc {
  const faturalar = dizi(S?.tasarruf?.fatura);
  if (id.startsWith('ft:')) {
    const f = faturalar.find((x) => 'ft:' + x.id === id);
    return f && f.durum != 'odendi' ? faturaOde(S, f, ayri) : { hata: 'Fatura bulunamadı ya da zaten ödendi' };
  }
  const o = odemeler(S).find((x) => x.id == id);
  if (!o || o.odendi) return { hata: 'Ödeme bulunamadı ya da zaten ödendi' };
  const bf = faturalar.find((f) => f.durum != 'odendi' && f.bag && f.bag.tip == 'odeme' && f.bag.id == id);
  return bf ? faturaOde(S, bf, ayri) : { p: odemeOde(S, o, bugunKey()).p };
}

/** Araç/ev gideri: beklenen olarak ya da "Ödendi olarak yaz" */
export function giderParcalari(S: any, g: 'arac' | 'ev', v: any, a: { tur: string; tutar: number; tarih: string; tekrar: string; odendi: boolean }): Parca[] {
  const ad = a.tur + ' · ' + v.ad, id = yeniKimlik();
  const o: Record<string, any> = { id, ad: ad.slice(0, 60), tutar: a.tutar, tarih: a.tarih, odendi: false, grup: g, varlikId: v.id, tur: a.tur, tekrar: a.odendi ? '' : a.tekrar };
  if (!a.odendi) return [ekleP(['S', 'orvA', 'odeme'], { ...o, tekrarId: id }, id)];
  const r = giderKaydi({ tutar: a.tutar, kalem: g == 'arac' ? 'Ulaşım' : 'Ev', tarih: a.tarih, not: ad });
  r.kisi = 'ortak';
  if (S?.orvA?.bak?.aile) r.bakDus = 'aile';
  // Kapanmış olabilecek ay: bilgisayar denetler, kapalıysa kayıt dışı harcamayla dengeler
  if (a.tarih.slice(0, 7) < bugunKey().slice(0, 7) && a.tarih.slice(0, 7) < DEVIR) r.bakEk = 'gecmis';
  r.odemeId = id; r.varlikId = v.id; r.grup = g;
  return [ekleP(KAYIT_Y, r, r.id), ekleP(['S', 'orvA', 'odeme'], { ...o, odendi: true, odenTarih: a.tarih }, id)];
}
