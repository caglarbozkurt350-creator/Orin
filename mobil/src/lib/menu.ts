// Masaüstü menüsünün telefondaki aynısı (0.9.49): ana sekmeler, sıra, simgeler ve gruplar renderer/js/orvane08-kabuk.js › ORV.KAT
// (+ orv-birikim.js Birikim) ile aynıdır. Her öğenin telefondaki karşılığı `hedef`te; karşılığı olmayan öğe (null) menüde kalır,
// "masaüstünde" notuyla soluk gösterilir. Telefonda olup masaüstünde olmayan sayfa (Bana Özel) silinmez: `tel: true` ile kendi grubunda durur.
// Masaüstündeki `ust` alt öğeler (İlaç Planı, Altın Hesabım, FuzulEv) masaüstünde olduğu gibi hapta görünmez; telefonda Ailem'den açılır.
import { router } from 'expo-router';
import { aileSec, gezinti, ogeSec, sekmeGit } from '@/lib/gezinti';

<<<<<<< HEAD
export type Hedef = { sekme: number; kat?: string; kayit?: 'gun' | 'izin' } | { yol: '/altin' | '/birikim' | '/fuzulev' | '/aylikbutce' | '/projeler' | '/yatirim' | '/zamanli' } | null;
=======
export type Hedef = { sekme: number; kat?: string; kayit?: 'gun' | 'izin' } | { yol: '/altin' | '/birikim' | '/fuzulev' | '/aylikbutce' | '/emeklilik' | '/sigorta' | '/belgeler' } | null;
>>>>>>> 2dac28b (0.9.84: telefonda Emeklilik, Sigortalar, Belgeler ve iki yönlü profil fotoğrafı)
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
    { id: 'banaozel', ad: 'Bana Özel', renk: '#ffb3d9', ikon: 'kisi', hedef: { sekme: 3 }, tel: true }] },
  { id: 'finans', ad: 'Finans', ikon: 'cuzdan', renk: ['#7cf096', '#16a34a'], alt: [
    { id: 'butce', ad: 'Aile Bütçesi', renk: '#ff9ad4', ikon: 'pasta', hedef: { sekme: 1, kat: 'butce' } },
    { id: 'aylikbutce', ad: 'Aylık Bütçe', renk: '#ffb35b', ikon: 'takvimA', hedef: { yol: '/aylikbutce' } },
    { id: 'bordro', ad: 'Bordro', renk: '#7cf096', ikon: 'bordroA', hedef: null },
    { id: 'birikim', ad: 'Birikim', renk: '#7ee2a0', ikon: 'kumbara', hedef: { yol: '/birikim' } },
<<<<<<< HEAD
    { id: 'yatirim', ad: 'Yatırım', renk: '#fde68a', ikon: 'trend', hedef: { yol: '/yatirim' } }] },
=======
    { id: 'yatirim', ad: 'Yatırım', renk: '#fde68a', ikon: 'trend', hedef: { yol: '/altin' } },
    { id: 'sigortalar', ad: 'Sigortalar', renk: '#a5f3fc', ikon: 'cuzdan', hedef: { yol: '/sigorta' } }] },
>>>>>>> 2dac28b (0.9.84: telefonda Emeklilik, Sigortalar, Belgeler ve iki yönlü profil fotoğrafı)
  { id: 'isgunu', ad: 'İş Günleri', tarih: true, giris: 'ozet', alt: [
    { id: 'ozet', ad: 'Özet', renk: '#7cf096', ikon: 'sutun', hedef: { sekme: 2, kayit: 'gun' } },
    { id: 'gunluk', ad: 'Günlük', renk: '#5fe0f5', ikon: 'kalemA', hedef: { sekme: 2, kayit: 'gun' } },
    { id: 'projeler', ad: 'Projeler', renk: '#ffc24a', ikon: 'klasorA', hedef: { yol: '/projeler' } },
    { id: 'gorseller', ad: 'Görseller', renk: '#8ff3cf', ikon: 'resimA', hedef: null },
    { id: 'izinler', ad: 'İzinler', renk: '#fde68a', ikon: 'semsiye', hedef: { sekme: 2, kayit: 'izin' } },
    { id: 'emeklilik', ad: 'Emeklilik', renk: '#c4b0ff', ikon: 'takvimA', hedef: { yol: '/emeklilik' } }] },
  { id: 'merkez', ad: 'Merkez', ikon: 'disliA', renk: ['#c4b0ff', '#7c3aed'], alt: [
    { id: 'bildirimler', ad: 'Bildirimler', renk: '#c4b0ff', ikon: 'zilA', hedef: { sekme: 4 } },
    { id: 'esitleme', ad: 'Eşitleme', renk: '#5fe0f5', ikon: 'esitleA', hedef: { sekme: 5 } },
    { id: 'guncellemeler', ad: 'Güncellemeler', renk: '#7cf096', ikon: 'yukleA', hedef: { sekme: 5 } },
    { id: 'ayarlar', ad: 'Ayarlar', renk: '#d4d4d8', ikon: 'surgu', hedef: { sekme: 5 } },
<<<<<<< HEAD
    { id: 'zamanlanmis', ad: 'Zamanlanmış işler', renk: '#9fdcff', ikon: 'kronoA', hedef: { yol: '/zamanli' } }] },
=======
    { id: 'belgeler', ad: 'Belgeler', renk: '#8ff3cf', ikon: 'klasorA', hedef: { yol: '/belgeler' } },
    { id: 'zamanlanmis', ad: 'Zamanlanmış işler', renk: '#9fdcff', ikon: 'kronoA', hedef: null }] },
>>>>>>> 2dac28b (0.9.84: telefonda Emeklilik, Sigortalar, Belgeler ve iki yönlü profil fotoğrafı)
];

/** Sekme → menü grubu (öğe eşleşmezse: ör. Ailem › Aile Takvimi) */
const SEKME_KAT = ['home', 'aile', 'isgunu', 'aile', 'merkez', 'merkez'];
const tumu = () => MENU.flatMap((k) => k.alt.map((a) => [k, a] as const));
type D = ReturnType<typeof gezinti>;
function eslesir(h: Hedef, d: D) {
  if (!h || !('sekme' in h) || h.sekme !== d.sekme) return false;
  if (h.kat && h.kat !== (d.aile.kat || 'butce')) return false; // Ailem'de seçim yoksa Bütçe paneli açıktır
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
/** Hapta görünen alt öğeler (masaüstü ORV.altGor ile aynı: `ust` öğeler zaten listede yok) */
export const altGor = (k: MenuKat | undefined) => (k ? k.alt : []);
export const katBul = (id: string) => MENU.find((k) => k.id === id);

/** Öğeye git. Karşılığı yoksa false döner (çağıran "masaüstünde" notunu gösterir). */
export function ogeGit(a: MenuOge): boolean {
  const h = a.hedef;
  if (!h) return false;
  if ('yol' in h) { router.push(h.yol as any); return true; }
  if (h.kat) aileSec(h.kat);
  ogeSec(a.id);
  sekmeGit(h.sekme, h.kayit ? { kayit: h.kayit } : undefined);
  return true;
}
/** Ana sekmeye dokununca: masaüstündeki gibi grubun giriş öğesi ya da telefonda karşılığı olan ilk alt öğe */
export function katGit(k: MenuKat) {
  const a = k.alt.find((x) => x.id === k.giris && x.hedef) || k.alt.find((x) => x.hedef && 'sekme' in x.hedef);
  if (a) ogeGit(a);
}
