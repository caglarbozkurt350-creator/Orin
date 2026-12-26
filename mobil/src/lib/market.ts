// Menü & Market kuralları (masaüstü renderer/js/orv-mm.js ve orv-tarif.js ile aynı; birini değiştirirken ötekini de güncelle).
// Miktar ve reyon yalnız gösterirken ayrıştırılır; eski kayda yazılmaz. Bağımlılığı yok (test: tools/telefon-151-test.js).
import type { MarketKat, MarketMadde, Tarif, TarifMalzeme } from '@/lib/depo';

export const REYON: [MarketKat, string, string][] = [['et', 'Et', '#e0522f'], ['sut', 'Süt', '#3b82f6'], ['sebze', 'Sebze', '#1f9d55'], ['temel', 'Temel', '#c98a12'], ['diger', 'Diğer', '#8a8a93']];
export const REYON_AD = Object.fromEntries(REYON.map(([k, a]) => [k, a])) as Record<MarketKat, string>;
export const OGUN_AD: [string, string][] = [['k', 'Kahvaltı'], ['o', 'Öğle'], ['s', 'Ara'], ['a', 'Akşam']];
export const BIRIM = 'kg|gr|g|lt|ml|l|adet|paket|kutu|şişe|demet|bağ|dilim|kavanoz';
const TARIF_BIRIM = BIRIM + '|yk|tk|su bardağı|çay bardağı|bardak|yemek kaşığı|tatlı kaşığı|çay kaşığı|kaşık|diş|tutam';
export const kucuk = (s: unknown) => String(s ?? '').toLocaleLowerCase('tr');

// ---------- Tarih (YYYY-AA-GG, telefonun yerel günü) ----------
const p2 = (n: number) => (n < 10 ? '0' : '') + n;
export const gunK = (d: Date) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
export const gunTarih = (k: string) => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
export const ekGun = (k: string, n: number) => { const d = gunTarih(k); d.setDate(d.getDate() + n); return gunK(d); };
/** 0 = Pazartesi */
export const haftaGunu = (k: string) => (gunTarih(k).getDay() + 6) % 7;

// ---------- Miktar ve reyon ----------
/** "Süt 2 lt" / "2 lt süt" → ad + miktar; belirsizse ayırmaz */
export function bol(girdi: string, birim = BIRIM): { ad: string; mk: string } {
  const ad = String(girdi || '').trim(), yok = { ad, mk: '' }, n = ad.match(/\d+(?:[.,]\d+)?/g);
  if (!n || n.length !== 1 || /[%()]/.test(ad) || /\d\s*[-–]\s*\d/.test(ad)) return yok;
  const k = kucuk(ad); if (k.length !== ad.length) return yok;
  const son = new RegExp('^(.*\\S)\\s+(\\d+(?:[.,]\\d+)?\\s?(?:' + birim + '))\\.?$').exec(k);
  if (son) { const kes = ad.slice(0, son[1].length).replace(/\s*[·:-]$/, '').trim(); return kes ? { ad: kes, mk: ad.substr(k.lastIndexOf(son[2]), son[2].length) } : yok; }
  const bas = new RegExp('^(\\d+(?:[.,]\\d+)?\\s?(?:' + birim + '))\\.?\\s+(\\S.*)$').exec(k);
  if (bas) return { ad: ad.slice(ad.length - bas[2].length), mk: ad.slice(0, bas[1].length) };
  return yok;
}
export const ayristir = (m: { ad: string; mk?: string }) => (m.mk ? { ad: m.ad, mk: m.mk } : bol(m.ad));
const SOZLUK: [MarketKat, string][] = [
  ['et', 'tavuk|kıyma|kuşbaşı|somon|levrek|ton balığı|bonfile|sucuk'],
  ['sut', 'yumurta|yoğurt|peynir|kaşar|süt|tereyağı|krema'],
  ['sebze', 'domates|biber|kabak|mantar|avokado|muz|patlıcan|patates|havuç|soğan|sarımsak|ıspanak|marul|roka|salatalık|limon|elma|mandalina|maydanoz|dereotu|taze fasulye'],
  ['temel', 'yulaf|bulgur|pirinç|makarna|şehriye|mercimek|nohut|kuru fasulye|kinoa|(^|[^a-zçğıöşü])un($|[^a-zçğıöşü])|ceviz|badem|mısır|ekmek|yağ|tuz|şeker|salça|sirke|baharat|çay|kahve'],
];
export function tahmin(ad: string): MarketKat {
  const k = kucuk(ad);
  return SOZLUK.find(([, re]) => new RegExp(re).test(k))?.[0] || 'diger';
}
export const reyon = (m: MarketMadde): MarketKat => (m.kat && REYON_AD[m.kat] ? m.kat : tahmin(ayristir(m).ad));

export type Grup = { anahtar: string; ad: string; al: boolean; r: MarketKat; L: MarketMadde[]; mk: string[]; gun: string[] };
/** Aynı ad (küçük harfle) tek satırda birleşir; işaret hepsine */
export function grupla(liste: MarketMadde[]): Grup[] {
  const G: Grup[] = [], M = new Map<string, Grup>();
  liste.forEach((m) => {
    const p = ayristir(m), k = kucuk(p.ad) + '|' + (m.al ? 1 : 0);
    let x = M.get(k); if (!x) { x = { anahtar: k, ad: p.ad, al: !!m.al, r: reyon(m), L: [], mk: [], gun: [] }; M.set(k, x); G.push(x); }
    x.L.push(m); if (p.mk) x.mk.push(p.mk); if (m.gun && !x.gun.includes(m.gun)) x.gun.push(m.gun);
  });
  return G.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}
/** Eklenecek market kaydı (yazılan addan miktar ayrılır; belirsizse ad aynen) */
export function yeniMadde(id: string, metin: string, mk = '', kat = '', gun = '') {
  const p = mk.trim() ? { ad: metin.trim(), mk: mk.trim() } : bol(metin), v: { id: string; ad: string; kat: MarketKat; gun?: string; mk?: string } = { id, ad: p.ad.slice(0, 60), kat: REYON_AD[kat as MarketKat] ? (kat as MarketKat) : tahmin(p.ad) };
  if (/^\d{4}-\d{2}-\d{2}$/.test(gun)) v.gun = gun; if (p.mk) v.mk = p.mk.slice(0, 20);
  return v;
}

// ---------- Toplu ekle ----------
export type TopluMarket = { ham: string; ad: string; mk: string; kat: MarketKat; tur: 'yeni' | 'var' | 'anlasilmadi' };
export function marketOku(metin: string, market: MarketMadde[]): TopluMarket[] {
  const var0 = new Set(market.filter((m) => !m.al).map((m) => kucuk(ayristir(m).ad))), L: TopluMarket[] = [];
  String(metin || '').split(/\r?\n/).forEach((sat) => sat.replace(/(\d),(\d)/g, '$1\u0001$2').split(',').forEach((h) => {
    const t = h.replace(/\u0001/g, ',').replace(/^\s*(?:[-•*]\s*|\d{1,3}[.)]\s+)/, '').trim(); if (!t) return;
    const p = bol(t), o: TopluMarket = { ham: t, ad: p.ad, mk: p.mk, kat: tahmin(p.ad), tur: 'yeni' };
    if (t.length > 60 || !/[a-zçğıöşü]/i.test(p.ad)) o.tur = 'anlasilmadi';
    else { const k = kucuk(p.ad); if (var0.has(k)) o.tur = 'var'; else var0.add(k); }
    L.push(o);
  }));
  return L.slice(0, 200);
}
export type TopluMenu = { ham: string; ad: string; k: string; tur: 'yeni' | 'dolu' | 'anlasilmadi'; ust: boolean };
/** "Pazartesi öğle: …", "25.12 akşam: …"; gün ve öğün yoksa sıradaki boş öğün (bugünden, öğle sonra akşam) */
export function menuOku(metin: string, menu: Record<string, string>, bugun: string): TopluMenu[] {
  const al = new Set<string>(), L: TopluMenu[] = [], GUNLER = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
  let sira = 0;
  const bos = () => { for (; sira < 120; sira++) { const k = ekGun(bugun, Math.floor(sira / 2)) + '-' + (sira % 2 ? 'aksam' : 'ogle'); if (!menu[k] && !al.has(k)) { sira++; return k; } } return ''; };
  String(metin || '').split(/\r?\n/).forEach((s) => {
    const t = s.replace(/^\s*(?:[-•*]\s*)/, '').trim(); if (!t) return;
    const m = /^(pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar|\d{1,2}\.\d{1,2}(?:\.\d{4})?)?\s*(öğle|akşam)?\s*:\s*/.exec(kucuk(t));
    let yemek = '', k = '';
    if (m && (m[1] || m[2])) {
      yemek = t.slice(m[0].length).trim();
      if (m[1] && m[2]) {
        let g = ''; const p = m[1].split('.');
        if (p.length > 1) {
          const y = +p[2] || +bugun.slice(0, 4), d = new Date(y, +p[1] - 1, +p[0]);
          if (d.getDate() === +p[0] && d.getMonth() === +p[1] - 1) { if (!p[2] && d.getTime() < gunTarih(bugun).getTime() - 60 * 864e5) d.setFullYear(y + 1); g = gunK(d); }
        } else { const gi = GUNLER.indexOf(m[1]); for (let i = 0; i < 7; i++) { const x = ekGun(bugun, i); if (haftaGunu(x) === gi) { g = x; break; } } }
        if (g) k = g + '-' + (m[2] === 'öğle' ? 'ogle' : 'aksam');
      }
    } else if (t.length <= 60 && /[a-zçğıöşü]/i.test(t) && !/:/.test(t)) { yemek = t; k = bos(); }
    if (k && yemek && yemek.length <= 60) { L.push({ ham: t, ad: yemek, k, tur: menu[k] || al.has(k) ? 'dolu' : 'yeni', ust: false }); al.add(k); }
    else L.push({ ham: t, ad: '', k: '', tur: 'anlasilmadi', ust: false });
  });
  return L.slice(0, 120);
}

// ---------- Tarifler ----------
export type TarifAlan = Omit<Tarif, 'id'>;
/** Alan denetimi: dosyadan ve formdan gelen aynı kuraldan geçer. Geçersizse null. */
export function tarifTemizle(o: any): TarifAlan | null {
  if (!o || typeof o !== 'object') return null;
  const s = (x: unknown, n: number) => String(x ?? '').trim().slice(0, n), sayi = (x: unknown, az: number, cok: number) => { const v = +String(x ?? '').replace(',', '.'); return v >= az && v <= cok ? v : 0; };
  const ad = s(o.ad, 60); if (!ad) return null;
  const mz: TarifMalzeme[] = (Array.isArray(o.mz) ? o.mz : []).slice(0, 40).map((z: any) => { const y: TarifMalzeme = { ad: s(z?.ad, 60) }, m = sayi(z?.m, 0.001, 100000), b = s(z?.b, 16); if (m) { y.m = m; if (b) y.b = b; } return y; }).filter((z: TarifMalzeme) => z.ad);
  const r: TarifAlan = { ad, mz, plan: o.plan !== false && o.plan !== 0 }, k = Math.round(sayi(o.kisi, 1, 50)), c = Math.round(sayi(o.kcal, 1, 5000)), og = OGUN_AD.map(([x]) => x).filter((x) => String(o.ogun || '').includes(x)).join(''), yap = s(o.yap, 1500);
  if (k) r.kisi = k; if (og) r.ogun = og; if (c) r.kcal = c; if (yap) r.yap = yap;
  return r;
}
export const sayiYaz = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');
export const miktar = (z: TarifMalzeme, kat: number) => (z.m ? (sayiYaz(z.m * kat) + ' ' + (z.b || '')).trim() : '');
export const satirYaz = (z: TarifMalzeme) => z.ad + (z.m ? ' ' + sayiYaz(z.m) + ' ' + (z.b || 'adet') : '');
export function malzemeOku(satir: string): TarifMalzeme | null {
  const t = String(satir || '').replace(/^\s*(?:[-•*]\s*|\d{1,3}[.)]\s+)/, '').trim(); if (!t) return null;
  const p = bol(t, TARIF_BIRIM), q = /^(\d+(?:[.,]\d+)?)\s?(.*)$/.exec(p.mk);
  return q ? { ad: p.ad, m: +q[1].replace(',', '.'), b: kucuk(q[2]) } : { ad: t };
}
/** Değişmeyen malzeme satırı yeniden ayrıştırılmaz: m, b ve ad aynen kalır */
export function malzemeler(metin: string, eski: TarifMalzeme[] = []): TarifMalzeme[] {
  const E = eski.slice();
  return metin.split('\n').map((s) => { const i = E.findIndex((z) => satirYaz(z).trim() === s.trim()); return i < 0 ? malzemeOku(s) : E.splice(i, 1)[0]; }).filter(Boolean) as TarifMalzeme[];
}
export const ogunOku = (s: string) => { const k = kucuk(s); return (/kahvaltı/.test(k) ? 'k' : '') + (/öğle/.test(k) ? 'o' : '') + (/(^|\s|,)ara/.test(k) ? 's' : '') + (/akşam/.test(k) ? 'a' : ''); };
function csvSatir(s: string, ay: string) {
  const L: string[] = []; let c = '', q = false;
  for (let i = 0; i < s.length; i++) { const h = s[i]; if (q) { if (h === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += h; } else if (h === '"') q = true; else if (h === ay) { L.push(c); c = ''; } else c += h; }
  L.push(c); return L.map((x) => x.trim());
}
/** var: aynı adlı mevcut tarifin kimliği · ikinci: metinde aynı ad ikinci kez */
export type TarifSatir = { ham: string; r: TarifAlan | null; var: string; ikinci: boolean; guncelle: boolean };
export function tarifOku(girdi: string, mevcut: Tarif[]): TarifSatir[] {
  const metin = String(girdi || '').replace(/^\uFEFF/, '').replace(/\r/g, '').slice(0, 200000), ilk = kucuk(metin.split('\n')[0] || ''), L: { ham: string; r: TarifAlan | null }[] = [];
  if (/^"?tarif"?\s*[;,]\s*"?malzeme/.test(ilk)) {
    const ay = ilk.includes(';') ? ';' : ',', B = csvSatir(ilk, ay), M = new Map<string, any>();
    const al = (c: string[], ad: string) => { const i = B.indexOf(ad); return i >= 0 ? c[i] || '' : ''; };
    metin.split('\n').slice(1).forEach((s) => {
      if (!s.trim()) return; const c = csvSatir(s, ay), ad = al(c, 'tarif'); if (!ad) { L.push({ ham: s, r: null }); return; }
      let o = M.get(kucuk(ad)); if (!o) { o = { ad, mz: [] }; M.set(kucuk(ad), o); }
      const mz = al(c, 'malzeme'); if (mz) { const m = al(c, 'miktar'); o.mz.push(m ? { ad: mz, m, b: al(c, 'birim') } : { ad: mz }); }
      if (al(c, 'kişi')) o.kisi = al(c, 'kişi'); if (al(c, 'öğün')) o.ogun = ogunOku(al(c, 'öğün')); if (al(c, 'yapılış')) o.yap = al(c, 'yapılış');
    });
    M.forEach((o) => { const r = tarifTemizle(o); L.push({ ham: o.ad, r: r && r.mz.length && o.ad.length <= 60 ? r : null }); });
  } else metin.split(/\n[ \t]*\n/).forEach((blok) => {
    const S = blok.split('\n').map((x) => x.trim()).filter(Boolean); if (!S.length) return;
    const o: any = { ad: S[0], mz: [] };
    for (let i = 1; i < S.length; i++) {
      const s = S[i], q = /^(kaç kişilik|öğün|kalori|yapılışı)\s*:\s*/i.exec(kucuk(s));
      if (!q) { const z = malzemeOku(s); if (z) o.mz.push(z); continue; }
      const v = s.slice(q[0].length);
      if (q[1] === 'kaç kişilik') o.kisi = parseInt(v, 10); else if (q[1] === 'öğün') o.ogun = ogunOku(v); else if (q[1] === 'kalori') o.kcal = parseInt(v, 10); else { o.yap = [v, ...S.slice(i + 1)].filter(Boolean).join('\n'); break; }
    }
    const r = tarifTemizle(o); L.push({ ham: o.ad, r: r && r.mz.length && o.ad.length <= 60 && !o.ad.includes(':') ? r : null });
  });
  const gor = new Set<string>();
  return L.slice(0, 100).map((x) => {
    const k = x.r ? kucuk(x.r.ad) : '', y: TarifSatir = { ...x, var: (x.r && mevcut.find((t) => kucuk(t.ad) === k)?.id) || '', ikinci: !!x.r && gor.has(k), guncelle: false };
    if (x.r) gor.add(k); return y;
  });
}
/** Menüdeki ad bir tarifle eşleşirse */
export const tarifAdla = (L: Tarif[] | undefined, ad: string) => (ad.trim() ? L?.find((t) => kucuk(t.ad) === kucuk(ad).trim()) : undefined);
