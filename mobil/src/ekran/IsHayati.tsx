// İş Hayatı (0.9.0 · alt menü ortadaki +): 4 haftaya kadar geriye kayıtlar, kalemle düzelt/sil, durum etiketi
// (Başlanacak · Devam · Bitti · Beklemede), Günü doldur, Dünü tekrarla, ay takvimi, proje koduna göre arama, aylık PDF,
// İzin girişi ve kayıtlı izinleri düzeltme/kaldırma. Olaylar: kayit, kayit_duzelt, kayit_sil, izin, izin_sil (masaüstü bulut.js + orv-telefon.js).
import { kayitDk } from '../lib/sure';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Dugme, Ikon, KartK, SayfaBasligi, s } from '@/bilesen/ortak';
import { PdfDugme } from '@/bilesen/Pdf';
import { EskiGunKaydi, MesaiKarti, Sablonlar } from '@/bilesen/Duzeltme';
import { IZIN_AD, IzinAraligi, IzinGirisi } from '@/ekran/IzinGirisi';
import { Kalem, olayEkle, useDurum } from '@/lib/depo';
import { gunAnahtari, useGorunum } from '@/lib/ozet';
import { RESMI_TATIL, tatilDegeri } from '@/lib/izinCumartesi';
import { birak } from '@/lib/birak';
import { AD, useRol } from '@/lib/rol';
import { kayitBolumu, useGezinti } from '@/lib/gezinti';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';
import { AY, GK, gunEkle, haftaBasi, kisaTarih, tarihOf, uzunTarih } from '@/lib/zaman';

export const DURUM: [string, string][] = [['baslanacak', 'Başlanacak'], ['devam', 'Devam'], ['bitti', 'Bitti'], ['beklemede', 'Beklemede']];
/** [zemin, yazı]: çizim anında okunur, tema değişince güncel renk */
const durumRenk = (k: string): [string, string] => (k === 'bitti' ? [R.iyiZ, R.iyi] : k === 'devam' ? [R.uyariZ, R.uyari] : [R.ic, k === 'beklemede' ? R.k3 : R.yazi2]);
const durumOf = (k?: string) => DURUM.find((d) => d[0] === k);
const IZIN_RENK = rk('#5fe0f5');

function Etiket({ du }: { du?: string }) {
  const d = durumOf(du); if (!d) return null;
  return <View style={{ height: 22, paddingHorizontal: 8, borderRadius: 11, backgroundColor: durumRenk(d[0])[0], justifyContent: 'center' }}><Text style={{ color: durumRenk(d[0])[1], fontSize: 12, fontWeight: '600' }}>{d[1]}</Text></View>;
}
const Yuvarlak = ({ ikon, ad, onPress, kapali }: { ikon: string; ad: string; onPress: () => void; kapali?: boolean }) => (
  <Pressable onPress={onPress} disabled={kapali} accessibilityRole="button" accessibilityLabel={ad} hitSlop={4}
    style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic, opacity: kapali ? 0.35 : 1, transform: [{ scale: pressed ? 0.92 : 1 }] })}>
    <Ikon ad={ikon} boy={18} renk={R.yazi} kalin={2.2} />
  </Pressable>
);

/** Ardışık aynı türdeki izin günlerini aralığa toplar (hafta sonları aradaki boşluğu bozmaz) */
function izinAraliklari(gun: Record<string, { D?: string }>): IzinAraligi[] {
  const g = Object.keys(gun).filter((k) => gun[k].D).sort((a, b) => tarihOf(a).getTime() - tarihOf(b).getTime()), r: IzinAraligi[] = [];
  g.forEach((k) => {
    const t = gun[k].D as string, son = r[r.length - 1], ayni = son && (son.t === t || (son.t.startsWith('rapor') && t.startsWith('rapor')));
    if (ayni && (tarihOf(k).getTime() - tarihOf(son.s).getTime()) / 86400000 <= 3) son.s = k; else r.push({ t, b: k, s: k });
  });
  return r;
}

/** Profil seçimi: eşte salt okunur izin görünümü, Çağlar’da kayıt ekranı */
export function IsHayati() { return useRol() === 'es' ? <IsHayatiEs /> : <IsHayatiBen />; }

/** Eş profili (0.9.90): Özet · Günlük · İzinler ayrı, salt okunur ekranlar. Veri yalnız eşe zaten gelen aile.ortak.izin
 *  (gün → izin türü) ve resmî tatil takvimidir; iş kaydı, süre ve proje eşe gitmez. Giriş, düzeltme, silme yok (yalnız Çağlar yapar). */
const HAFTA_AD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
function esAyi(ay: number) {
  const b0 = new Date(), bas = new Date(b0.getFullYear(), b0.getMonth() + ay, 1), son = new Date(bas.getFullYear(), bas.getMonth() + 1, 0);
  const hucre: (Date | null)[] = []; for (let i = 0; i < (bas.getDay() + 6) % 7; i++) hucre.push(null); for (let d = 1; d <= son.getDate(); d++) hucre.push(new Date(bas.getFullYear(), bas.getMonth(), d));
  return { bas, hucre };
}
function useEsVeri() {
  const o = useGorunum(), iz = o.aile?.ortak?.izin, izin = useMemo(() => iz || {}, [iz]);
  const aralik = useMemo(() => izinAraliklari(Object.fromEntries(Object.entries(izin).map(([k, t]) => [k, { D: t }]))), [izin]);
  return { ts: o.ts, izin, aralik };
}
/** Günün durumu: izin > resmî tatil/arife > hafta sonu > iş günü */
function esGunDurum(k: string, izin: Record<string, string>, aralik: IzinAraligi[]) {
  const t = izin[k], w = tarihOf(k).getDay(), tv = tatilDegeri(k);
  if (t) { const ar = aralik.find((z) => tarihOf(z.b) <= tarihOf(k) && tarihOf(k) <= tarihOf(z.s));
    return { tur: 'izin' as const, baslik: (IZIN_AD[t] || 'İzin') + ' · tam gün', not: ar ? kisaTarih(ar.b) + (ar.s !== ar.b ? ' – ' + kisaTarih(ar.s) : '') + ' arası izin.' : 'İzin günü.' }; }
  if (tv === 1) return { tur: 'tatil' as const, baslik: 'Resmî tatil', not: 'Resmî tatil; iş günü sayılmaz.' };
  if (tv === 0.5) return { tur: 'is' as const, baslik: 'Arife · yarım iş günü', not: 'Arife günü yarım iş günüdür.' };
  if (w === 0 || w === 6) return { tur: 'hs' as const, baslik: 'Hafta sonu', not: 'Hafta sonu; iş günü sayılmaz.' };
  return { tur: 'is' as const, baslik: 'İş günü', not: 'İzin ya da tatil yok.' };
}
function AyBasi({ ay, setAy, bas, alt }: { ay: number; setAy: (f: (x: number) => number) => void; bas: Date; alt: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Yuvarlak ikon="sol" ad="Önceki ay" onPress={() => setAy((x) => x - 1)} kapali={ay <= -1} />
      <View style={{ flex: 1, alignItems: 'center' }}><Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{AY[bas.getMonth()]} {bas.getFullYear()}</Text><Text style={s.sub}>{alt}</Text></View>
      <Yuvarlak ikon="sag" ad="Sonraki ay" onPress={() => setAy((x) => x + 1)} kapali={ay >= 3} />
    </View>
  );
}
function EsTakvim({ hucre, izin, bugunK, sec, onSec }: { hucre: (Date | null)[]; izin: Record<string, string>; bugunK: string; sec?: string; onSec?: (k: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {HAFTA_AD.map((x) => <Text key={x} style={[s.sub, { width: '14.28%', textAlign: 'center', fontSize: 12 }]}>{x}</Text>)}
      {hucre.map((d, i) => { if (!d) return <View key={'b' + i} style={{ width: '14.28%', height: 46 }} />; const k = gunAnahtari(d), iz = izin[k], tt = !iz && tatilDegeri(k) === 1, on = k === sec;
        const kutu = (
          <View style={{ height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: on ? saydam(R.ana, 0.2) : iz ? saydam(IZIN_RENK, 0.18) : R.ic, borderWidth: 1, borderColor: on || k === bugunK ? R.ana : 'transparent' }}>
            <Text style={{ color: d.getDay() % 6 === 0 ? R.yazi2 : R.yazi, fontSize: 13, fontWeight: '600' }}>{d.getDate()}</Text>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: iz ? IZIN_RENK : tt ? R.turuncu : 'transparent' }} />
          </View>);
        return <View key={k} style={{ width: '14.28%', padding: 2 }}>{onSec
          ? <Pressable onPress={() => onSec(k)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={uzunTarih(k) + (iz ? ', ' + (IZIN_AD[iz] || 'izin') : tt ? ', resmî tatil' : '')}>{kutu}</Pressable>
          : <View accessible accessibilityLabel={uzunTarih(k) + (iz ? ', ' + (IZIN_AD[iz] || 'izin') : tt ? ', resmî tatil' : '')}>{kutu}</View>}</View>; })}
    </View>
  );
}
const EsBilgi = () => <Text style={[s.sub, { fontSize: 12 }]}>İzinleri yalnız {AD.cagla} girer ve düzeltir; burada görüntülenir. Randevu ve etkinlikleri Ailem › Aile takvimi’ne ekleyebilirsin.</Text>;

function IsHayatiEs() {
  const bolum = useGezinti((d) => d.kayitBolum);
  return bolum === 'izin' ? <EsIzinler /> : bolum === 'ozet' ? <EsOzet /> : <EsGunluk />;
}

/** Özet: seçili ay için iş günü, izin ve resmî tatil sayıları */
function EsOzet() {
  const { ts, izin } = useEsVeri(), [ay, setAy] = useState(0), { bas, hucre } = esAyi(ay);
  let isG = 0, izG = 0, tatG = 0, hs = 0;
  hucre.forEach((d) => { if (!d) return; const k = gunAnahtari(d), w = d.getDay(), tv = tatilDegeri(k);
    if (izin[k]) izG++; else if (w % 6 === 0) hs++; else if (tv === 1) tatG++; else isG++; });
  const Kutu = ({ ad, n, renk }: { ad: string; n: number; renk: string }) => (
    <View style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 12, borderRadius: 14, backgroundColor: R.ic }}>
      <Text style={{ color: renk, fontSize: 24, fontWeight: '700' }}>{n}</Text><Text style={s.sub}>{ad}</Text>
    </View>);
  return (
    <View style={{ gap: 12 }}>
      <SayfaBasligi ust={AD.cagla + '’ın izin ve tatil günleri'} baslik="Özet" />
      <View style={[s.cam, { gap: 12 }]}>
        <AyBasi ay={ay} setAy={setAy} bas={bas} alt={hs + ' hafta sonu günü'} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Kutu ad="İş günü" n={isG} renk={R.yazi} /><Kutu ad="İzin" n={izG} renk={IZIN_RENK} /><Kutu ad="Resmî tatil" n={tatG} renk={R.turuncu} />
        </View>
        {!ts ? <Bos yazi="Eşitlenince izin günleri burada görünür." ikon="izin" /> : !izG && <Text style={s.soluk}>Bu ay izin günü yok.</Text>}
        <Text style={[s.sub, { fontSize: 12 }]}>İş günü: hafta içi, izin ya da resmî tatil olmayan günler. Arife yarım gün olsa da iş günü sayılır.</Text>
        <EsBilgi />
      </View>
    </View>
  );
}

/** Günlük: takvimden seçilen günün durumu ve notu */
function EsGunluk() {
  const { ts, izin, aralik } = useEsVeri(), bugunK = gunAnahtari(new Date()), [ay, setAy] = useState(0), [sec, setSec] = useState(bugunK), { bas, hucre } = esAyi(ay);
  const dr = esGunDurum(sec, izin, aralik), renk = dr.tur === 'izin' ? IZIN_RENK : dr.tur === 'tatil' ? R.turuncu : R.soluk;
  return (
    <View style={{ gap: 12 }}>
      <SayfaBasligi ust={AD.cagla + '’ın izin ve tatil günleri'} baslik="Günlük" />
      <View style={[s.cam, { gap: 10 }]}>
        <AyBasi ay={ay} setAy={setAy} bas={bas} alt="Bir güne dokun" />
        <EsTakvim hucre={hucre} izin={izin} bugunK={bugunK} sec={sec} onSec={setSec} />
        {!ts && <Bos yazi="Eşitlenince izin günleri burada görünür." ikon="izin" />}
      </View>
      <View style={[s.cam, { gap: 8 }]}>
        <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{uzunTarih(sec)}{sec === bugunK ? ' · bugün' : ''}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} /><Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '600' }}>{dr.baslik}</Text></View>
        <Text style={s.soluk}>{dr.not}</Text>
        <EsBilgi />
      </View>
    </View>
  );
}

/** İzinler: izin ve tatil aralıklarının listesi */
function EsIzinler() {
  const { ts, aralik } = useEsVeri(), bugun = new Date(new Date().setHours(0, 0, 0, 0));
  const yak = aralik.filter((z) => tarihOf(z.s) >= bugun), gec = aralik.filter((z) => tarihOf(z.s) < bugun).reverse().slice(0, 4);
  const tatil = Array.from(RESMI_TATIL).filter((k) => tarihOf(k) >= bugun && tarihOf(k).getTime() - bugun.getTime() <= 120 * 86400000 && tarihOf(k).getDay() % 6 !== 0 && tatilDegeri(k) === 1).sort((a, b) => tarihOf(a).getTime() - tarihOf(b).getTime());
  const Satir = ({ ad, b, s: so, renk, soluk }: { ad: string; b: string; s: string; renk: string; soluk?: boolean }) => { const n = Math.round((tarihOf(so).getTime() - tarihOf(b).getTime()) / 86400000) + 1; return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 12, borderRadius: 14, backgroundColor: R.ic, opacity: soluk ? 0.6 : 1 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk }} />
      <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5 }}>{ad} · {kisaTarih(b)}{so !== b ? ' – ' + kisaTarih(so) : ''}</Text>
      <Text style={s.sub}>{n > 1 ? n + ' gün' : '1 gün'}</Text>
    </View>); };
  return (
    <View style={{ gap: 12 }}>
      <SayfaBasligi ust={yak.length ? yak.length + ' yaklaşan izin' : 'yaklaşan izin yok'} baslik="İzinler" />
      {!ts && <View style={s.cam}><Bos yazi="Eşitlenince izin günleri burada görünür." ikon="izin" /></View>}
      <KartK ad="izinEs" baslik="İzinler" ozet={yak.length ? yak.length + ' yaklaşan' : 'yaklaşan yok'}>
        {yak.length ? yak.map((z) => <Satir key={z.b + z.t} ad={IZIN_AD[z.t] || 'İzin'} b={z.b} s={z.s} renk={IZIN_RENK} />) : <Text style={s.soluk}>Yaklaşan izin günü yok.</Text>}
        {gec.length > 0 && <><Text style={s.sub}>Geçen 30 gün</Text>{gec.map((z) => <Satir key={z.b + z.t} ad={IZIN_AD[z.t] || 'İzin'} b={z.b} s={z.s} renk={IZIN_RENK} soluk />)}</>}
      </KartK>
      <KartK ad="tatilEs" baslik="Resmî tatiller" ozet={tatil.length ? tatil.length + ' gün' : 'yok'}>
        {tatil.length ? tatil.map((k) => <Satir key={k} ad="Resmî tatil" b={k} s={k} renk={R.turuncu} />) : <Text style={s.soluk}>Önümüzdeki 120 günde resmî tatil yok.</Text>}
        <EsBilgi />
      </KartK>
    </View>
  );
}

/** Günlük sayfasındaki "Düzelt" bağlantısı İzinler sayfasına geçerken düzeltilecek izni taşır */
let BEKLEYEN_IZIN: IzinAraligi | null = null;
function IsHayatiBen() {
  const bolum = useGezinti((d) => d.kayitBolum), o = useGorunum(), olaylar = useDurum((d) => d.olaylar), bugunK = gunAnahtari(new Date());
  const [hof, setHof] = useState(0), [sec, setSec] = useState(bugunK);
  const [kod, setKod] = useState(''), [is, setIs] = useState(''), [dk, setDk] = useState(''), [du, setDu] = useState('devam');
  const [duz, setDuz] = useState<{ n: number; eski: Kalem } | null>(null);
  const [hata, setHata] = useState(''), [ok, setOk] = useState(''), [pen, setPen] = useState<'' | 'ay' | 'ara'>(''), [ara, setAra] = useState('');
  const [izinDuz, setIzinDuz] = useState<IzinAraligi | null>(() => { const b = BEKLEYEN_IZIN; BEKLEYEN_IZIN = null; return b; }), [izinKey, setIzinKey] = useState(0);
  /** 0.9.73 uzun bas → taşı: kaydı tutup bir güne bırak (mevcut kayit_sil + kayit olayları; veri biçimi aynı) */
  const [tasi, setTasi] = useState<{ k: string; n: number; x: Kalem } | null>(null);
  const hafta = useMemo(() => { const b = gunEkle(haftaBasi(), hof * 7); return [0, 1, 2, 3, 4].map((i) => gunEkle(b, i)); }, [hof]);
  const g = o.gun[sec], L = g?.L ?? null, H = (L || 0) + (g?.OT || 0), T = g?.T || 0;
  const bekleyen = new Set(olaylar.filter((e) => e.tur === 'kayit' && !e.gitti && e.veri.k === sec).map((e) => e.veri.kod + '|' + e.veri.is + '|' + e.veri.dk));
  const renk = (k: string) => { const x = o.gun[k]; if (!x) return R.cizgi2; if (x.D) return IZIN_RENK; if (!x.L) return x.T ? R.ana : R.cizgi2; return x.T >= x.L + (x.OT || 0) ? R.yesil : x.T ? R.turuncu : tarihOf(k) < tarihOf(bugunK) ? R.kirmizi : R.cizgi2; };
  const temizle = () => { setDuz(null); setDk(''); setIs(''); setHata(''); };
  const gunSec = (k: string) => { if (tasi) { birakKayit(k); return; } setSec(k); temizle(); setOk(''); };
  const birakKayit = (hedef: string) => {
    const t = tasi; setTasi(null); if (!t) return;
    if (hedef === t.k) { birak('Aynı gün: değişmedi'); return; }
    if (o.gun[hedef]?.D) { birak('İzinli güne kayıt taşınmaz'); return; }
    // Silip yeniden yazmak yerine tek 'kayit_tasi' olayı: masaüstü aynı kaydı yerinde taşır (kilit/hafta sonu/limit/izin kuralları orada denetlenir); kural tutmazsa kayıt yerinde kalır.
    const n2 = (o.gun[hedef]?.e || []).length, eski = t.x.slice(0, 3);
    if (!olayEkle('kayit_tasi', { k: t.k, n: t.n, eski, hedef })) return; esitleSonra();
    birak(t.x[0] + ' · ' + kisaTarih(hedef) + ' gününe taşıma istendi · masaüstü kuralına uymazsa kayıt yerinde kalır', () => { if (olayEkle('kayit_tasi', { k: hedef, n: n2, eski, hedef: t.k })) esitleSonra(); });
  };
  const haftaGit = (n: number) => { const y = Math.max(-3, Math.min(0, hof + n)); setHof(y); const b = gunEkle(haftaBasi(), y * 7); gunSec(y === 0 ? bugunK : gunAnahtari(b)); };

  const kaydet = (dakika?: number) => {
    setHata(''); setOk(''); const d = dakika ?? parseInt(dk, 10), k = kod.trim() || (/(tezgah|atölye|yarı mamül|diğer)/i.test(is) ? 'Diğer' : '');
    if (!k) return setHata('Proje kodunu yaz'); if (!is.trim()) return setHata('Yapılan işi yaz'); if (!d || d <= 0) return setHata('Dakikayı yaz');
    if (g?.D) return setHata('Bu gün izin günü; ayrıca kayıt gerekmez');
    if (duz) { if (!olayEkle('kayit_duzelt', { k: sec, n: duz.n, eski: duz.eski.slice(0, 3), yeni: { kod: k, is: is.trim(), dk: d, du } })) return; setOk('Kayıt güncellendi'); }
    else { if (!olayEkle('kayit', { k: sec, kod: k, is: is.trim(), dk: d, du })) return; setOk('Kaydedildi · ' + d + ' dk'); }
    esitleSonra(); temizle();
  };
  const sil = () => { if (!duz) return; if (!olayEkle('kayit_sil', { k: sec, n: duz.n, eski: duz.eski.slice(0, 3) })) return; esitleSonra(); temizle(); setOk('Kayıt silindi'); };
  const duzenle = (x: Kalem, n: number) => { setDuz({ n, eski: x }); setKod(x[0]); setIs(x[1]); setDk(String(x[2])); setDu(x[3] || 'devam'); setHata(''); setOk(''); };
  const doldur = () => { if (!L) return setHata('Bu gün için iş süresi yok'); const kalan = H - T; if (kalan <= 0) return setHata('Gün zaten dolu'); kaydet(kalan); };
  // Dünü tekrarla: seçili günden önceki ilk dolu iş günündeki kayıtları bu güne kopyalar
  const dunuTekrarla = () => {
    setHata(''); setOk(''); if (g?.D) return setHata('Bu gün izin günü');
    let k = ''; for (let i = 1; i <= 7 && !k; i++) { const x = gunAnahtari(gunEkle(tarihOf(sec), -i)); if (o.gun[x]?.e?.length && !o.gun[x].D) k = x; }
    if (!k) return setHata('Önceki 7 günde kopyalanacak kayıt yok');
    const L2 = o.gun[k].e; let n = 0;
    while (n < L2.length && olayEkle('kayit', { k: sec, kod: L2[n][0], is: L2[n][1], dk: L2[n][2], du: L2[n][3] === 'bitti' ? 'bitti' : 'devam' })) n++; // ilk yazılamayanda dur
    if (n) esitleSonra();
    if (n < L2.length) return setHata(n ? L2.length + ' kayıttan ' + n + ' tanesi kopyalandı; kalanı yazılamadı' : 'Kopyalanamadı: telefona yazılamadı');
    setOk(kisaTarih(k) + ' günündeki ' + n + ' kayıt kopyalandı');
  };
  // Ay takvimi ve arama
  const ayGunleri = useMemo(() => {
    const b = new Date(), bas = new Date(b.getFullYear(), b.getMonth(), 1), son = new Date(b.getFullYear(), b.getMonth() + 1, 0), r: (Date | null)[] = [];
    for (let i = 0; i < (bas.getDay() + 6) % 7; i++) r.push(null); for (let d = 1; d <= son.getDate(); d++) r.push(new Date(b.getFullYear(), b.getMonth(), d));
    return r;
  }, []);
  const ayaGit = (d: Date) => { const h = Math.round((haftaBasi(d).getTime() - haftaBasi().getTime()) / (7 * 86400000)); setHof(Math.max(-3, Math.min(0, h))); gunSec(gunAnahtari(d)); setPen(''); };
  const sonuc = useMemo(() => {
    const q = ara.trim().toLocaleLowerCase('tr'); if (!q) return [] as [string, Kalem][];
    const r: [string, Kalem][] = []; Object.keys(o.gun).forEach((k) => (o.gun[k].e || []).forEach((x) => { if ((x[0] + ' ' + x[1]).toLocaleLowerCase('tr').includes(q)) r.push([k, x]); }));
    return r.sort((a, b) => tarihOf(b[0]).getTime() - tarihOf(a[0]).getTime()).slice(0, 30);
  }, [ara, o.gun]);
  const izinler = useMemo(() => izinAraliklari(o.gun), [o.gun]);
  const projeler = (o.proj.length ? o.proj.slice(0, 6) : []).concat(['Standart dışı', 'Diğer']);
  const haftaAd = hafta[0].getDate() + '–' + hafta[4].getDate() + ' ' + AY[hafta[4].getMonth()] + (hof === 0 ? ' · bu hafta' : hof === -1 ? ' · geçen hafta' : ' · ' + -hof + ' hafta önce');

  if (bolum === 'ozet') return <Ozet o={o} bugunK={bugunK} renk={renk} />;
  const izinSayfa = bolum === 'izin';
  return (
    <View style={{ gap: 12 }}>
      {izinSayfa ? <SayfaBasligi ust={izinler.length + ' kayıtlı izin'} baslik="İzinler" /> : <SayfaBasligi ust={haftaAd} baslik="Günlük" sag={<View style={{ flexDirection: 'row', gap: 6, marginBottom: 2 }}>
        <Yuvarlak ikon="gun" ad="Ay takvimi" onPress={() => setPen('ay')} />
        <Yuvarlak ikon="ara" ad="Proje koduna göre ara" onPress={() => setPen('ara')} />
        <PdfDugme tur="is" />
      </View>} />}
      {!izinSayfa && <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        <Yuvarlak ikon="sol" ad="Önceki hafta" onPress={() => haftaGit(-1)} kapali={hof <= -3} />
        {hafta.map((d) => { const k = gunAnahtari(d), on = k === sec; return (
          <Pressable key={k} onPress={() => gunSec(k)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={uzunTarih(k)}
            style={{ flex: 1, alignItems: 'center', gap: 5, paddingVertical: 8, borderRadius: 14, backgroundColor: on ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: on ? R.ana : k === bugunK ? R.cizgi2 : R.ic }}>
            <Text style={{ color: R.yazi2, fontSize: 12 }}>{GK[d.getDay()]}</Text><Text style={{ color: R.yazi, fontSize: 15, fontWeight: '600' }}>{d.getDate()}</Text><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: renk(k) }} />
          </Pressable>); })}
        <Yuvarlak ikon="sag" ad="Sonraki hafta" onPress={() => haftaGit(1)} kapali={hof >= 0} />
      </View>

      <View style={[s.cam, { gap: 10 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{uzunTarih(sec)}{sec === bugunK ? ' · bugün' : ''}</Text>
          <Text style={s.sub}>{g?.D ? (IZIN_AD[g.D] || 'İzin') + ' · tam gün' : L ? T + ' / ' + H + ' dk' : 'iş süresi yok'}</Text>
        </View>
        {!!L && !g?.D && <View style={{ height: 8, borderRadius: 99, backgroundColor: R.giris, overflow: 'hidden' }}><View style={{ width: Math.min(100, (T / (H || 1)) * 100) + '%', height: '100%', backgroundColor: T >= H ? R.yesil : R.ana, borderRadius: 99 }} /></View>}
        {!o.ts && <Bos yazi="Masaüstü Orvane ile eşitlenince geçmiş kayıtların burada görünür. Telefondan girdiğin kayıtlar sırada bekler." ikon="gun" />}
        {(g?.e || []).map((x, n) => { const bek = bekleyen.has(x[0] + '|' + x[1] + '|' + x[2]), sd = duz?.n === n; return (
          <Pressable key={n} delayLongPress={350} onLongPress={() => { if (bek) { birak('Sıradaki kayıt henüz eşitlenmedi'); return; } setTasi({ k: sec, n, x }); birak('Taşımak için bir güne dokun'); }} accessibilityHint="Uzun bas, sonra taşımak istediğin güne dokun" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, backgroundColor: R.ic, borderWidth: 1, borderColor: sd || tasi?.n === n && tasi.k === sec ? R.ana : 'transparent', opacity: tasi?.n === n && tasi.k === sec ? 0.7 : 1 }}>
            <View style={{ flex: 1, gap: 2 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{x[0]}</Text><Text numberOfLines={2} style={{ color: R.soluk, fontSize: 12.5 }}>{x[1]}{bek ? ' · sırada' : ''}</Text></View>
            <Etiket du={x[3]} />
            <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{x[2]} dk</Text>
            <Pressable onPress={() => duzenle(x, n)} accessibilityRole="button" accessibilityLabel={x[0] + ' kaydını düzelt'} hitSlop={6} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: R.ic }}>
              <Ikon ad="kalem" boy={15} renk={R.yazi} kalin={2.1} />
            </Pressable>
          </Pressable>); })}
        {!!tasi && <Pressable onPress={() => setTasi(null)} accessibilityRole="button"><Text style={{ color: R.ana2, fontSize: 13, fontWeight: '600' }}>Taşımayı bırak</Text></Pressable>}
        {g?.D && (() => { const ar = izinler.find((z) => tarihOf(z.b) <= tarihOf(sec) && tarihOf(sec) <= tarihOf(z.s)); return ar ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, backgroundColor: saydam(IZIN_RENK, 0.1) }}>
            <Ikon ad="izin" boy={18} renk={IZIN_RENK} kalin={2} />
            <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5 }}>{IZIN_AD[ar.t] || 'İzin'} · {kisaTarih(ar.b)}{ar.s !== ar.b ? ' – ' + kisaTarih(ar.s) : ''}</Text>
            <Pressable onPress={() => { BEKLEYEN_IZIN = ar; kayitBolumu('izin'); }} accessibilityRole="button" hitSlop={6}><Text style={{ color: R.ana2, fontSize: 13, fontWeight: '600' }}>Düzelt</Text></Pressable>
          </View>) : null; })()}
        {!g?.e?.length && !g?.D && !!o.ts && <Text style={s.soluk}>Bu güne kayıt girilmemiş.</Text>}
      </View>

      {!g?.D && <View style={[s.cam, { gap: 10 }]}>
        {duz && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, backgroundColor: saydam(R.ana, 0.12) }}><Ikon ad="kalem" boy={16} renk={R.ana2} kalin={2.1} /><Text style={{ flex: 1, color: R.ana2, fontSize: 13 }}>Kaydı düzeltiyorsun: {duz.eski[0]} · {duz.eski[2]} dk</Text></View>}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={[s.giris, { flex: 1 }]}><Text style={s.girisEt}>Proje kodu</Text><TextInput value={kod} onChangeText={setKod} placeholder="00.00.00.00" placeholderTextColor={R.solukk} style={s.girisY} autoCapitalize="none" /></View>
          <View style={[s.giris, { width: 96 }]}><Text style={s.girisEt}>Dakika</Text><TextInput value={dk} onChangeText={setDk} keyboardType="number-pad" placeholder="120" placeholderTextColor={R.solukk} style={s.girisY} /></View>
        </View>
        <View style={s.giris}><Text style={s.girisEt}>Yapılan iş</Text><TextInput value={is} onChangeText={setIs} placeholder="Montaj" placeholderTextColor={R.solukk} style={s.girisY} /></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {projeler.map((p) => <Pressable key={p} onPress={() => setKod(p)} accessibilityRole="button" accessibilityState={{ selected: kod === p }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 999, backgroundColor: kod === p ? R.secili : R.ic }}><Text style={{ color: rk('#d4d4da'), fontSize: 12.5 }}>{p}</Text></Pressable>)}
        </View>
        <Sablonlar kod={kod} is={is} dk={dk} doldur={(x) => { setKod(x.k); setIs(x.i); setDk(String(x.d)); }} />
        <Text style={s.sub}>Durum</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {DURUM.map((d) => { const on = du === d[0]; return (
            <Pressable key={d[0]} onPress={() => setDu(d[0])} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ height: 44, paddingHorizontal: 12, borderRadius: 22, justifyContent: 'center', backgroundColor: on ? durumRenk(d[0])[0] : R.ic, borderWidth: 1, borderColor: on ? durumRenk(d[0])[1] : R.cizgi }}>
              <Text style={{ color: on ? durumRenk(d[0])[1] : R.yazi2, fontSize: 12.5, fontWeight: '600' }}>{d[1]}</Text>
            </Pressable>); })}
        </View>
        {!!ok && !hata && <Text style={{ color: rk('#9fd8b8'), fontSize: 13 }}>{ok}</Text>}
        {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
        {duz ? <View style={{ flexDirection: 'row', gap: 8 }}>
          <Dugme yazi="Sil" tur="tehlike" onPress={sil} />
          <Dugme yazi="Vazgeç" tur="ikinci" onPress={temizle} stil={{ flex: 1 }} />
          <Dugme yazi="Güncelle" onPress={() => kaydet()} stil={{ flex: 1 }} />
        </View> : <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Dugme yazi="Günü doldur" tur="ikinci" onPress={doldur} stil={{ flex: 1 }} />
            <Dugme yazi="↻ Dünü tekrarla" tur="ikinci" onPress={dunuTekrarla} stil={{ flex: 1 }} />
          </View>
          <Dugme yazi="Kaydet" onPress={() => kaydet()} />
        </>}
        <Text style={[s.soluk, { fontSize: 12 }]}>Kayıt, düzeltme ve silme önce eşitlemeye gider; bilgisayardaki Orvane alır ve Sheets’e işler. İnternet yokken sırada bekler.</Text>
      </View>}
      <MesaiKarti key={sec} gun={sec} />
      <EskiGunKaydi />
      </>}

      {izinSayfa && <KartK ad="izin" baslik={izinDuz ? 'İzni düzelt' : 'İzin ekle'} ozet={izinler.length + ' kayıtlı izin'}>
        <IzinGirisi key={izinKey} duzelt={izinDuz} bitti={izinDuz ? () => { setIzinDuz(null); setIzinKey((x) => x + 1); } : undefined} />
        {izinler.length > 0 && <View style={{ gap: 6 }}>
          <Text style={s.sub}>Kayıtlı</Text>
          {izinler.map((z) => (
            <View key={z.b + z.t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 12, borderRadius: 14, backgroundColor: izinDuz?.b === z.b ? saydam(R.ana, 0.12) : R.ic }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: IZIN_RENK }} />
              <Text style={{ flex: 1, color: R.yazi, fontSize: 13.5 }}>{IZIN_AD[z.t] || 'İzin'} · {kisaTarih(z.b)}{z.s !== z.b ? ' – ' + kisaTarih(z.s) : ''}</Text>
              <Pressable onPress={() => { setIzinDuz(z); setIzinKey((x) => x + 1); }} accessibilityRole="button" accessibilityLabel="İzni düzelt" hitSlop={6}><Text style={{ color: R.ana2, fontSize: 13, fontWeight: '600' }}>Düzelt</Text></Pressable>
              <Pressable onPress={() => { if (!olayEkle('izin_sil', z)) return; esitleSonra(); if (izinDuz?.b === z.b) { setIzinDuz(null); setIzinKey((x) => x + 1); } }} accessibilityRole="button" accessibilityLabel="İzni kaldır" hitSlop={6}><Text style={{ color: R.kotu, fontSize: 13, fontWeight: '600' }}>Kaldır</Text></Pressable>
            </View>
          ))}
        </View>}
      </KartK>}

      <AltPencere acik={pen === 'ay'} kapat={() => setPen('')}>
        <View style={{ gap: 10 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{AY[new Date().getMonth()]} {new Date().getFullYear()}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((x) => <Text key={x} style={[s.sub, { width: '14.28%', textAlign: 'center', fontSize: 12 }]}>{x}</Text>)}
            {ayGunleri.map((d, i) => { if (!d) return <View key={'b' + i} style={{ width: '14.28%', height: 46 }} />; const k = gunAnahtari(d), uzak = haftaBasi(d) < gunEkle(haftaBasi(), -21) || d > new Date();
              return (
                <View key={k} style={{ width: '14.28%', padding: 2 }}>
                  <Pressable onPress={() => ayaGit(d)} disabled={uzak} accessibilityRole="button" accessibilityLabel={uzunTarih(k)} style={{ height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 2, opacity: uzak ? 0.4 : 1, backgroundColor: k === sec ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: k === bugunK ? R.ana : 'transparent' }}>
                    <Text style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>{d.getDate()}</Text>
                    <View style={{ width: 24, height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: d.getDay() % 6 === 0 ? 'transparent' : R.cizgi }}>{d.getDay() % 6 !== 0 && <View style={{ width: `${o.gun[k]?.D ? 100 : o.gun[k]?.L ? Math.min(100, ((o.gun[k].T || 0) / (o.gun[k].L! + (o.gun[k].OT || 0))) * 100) : o.gun[k]?.T ? 100 : 0}%`, height: 4, backgroundColor: renk(k) }} />}</View>
                    <Text style={{ color: R.yazi2, fontSize: 12 }}>{o.gun[k]?.T || ' '}</Text>
                  </Pressable>
                </View>); })}
          </View>
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            {[[R.yesil, 'Tam'], [R.turuncu, 'Eksik'], [R.kirmizi, 'Boş'], [IZIN_RENK, 'İzin']].map(([r, y]) => <View key={y} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: r }} /><Text style={s.sub}>{y}</Text></View>)}
          </View>
          <Text style={[s.sub, { fontSize: 12 }]}>Güne dokun: o haftaya gider. Son 4 hafta açılabilir; daha eskisi için Günlük’teki “Daha eski güne kayıt”.</Text>
        </View>
      </AltPencere>

      <AltPencere acik={pen === 'ara'} kapat={() => setPen('')}>
        <View style={{ gap: 10 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Proje koduna göre</Text>
          <View style={[s.giris, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}><Ikon ad="ara" boy={16} renk={R.soluk} /><TextInput value={ara} onChangeText={setAra} placeholder="Kod ya da iş" placeholderTextColor={R.solukk} style={[s.girisY, { flex: 1 }]} autoCapitalize="none" accessibilityLabel="Proje kodu ara" /></View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{o.proj.slice(0, 5).map((p) => <Pressable key={p} onPress={() => setAra(p)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 999, backgroundColor: ara === p ? R.secili : R.ic }}><Text style={{ color: rk('#d4d4da'), fontSize: 12.5 }}>{p}</Text></Pressable>)}</View>
          {sonuc.map(([k, x], i) => (
            <Pressable key={k + i} onPress={() => ayaGit(tarihOf(k))} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 10, borderRadius: 12, backgroundColor: R.ic }}>
              <Text style={{ width: 52, color: R.yazi2, fontSize: 12 }}>{kisaTarih(k)}</Text>
              <Text numberOfLines={1} style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{x[0]} · {x[1]}</Text>
              <Text style={{ color: R.yazi, fontSize: 12.5, fontWeight: '700' }}>{x[2]} dk</Text>
            </Pressable>
          ))}
          <Text style={s.sub}>{ara.trim() ? sonuc.length + ' kayıt · toplam ' + kayitDk(sonuc.map(([, x]) => x)).toLocaleString('tr-TR') + ' dk (son 45 gün)' : 'Son 45 günün kayıtlarında arar.'}</Text>
        </View>
      </AltPencere>
    </View>
  );
}

/** İş Günleri › Özet (0.9.85): bu hafta ve bu ay, kayıtlı gerçek verilerden */
function Ozet({ o, bugunK, renk }: { o: ReturnType<typeof useGorunum>; bugunK: string; renk: (k: string) => string }) {
  const hb = haftaBasi(), hafta = [0, 1, 2, 3, 4].map((i) => gunEkle(hb, i)), b = tarihOf(bugunK);
  const ay = Object.keys(o.gun).filter((k) => { const d = tarihOf(k); return d.getFullYear() === b.getFullYear() && d.getMonth() === b.getMonth(); });
  const ayDk = ay.reduce((t, k) => t + (o.gun[k].T || 0), 0), ayIzin = ay.filter((k) => o.gun[k].D).length;
  const haftaDk = hafta.reduce((t, d) => t + (o.gun[gunAnahtari(d)]?.T || 0), 0);
  const proje: Record<string, number> = {};
  ay.forEach((k) => (o.gun[k].e || []).forEach((x) => { proje[x[0]] = (proje[x[0]] || 0) + (Number(x[2]) || 0); }));
  const sirali = Object.entries(proje).sort((x, y) => y[1] - x[1]).slice(0, 5);
  return (
    <View style={{ gap: 12 }}>
      <SayfaBasligi ust={AY[b.getMonth()] + ' ' + b.getFullYear()} baslik="Özet" />
      {!!o.ts && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {([['Bu hafta', haftaDk.toLocaleString('tr-TR') + ' dk'], ['Bu ay', ayDk.toLocaleString('tr-TR') + ' dk'], ['Kayıtlı gün', String(ay.filter((k) => o.gun[k].T).length)], ['İzin günü', String(ayIzin)]] as const).map(([y, v]) => (
          <View key={y} style={[s.cam, { flexBasis: '47%', flexGrow: 1, padding: 12, gap: 2 }]}><Text style={[s.sub, { fontSize: 12 }]}>{y}</Text><Text style={{ color: R.yazi, fontSize: 20, fontWeight: '700' }}>{v}</Text></View>
        ))}
      </View>}
      <View style={[s.cam, { gap: 10 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}><Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Bu hafta</Text><Text style={s.sub}>{haftaDk.toLocaleString('tr-TR')} dk</Text></View>
        {!o.ts && <Bos yazi="Masaüstü Orvane ile eşitlenince özet burada görünür." ikon="gun" />}
        {hafta.map((d) => { const k = gunAnahtari(d), x = o.gun[k]; return (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: renk(k) }} />
            <Text style={{ width: 70, color: R.yazi, fontSize: 13.5 }}>{GK[d.getDay()]} {d.getDate()}</Text>
            <Text style={[s.sub, { flex: 1 }]}>{x?.D ? (IZIN_AD[x.D] || 'İzin') : x?.L ? 'hedef ' + x.L + ' dk' : ''}</Text>
            <Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{x?.T || 0} dk</Text>
          </View>); })}
      </View>
      <View style={[s.cam, { gap: 8 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}><Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>Bu ay</Text><Text style={s.sub}>{ayDk.toLocaleString('tr-TR')} dk · {ayIzin} izin günü</Text></View>
        {sirali.map(([k, v]) => (
          <View key={k} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}><Text numberOfLines={1} style={{ flex: 1, color: R.yazi, fontSize: 13.5 }}>{k}</Text><Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{v.toLocaleString('tr-TR')} dk</Text></View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: R.ic, overflow: 'hidden' }}><View style={{ width: `${Math.max(2, (v / (sirali[0][1] || 1)) * 100)}%`, height: 6, backgroundColor: R.k1 }} /></View>
          </View>))}
        {!sirali.length && !!o.ts && <Text style={s.soluk}>Bu ay kayıt yok.</Text>}
      </View>
    </View>
  );
}
