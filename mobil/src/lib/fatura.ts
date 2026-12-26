// 0.9.153 · Telefonda fatura kaydetme / bağlama: masaüstü renderer/js/orv-fatura.js (FT.temizle, FT.dogrula, FT.ekle, FT.guncelle, FT.bagla) ile aynı kurallar.
// Eşlik denetimi: tools/telefon-odeme-test.js. Kayıt + gider + ödeme TEK olaydır.
import { ekleP, Parca, yeniKimlik } from '@/lib/olay';
import { Benzer, benzerler, degis, faturaOde, OH, odemeKapatParca } from '@/lib/odeme';

export const KANAL: [string, string][] = [['sms', 'SMS'], ['eposta', 'E-posta'], ['posta', 'Posta'], ['uygulama', 'Uygulama / e-Devlet'], ['diger', 'Diğer (elle yaz)']];
const dizi = (a: any): any[] => (Array.isArray(a) ? a : []);
const YOL = ['S', 'tasarruf', 'fatura'];
const r2 = (n: number) => Math.round((+n || 0) * 100) / 100;
/** FT.sayi: "1.234,56" · "1234.5" · "1.234" → sayı; boş → null; geçersiz → NaN */
export function sayi(x: unknown): number | null {
  if (x == null) return null;
  if (typeof x === 'number') return isFinite(x) ? x : NaN;
  let s = String(x).trim().replace(/\s/g, '').replace(/₺|TL|kWh|m³|m3/gi, '');
  if (s === '') return null;
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^-?\d*\.?\d+$/.test(s) ? +s : NaN;
}

/** Form (yazı alanları) → kayıt. Türde sorulmayan alanın eski değeri korunur. */
export function faturaKur(o: Record<string, any>, eski?: any): { f?: any; hata?: string; uyari: string[] } {
  const f = eski || {}, u: string[] = [];
  const tur = OH.turBul(o.tur) ? o.tur : f.tur || '';
  const var_ = (k: string) => OH.faturaAlanVar(tur, k) as boolean;
  const yaz = (k: string, d: any) => (o[k] === undefined ? (f[k] === undefined ? d : f[k]) : o[k]);
  const n = (k: string) => sayi(o[k] === undefined ? f[k] : o[k]);
  const tarih = (k: string) => (var_(k) ? String(yaz(k, '') || '') : String(f[k] || ''));
  const s = (k: string) => (var_(k) ? n(k) : f[k] == null ? null : f[k]);
  const c: any = {
    tur, kurum: String(yaz('kurum', '') || '').trim().slice(0, 60), donem: String(yaz('donem', '') || '').trim(), tutar: n('tutar'),
    ilkTarih: tarih('ilkTarih'), sonTarih: tarih('sonTarih'), ilkSayac: s('ilkSayac'), sonSayac: s('sonSayac'),
    sonOdeme: String(yaz('sonOdeme', '') || ''), onceki: n('onceki'), destek: s('destek'), kanal: KANAL.some((x) => x[0] === yaz('kanal', '')) ? yaz('kanal', '') : '',
    kanalDiger: String(yaz('kanalDiger', '') || '').trim().slice(0, 40), durum: yaz('durum', 'bekliyor') === 'odendi' ? 'odendi' : 'bekliyor', odemeTarih: String(yaz('odemeTarih', '') || ''),
    not: String(yaz('not', '') || '').trim().slice(0, 300),
  };
  for (const [k, boy] of [['hatNo', 30], ['paket', 60], ['taahhut', 10], ['asim', 0]] as const) {
    const v = var_(k) ? (k === 'asim' ? n(k) : String(yaz(k, '') || '').trim().slice(0, boy)) : f[k];
    if (f[k] !== undefined || (v != null && v !== '')) c[k] = v;
  }
  if (!c.tur) return { hata: 'Fatura türünü seç', uyari: u };
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(c.donem)) return { hata: 'Dönemi YYYY-AA olarak yaz', uyari: u };
  if (c.tutar == null || !isFinite(c.tutar) || !(c.tutar > 0)) return { hata: 'Fatura tutarını yaz (örn. 1.234,56)', uyari: u };
  const AD: Record<string, string> = { ilkSayac: 'ilk sayaç', sonSayac: 'son sayaç', onceki: 'önceki aydan kalan', destek: 'devlet desteği', asim: 'aşım / ek ücret' };
  for (const k of Object.keys(AD)) if (typeof c[k] === 'number' && isNaN(c[k])) u.push('Sayı okunamadı: ' + AD[k] + ' boş sayıldı');
  if (c.ilkSayac != null && c.sonSayac != null && isFinite(c.ilkSayac) && isFinite(c.sonSayac) && c.sonSayac < c.ilkSayac) u.push('Son sayaç ilk sayaçtan küçük (sayaç değişimi olabilir); tüketim hesaplanmaz');
  if (OH.tarOk(c.ilkTarih) && OH.tarOk(c.sonTarih) && c.sonTarih < c.ilkTarih) u.push('Son okuma tarihi ilk okumadan önce; tarihler ters olabilir');
  // tamam()
  const sk = (v: any) => (typeof v === 'number' && isFinite(v) ? r2(v) : null);
  c.tutar = r2(c.tutar);
  for (const k of ['ilkSayac', 'sonSayac']) c[k] = typeof c[k] === 'number' && isFinite(c[k]) ? Math.round(c[k] * 1000) / 1000 : null;
  c.onceki = sk(c.onceki); c.destek = sk(c.destek);
  if (c.asim !== undefined) c.asim = sk(c.asim);
  if (c.taahhut !== undefined) c.taahhut = OH.tarOk(c.taahhut) ? c.taahhut : '';
  for (const k of ['ilkTarih', 'sonTarih', 'sonOdeme', 'odemeTarih']) c[k] = OH.tarOk(c[k]) ? c[k] : '';
  return { f: c, uyari: u };
}

const liste = (S: any) => dizi(S?.tasarruf?.fatura);
const ileListe = (S: any, f: any) => ({ ...S, tasarruf: { ...S?.tasarruf, fatura: [...liste(S).filter((x) => x.id !== f.id), f] } });
/** faturaOde parçaları: faturaya ait olanlar nesneye uygulanır, diğerleri (gider, ödeme) olayda kalır */
function ayir(f: any, p: Parca[]) {
  const son = { ...f }, diger: Parca[] = [];
  for (const x of p) {
    const y = x.y as any[];
    if (y && y[2] === 'fatura' && y.length === 5) { if (x.yok) delete son[y[4]]; else son[y[4]] = x.n; } else diger.push(x);
  }
  return { son, diger };
}

export type Soru = { id: string; ode: boolean; benzer: Benzer[] };
export type Kayit = { p: Parca[]; uyari: string[]; soru?: Soru } | { hata: string };

/** Form kaydet. "Ödendi" seçildiyse ve benzer kayıt varsa fatura "bekliyor" yazılır ve soru döner. */
export function faturaKaydet(S: any, o: Record<string, any>, id: string, bag?: { tip: string; id: string } | null): Kayit {
  const eski = id ? liste(S).find((x) => x.id === id) : undefined;
  if (id && !eski) return { hata: 'Fatura bulunamadı' };
  const k = faturaKur(o, eski);
  if (!k.f) return { hata: k.hata! };
  const c = k.f, uyari = k.uyari;
  const odenecek = c.durum === 'odendi' && eski?.durum !== 'odendi';
  if (eski?.durum === 'odendi' && o.durum === 'bekliyor') uyari.push('Ödendi durumu geri alınmaz; diğer alanlar kaydedildi');
  let f: any = eski ? { ...eski, ...c, durum: eski.durum, ...(eski.durum === 'odendi' ? { odemeTarih: eski.odemeTarih } : {}) }
    : { ...c, id: 'ft' + yeniKimlik(), dosya: null, bag: bag?.id ? { tip: bag.tip === 'gider' ? 'gider' : 'odeme', id: String(bag.id) } : null, giderId: '', ts: Date.now(), durum: 'bekliyor' };
  let diger: Parca[] = [], soru: Soru | undefined;
  if (odenecek) {
    const r = faturaOde(ileListe(S, f), f, false, c.odemeTarih);
    if ('hata' in r) return { hata: r.hata };
    if ('soru' in r) soru = { id: f.id, ode: true, benzer: r.soru };
    else ({ son: f, diger } = ayir(f, r.p));
  } else if (f.durum !== 'odendi' && !f.bag) {
    const B = benzerler(ileListe(S, f), f, true);
    if (B.length) soru = { id: f.id, ode: false, benzer: B };
  }
  const p = eski ? degis(YOL, eski, f) : [ekleP(YOL, f, f.id)];
  return { p: [...diger, ...p], uyari, soru };
}

/** Soru penceresinde "Bağla": gidere → ödendi (gider yazılmaz); ödemeye → bağlanır, ode ise ödeme de ödenir */
export function faturaBagla(S: any, id: string, b: Benzer, ode: boolean): { p: Parca[] } | { hata: string } {
  const f = liste(S).find((x) => x.id === id);
  if (!f) return { hata: 'Fatura bulunamadı' };
  if (f.durum === 'odendi') return { hata: 'Fatura zaten ödendi' };
  const bag = { tip: b.tip, id: b.id };
  if (b.tip === 'odeme' && !ode) return { p: degis(YOL, f, { bag }) };
  const g = { ...f, bag }, r = faturaOde(ileListe(S, g), g, true);
  if ('hata' in r) return r;
  if ('soru' in r) return { hata: 'Benzer kayıt var' };
  const { son, diger } = ayir(g, r.p);
  // Gidere bağlanırken önceden bağlı beklenen ödeme de kapanır
  const onceki = b.tip === 'gider' && f.bag?.tip === 'odeme' && OH.faturaBagli(S, f) ? odemeKapatParca(S, f.bag.id, son.odemeTarih) : [];
  return { p: [...diger, ...onceki, ...degis(YOL, f, son)] };
}
