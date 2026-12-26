// 0.9.153 · "Telefondan gelenler" satır anlatımı: renderer/js/orv-tel-yaz.js TEL.anlat ile aynı metinler (yalnız gösterim, hesap yok).
import type { Parca } from '@/lib/olay';

const BOL: Record<string, string> = { 'S/finans': 'Bütçe kaydı', 'S/bordro': 'Bordro', 'S/orvA/ilac': 'İlaç', 'S/orvA/ilacAl': 'İlaç alındı', 'S/orvA/odeme': 'Beklenen gider', 'S/orvA/market': 'Market', 'S/orvA/menu': 'Menü', 'S/orvA/oneri': 'Satın alma', 'S/orvA/ev': 'Ev işi', 'S/orvA/altin': 'Altın', 'S/orvA/fuzulev': 'FuzulEv', 'S/orvA/birikim': 'Birikim', 'S/orvA/kilo': 'Kilo', 'S/orvA/bant': 'Bant', 'S/orvA/varlik': 'Araç ve ev', 'S/orvA/seker': 'Şeker', 'S/orvA/spor': 'Spor', 'S/orvA/takvim': 'Takvim', 'S/orvA/hareket': 'Hareket listesi', 'S/orvA/cep': 'Cep harçlığı', 'S/sigortalar': 'Sigorta', 'S/emeklilik': 'Emeklilik', 'S/tasarruf': 'Tasarruf', 'S/orvZ': 'Zamanlanmış iş', E: 'İş günü kaydı', D: 'Gün türü', OT: 'Fazla mesai', PR: 'Proje', PS: 'Proje durumu', PL: 'İzin planı' };
const ALAN: Record<string, string> = { tutar: 'tutar', tarih: 'tarih', kalem: 'kalem', not: 'not', tur: 'tür', ad: 'ad', saat: 'saat', miktar: 'miktar', odendi: 'ödendi', d: 'süre', i: 'iş', k: 'proje', hk: 'kasa', kisi: 'kişi', al: 'alındı', bitti: 'bitti', hedef: 'hedef' };
const KOMUT: Record<string, string> = { 'OA.bakBildir': 'Bakiye bildirimi', 'OC.bakiye': 'Cep bakiyesi düzeltme', 'BKK.cepFark': 'Cep harçlığı ekleme', 'OA.cepIste': 'Cep harçlığı', 'OA.transfer': 'Transfer', 'OC.aktar': 'Cep aktarımı', 'OC.aylikKaydet': 'Aylık cep harçlığı', 'BR.butceEkle': 'Maaşı Aile Bütçesine ekleme', 'TEL.coz': 'Çakışma kararı', 'TEL.silGeri': 'Silineni geri koyma' };
const tl = (n: number) => (+n || 0).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' ₺';

export function deger(v: any): string {
  if (v === undefined || v === null || v === '') return '(boş)';
  if (v === true) return 'evet';
  if (v === false) return 'hayır';
  if (typeof v === 'object') {
    if (Array.isArray(v)) return v.join(' · ').slice(0, 80);
    const a = [v.ad || v.kalem || v.i || v.ay || v.kod || v.no || '', v.tutar != null ? tl(v.tutar) : v.d != null ? v.d + ' dk' : '', v.tarih || v.vade || ''].filter(Boolean);
    return a.length ? a.join(' · ').slice(0, 80) : 'kayıt';
  }
  return typeof v === 'number' ? v.toLocaleString('tr-TR') : String(v).slice(0, 80);
}
const ob = (x: any) => !!x && typeof x === 'object' && !Array.isArray(x);
const kim = (x: any) => String(x && (x.id ?? x.ay ?? x.u ?? x.pid));
function bul(st: any, y: any[]): any {
  let o = st;
  for (const b of y) o = ob(b) ? (Array.isArray(o) ? o.find((x) => kim(x) === b.id) : undefined) : o?.[b];
  return o;
}

export type Anlatim = { ad: string; pc: string; tel: string };
/** st: bilgisayardan gelen (önizlenmemiş) veri */
export function anlat(st: any, p: Parca | undefined): Anlatim {
  if (!p) return { ad: 'Okunamayan işlem', pc: '', tel: '' };
  const k0 = (p as any).k;
  if (k0 && !p.y) return { ad: KOMUT[k0] || k0, pc: '', tel: (p.a || []).filter((x) => typeof x === 'number').map(deger).join(' · ') };
  const y = p.y as any[];
  if (y[1] === 'orvA' && y[2] === 'ilacAl' && y.length === 4) {
    const k = String(y[3]).split('|'), il = (st?.S?.orvA?.ilac || []).find((i: any) => i.id === k[1]);
    return { ad: 'İlaç işareti · ' + (il ? il.ad : 'silinmiş ilaç') + ' · ' + k[0], pc: st?.S?.orvA?.ilacAl?.[y[3]] ? 'alındı' : 'alınmadı', tel: p.yok ? 'alınmadı' : 'alındı' };
  }
  let a = '';
  for (let i = Math.min(3, y.length); i > 0 && !a; i--) a = BOL[y.slice(0, i).join('/')] || '';
  const c = bul(st, y), ad = a || 'Kayıt';
  if ('ekle' in p) return { ad: ad + ' ekleme', pc: p.k != null && Array.isArray(c) ? deger(c.find((x) => kim(x) === p.k)) : '', tel: deger(p.ekle) };
  if (p.yok) return { ad: ad + ' silme', pc: deger(c), tel: 'silinsin' };
  if (p.alan) {
    const K = Object.keys(p.alan);
    return { ad: ad + ' düzeltme · ' + deger(p.tam), pc: c ? K.map((k) => (ALAN[k] || k) + ' ' + deger(c[k])).join(', ') : 'silinmiş', tel: K.map((k) => (ALAN[k] || k) + ' ' + deger(p.alan![k][1])).join(', ') };
  }
  const son = y[y.length - 1];
  return { ad: ad + (p.tam ? ' · ' + deger(p.tam) : '') + (ob(son) ? '' : ' · ' + (ALAN[son] || son)), pc: c === undefined && p.tam ? 'silinmiş' : deger(c), tel: deger(p.n) };
}
/** Silinen kaydın gösterilen değeri (liste kırpıldıysa eksilenler) */
export function silinenDeger(p: any): string {
  if (p.yok) return deger(p.e);
  const kalan = (p.n || []).map((x: unknown) => JSON.stringify(x));
  return deger((p.e || []).filter((x: unknown) => { const i = kalan.indexOf(JSON.stringify(x)); if (i < 0) return true; kalan.splice(i, 1); return false; }));
}
