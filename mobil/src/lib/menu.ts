// Masaüstü menüsünün telefondaki aynısı (0.9.49): ana sekmeler, sıra, simgeler ve gruplar renderer/js/orvane08-kabuk.js › ORV.KAT
// (+ orv-birikim.js Birikim) ile aynıdır. Her öğenin telefondaki karşılığı `hedef`te; karşılığı olmayan öğe (null) menüde kalır,
// "masaüstünde" notuyla soluk gösterilir. Telefonda olup masaüstünde olmayan sayfa (Bana Özel) silinmez: `tel: true` ile kendi grubunda durur.
// 0.9.146: Altın Hesabım ve FuzulEv de hapta (telefonda başka yol yok); Araçlarım, Evim, Tasarruf "Masaüstü" ekranında ilgili sayfayı açar.
// Eşin telefonunda onun kullanamadığı sayfalar menüde görünmez (`ESE_KAPALI`).
import { router } from 'expo-router';
import { aileSec, gezinti, ogeSec, sekmeGit } from '@/lib/gezinti';

export type Hedef = { sekme: number; kat?: string; kayit?: 'ozet' | 'gun' | 'izin'; ayar?: 'ayar' | 'esit' | 'guncel' } | { yol: '/altin' | '/birikim' | '/fuzulev' | '/aylikbutce' | '/projeler' | '/yatirim' | '/zamanli' | '/emeklilik' | '/sigorta' | '/belgeler' | '/kasa' | `/masaustu?sayfa=${'bordro' | 'gorseller' | 'arac' | 'ev' | 'tasarruf'}` } | null;
export type MenuOge = { id: string; ad: string; renk: string; ikon: string; hedef: Hedef; tel?: boolean };
export type MenuKat = { id: string; ad: string; ikon?: string; renk?: [string, string]; tarih?: boolean; giris?: string; alt: MenuOge[] };

export const MENU: MenuKat[] = [
  { id: 'home', ad: 'Anasayfa', ikon: 'evA', renk: ['#ffc24a', '#ff7a2f'], alt: [
    { id: 'anasayfa', ad: 'Anasayfa', renk: '#ffb020', ikon: 'evA', hedef: { sekme: 0 } }] },
  { id: 'aile', ad: 'Ailem', ikon: 'kalpA', renk: ['#ff9ad4', '#e14fa0'], alt: [
    { id: 'saglik', ad: 'Sağlık', renk: '#c4b5fd', ikon: 'nabizA', hedef: { sekme: 1, kat: 'saglik' } },
    { id: 'market', ad: 'Menü & Market', renk: '#fda4af', ikon: 'sepetA', hedef: { sekme: 1, kat: 'market' } },
    { id: 'satinalma', ad: 'Satın Alma', renk: '#f9a8d4', ikon: 'cantaA', hedef: { sekme: 1, kat: 'satinalma' } },
    { id: 'evisleri', ad: 'Ev İşleri', renk: '#e9d5ff', ikon: 'supurge', hedef: { sekme: 1, kat: 'evisleri' } },
    { id: 'takvim', ad: 'Aile Takvimi', renk: '#93c5fd', ikon: 'takvimA', hedef: { sekme: 1, kat: 'takvim' }, tel: true },
    { id: 'ozelgun', ad: 'Özel Günler', renk: '#fcd34d', ikon: 'kalpA', hedef: { sekme: 1, kat: 'ozelgun' }, tel: true },
    { id: 'banaozel', ad: 'Bana Özel', renk: '#ffb3d9', ikon: 'kisi', hedef: { sekme: 3 }, tel: true }] },
  { id: 'finans', ad: 'Finans', ikon: 'cuzdan', renk: ['#7cf096', '#16a34a'], alt: [
    { id: 'butce', ad: 'Bütçe', renk: '#ff9ad4', ikon: 'pasta', hedef: { sekme: 1, kat: 'butce' } },
    { id: 'aylikbutce', ad: 'Aylık Bütçe', renk: '#ffb35b', ikon: 'takvimA', hedef: { yol: '/aylikbutce' } },
    { id: 'bordro', ad: 'Bordro', renk: '#7cf096', ikon: 'bordroA', hedef: { yol: '/masaustu?sayfa=bordro' } },
    { id: 'birikim', ad: 'Birikim', renk: '#7ee2a0', ikon: 'kumbara', hedef: { yol: '/birikim' } },
    { id: 'yatirim', ad: 'Yatırım', renk: '#fde68a', ikon: 'trend', hedef: { yol: '/yatirim' } },
    { id: 'altin', ad: 'Altın Hesabım', renk: '#fde68a', ikon: 'trend', hedef: { yol: '/altin' } },
    { id: 'fuzulev', ad: 'FuzulEv', renk: '#5fe0f5', ikon: 'evA', hedef: { yol: '/fuzulev' } },
    { id: 'sigortalar', ad: 'Sigortalar', renk: '#a5f3fc', ikon: 'cuzdan', hedef: { yol: '/sigorta' } },
    { id: 'arac', ad: 'Araçlarım', renk: '#a5f3fc', ikon: 'cantaA', hedef: { yol: '/masaustu?sayfa=arac' } },
    { id: 'ev', ad: 'Evim', renk: '#c4b0ff', ikon: 'evA', hedef: { yol: '/masaustu?sayfa=ev' } },
    { id: 'tasarruf', ad: 'Tasarruf', renk: '#a7f3d0', ikon: 'kumbara', hedef: { yol: '/masaustu?sayfa=tasarruf' } }] },
  { id: 'isgunu', ad: 'İş Günleri', tarih: true, giris: 'ozet', alt: [
    { id: 'ozet', ad: 'Özet', renk: '#7cf096', ikon: 'sutun', hedef: { sekme: 2, kayit: 'ozet' } },
    { id: 'gunluk', ad: 'Günlük', renk: '#5fe0f5', ikon: 'kalemA', hedef: { sekme: 2, kayit: 'gun' } },
    { id: 'projeler', ad: 'Projeler', renk: '#ffc24a', ikon: 'klasorA', hedef: { yol: '/projeler' } },
    { id: 'gorseller', ad: 'Görseller', renk: '#8ff3cf', ikon: 'resimA', hedef: { yol: '/masaustu?sayfa=gorseller' } },
    { id: 'izinler', ad: 'İzinler', renk: '#fde68a', ikon: 'semsiye', hedef: { sekme: 2, kayit: 'izin' } },
    { id: 'emeklilik', ad: 'Emeklilik', renk: '#c4b0ff', ikon: 'takvimA', hedef: { yol: '/emeklilik' } }] },
  { id: 'merkez', ad: 'Merkez', ikon: 'disliA', renk: ['#c4b0ff', '#7c3aed'], alt: [
    { id: 'bildirimler', ad: 'Bildirimler', renk: '#c4b0ff', ikon: 'zilA', hedef: { sekme: 4 } },
    { id: 'esitleme', ad: 'Eşitleme', renk: '#5fe0f5', ikon: 'esitleA', hedef: { sekme: 5, ayar: 'esit' } },
    { id: 'guncellemeler', ad: 'Güncellemeler', renk: '#7cf096', ikon: 'yukleA', hedef: { sekme: 5, ayar: 'guncel' } },
    { id: 'ayarlar', ad: 'Ayarlar', renk: '#d4d4d8', ikon: 'surgu', hedef: { sekme: 5, ayar: 'ayar' } },
    { id: 'kasa', ad: 'Şifre Kasası', renk: '#ffb35b', ikon: 'kilitA', hedef: { yol: '/kasa' } },
    { id: 'belgeler', ad: 'Belgeler', renk: '#8ff3cf', ikon: 'klasorA', hedef: { yol: '/belgeler' } },
    { id: 'zamanlanmis', ad: 'Zamanlanmış işler', renk: '#9fdcff', ikon: 'kronoA', hedef: { yol: '/zamanli' } }] },
];

/** Sekme → menü grubu (öğe eşleşmezse) */
const SEKME_KAT = ['home', 'aile', 'isgunu', 'aile', 'merkez', 'merkez'];
const tumu = () => MENU.flatMap((k) => k.alt.map((a) => [k, a] as const));
type D = ReturnType<typeof gezinti>;
function eslesir(h: Hedef, d: D) {
  if (!h || !('sekme' in h) || h.sekme !== d.sekme) return false;
  if (h.kat && h.kat !== (d.aile.kat || 'saglik')) return false; // Ailem'de seçim yoksa Sağlık açıktır
  if (h.ayar) return h.ayar === d.ayarBolum;
  return !h.kayit || h.kayit === d.kayitBolum;
}
/** Şu an seçili menü öğesi: son dokunulan öğe hâlâ ekrandaysa o, değilse ekrana uyan ilk öğe */
export function aktifOge(d: D): { kat: string; oge: string | null } {
  const L = tumu();
  const son = d.oge ? L.find(([, a]) => a.id === d.oge) : undefined;
  if (son && eslesir(son[1].hedef, d)) return { kat: son[0].id, oge: son[1].id };
  const ilk = L.find(([, a]) => eslesir(a.hedef, d));
  return ilk ? { kat: ilk[0].id, oge: ilk[1].id } : { kat: SEKME_KAT[d.sekme] || 'home', oge: null };
}
/** Eşin telefonunda gizli sayfalar: ya yalnız Çağlar'ındır ya da eşin eklediğini masaüstü kabul etmez */
export const ESE_KAPALI = ['aylikbutce', 'bordro', 'yatirim', 'sigortalar', 'arac', 'ev', 'tasarruf', 'projeler', 'gorseller', 'emeklilik', 'kasa', 'belgeler', 'zamanlanmis'];
/** Hapta görünen alt öğeler (masaüstü ORV.altGor ile aynı), profile göre */
export const altGor = (k: MenuKat | undefined, es = false) => (k ? k.alt.filter((a) => !es || !ESE_KAPALI.includes(a.id)) : []);
export const katBul = (id: string) => MENU.find((k) => k.id === id);

/** Öğeye git. Karşılığı yoksa false döner (çağıran "masaüstünde" notunu gösterir). */
export function ogeGit(a: MenuOge): boolean {
  const h = a.hedef;
  if (!h) return false;
  if ('yol' in h) { router.push(h.yol as any); return true; }
  if (h.kat) aileSec(h.kat);
  ogeSec(a.id);
  sekmeGit(h.sekme, h.kayit ? { kayit: h.kayit } : h.ayar ? { ayar: h.ayar } : undefined);
  return true;
}
/** Ana sekmeye dokununca: masaüstündeki gibi grubun giriş öğesi ya da telefonda karşılığı olan ilk alt öğe */
export function katGit(k: MenuKat) {
  const a = k.alt.find((x) => x.id === k.giris && x.hedef) || k.alt.find((x) => x.hedef && 'sekme' in x.hedef);
  if (a) ogeGit(a);
}
