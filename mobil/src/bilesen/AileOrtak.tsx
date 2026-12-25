// Ailem sayfaları (0.9.146): Aile Takvimi (etkinlik, randevu, Çağlar'ın izin günleri salt okunur) ve Özel Günler (doğum günü, yıldönümü; kalan gün).
// Para ve bütçe burada yok; Finans sayfasında. Herkes yalnız kendi eklediğini siler/düzeltir (lib/rol.ts → duzenler). Olaylar: masaüstü orv-aile.js.
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Dugme, Hap, Ikon, KartK, s } from '@/bilesen/ortak';
import { IZIN_AD } from '@/ekran/IzinGirisi';
import type { Etkinlik, Kisi, Ortak, OzelGun } from '@/lib/depo';
import { olayEkle, uid } from '@/lib/depo';
import { sekmeGit } from '@/lib/gezinti';
import { bosOrtak, useGorunum } from '@/lib/ozet';
import { AD, benKimim, duzenler, Rol, useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';
import { AY, GK, kisaTarih, tamAnahtar, tarihOf } from '@/lib/zaman';

const KISI_RENK: Record<Kisi, string> = { cagla: R.k3, kubra: R.k5 };
const RANDEVU = R.k4;

export function Secici<T extends string>({ l, v, d }: { l: [T, string][]; v: T; d: (x: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {l.map(([k, y]) => <Pressable key={k} onPress={() => d(k)} accessibilityRole="radio" accessibilityState={{ selected: v === k }} style={{ minHeight: 44, paddingHorizontal: 13, borderRadius: 18, justifyContent: 'center', backgroundColor: v === k ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: v === k ? R.ana : R.cizgi }}><Text style={{ color: v === k ? '#fff' : rk('#c9c9cf'), fontSize: 13, fontWeight: '600' }}>{y}</Text></Pressable>)}
    </View>
  );
}
export const Alan = ({ et, v, d, ph, k }: { et: string; v: string; d: (x: string) => void; ph?: string; k?: 'decimal-pad' | 'numbers-and-punctuation' }) => (
  <View style={[s.giris, { flex: 1 }]}><Text style={s.girisEt}>{et}</Text><TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} keyboardType={k} style={s.girisY} accessibilityLabel={et} /></View>
);
export const bugunTam = () => tamAnahtar(new Date());
/** Biçim ve gerçek gün denetimi: 31.02 gibi taşan tarihler reddedilir (Date onları Mart'a kaydırıyordu) */
export const tarihGecerli = (t: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false; const d = tarihOf(t); return !isNaN(d.getTime()) && tamAnahtar(d) === t; };
/** "24.11.2026", "24/11", "2026-11-24" → "2026-11-24".
 *  ileri (takvim/randevu): "24.11.26" de kabul edilir; yıl yazılmazsa ve gün bu yıl için geçmişte kalıyorsa gelecek yıl alınır
 *  (Kasım'da "5.1" → gelecek Ocak; önceden geçen Ocak'a yazılıyor, takvimde hiç görünmüyordu). Özel günlerde (doğum tarihi) eski davranış. */
export function tarihCoz(x: string, ileri = false, bugun = new Date()): string {
  const t = x.trim(); if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(t)) { const a = t.split('-'); return a[0] + '-' + a[1].padStart(2, '0') + '-' + a[2].padStart(2, '0'); }
  const m = t.match(ileri ? /^(\d{1,2})[./](\d{1,2})(?:[./](\d{2}|\d{4}))?$/ : /^(\d{1,2})[./](\d{1,2})(?:[./](\d{4}))?$/); if (!m) return '';
  const gun = m[1].padStart(2, '0'), ay = m[2].padStart(2, '0');
  if (m[3]) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + ay + '-' + gun;
  const y = bugun.getFullYear(), k = y + '-' + ay + '-' + gun;
  return ileri && k < tamAnahtar(bugun) ? y + 1 + '-' + ay + '-' + gun : k;
}
const tarihYaz = (k: string) => { const d = tarihOf(k); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); };

// ---------- Etkinlik / randevu formu ----------
export function EtkinlikFormu({ rol, e, randevu0, kapat }: { rol: Rol; e?: Etkinlik; randevu0?: boolean; kapat: () => void }) {
  const [tur, setTur] = useState<'etkinlik' | 'randevu'>(e?.tur || (randevu0 ? 'randevu' : 'etkinlik')), [ad, setAd] = useState(e?.ad || ''), [tarih, setTarih] = useState(e ? tarihYaz(e.tarih) : '');
  const [saat, setSaat] = useState(e?.saat || ''), [yer, setYer] = useState(e?.yer || ''), [kisi, setKisi] = useState<Kisi | 'aile'>(e?.kisi || benKimim(rol)), [hata, setHata] = useState(''), [sil, setSil] = useState(false);
  const kaydet = () => {
    const t = tarihCoz(tarih, true); if (!ad.trim()) return setHata(tur === 'randevu' ? 'Bölümü ya da doktoru yaz' : 'Etkinlik adını yaz'); if (!tarihGecerli(t)) return setHata('Tarihi 24.11.2026 gibi yaz');
    // Liste bugünden başlar, masaüstü 30 günden eskisini yayınlamaz: geçmiş tarihli yeni kayıt "eklenmedi" gibi görünürdü
    if (!e && t < bugunTam()) return setHata('Bu tarih geçmişte kaldı; takvim bugünden sonrasını gösterir. Yılı kontrol et.');
    if (saat && !/^\d{1,2}[:.]\d{2}$/.test(saat.trim())) return setHata('Saati 10:30 gibi yaz');
    if (!olayEkle('etkinlik', { id: e?.id || 'tk' + uid(), ad: ad.trim(), tarih: t, saat: saat.trim().replace('.', ':'), tur, yer: yer.trim(), kisi })) return; esitleSonra(); kapat();
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{e ? 'Düzelt' : tur === 'randevu' ? 'Hastane randevusu' : 'Takvime ekle'}</Text>
      <Secici l={[['randevu', 'Hastane randevusu'], ['etkinlik', 'Etkinlik']]} v={tur} d={setTur} />
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et={tur === 'randevu' ? 'Bölüm / doktor' : 'Ne?'} v={ad} d={setAd} ph={tur === 'randevu' ? 'ör. Dahiliye' : 'ör. Veli toplantısı'} /></View>
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tarih" v={tarih} d={setTarih} ph="24.11.2026" k="numbers-and-punctuation" /><Alan et="Saat" v={saat} d={setSaat} ph="10:30" k="numbers-and-punctuation" /></View>
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et={tur === 'randevu' ? 'Hastane' : 'Yer'} v={yer} d={setYer} ph={tur === 'randevu' ? 'ör. Devlet Hastanesi' : 'isteğe bağlı'} /></View>
      <Text style={s.sub}>Kimin için?</Text>
      <Secici l={[['cagla', AD.cagla], ['kubra', AD.kubra], ['aile', 'Aile']]} v={kisi} d={setKisi} />
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {e && <Dugme yazi={sil ? 'Emin misin? Sil' : 'Sil'} tur="tehlike" onPress={() => { if (!sil) return setSil(true); if (!olayEkle('etkinlik_sil', { id: e.id })) return; esitleSonra(); kapat(); }} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 1 }} />
      </View>
    </View>
  );
}

/** 0.9.9: Özel günün bakana göre adı: kendi doğum günü "Doğum günüm", eşininki "Eşimin doğum günü" */
export function ozelAd(g: OzelGun, rol: Rol) {
  if (!g.kisi || g.tur === 'diger') return g.ad;
  const benim = g.kisi === benKimim(rol);
  return g.tur === 'dogum' ? (benim ? 'Doğum günüm' : 'Eşimin doğum günü') : (benim ? g.ad : 'Eşim · ' + g.ad);
}

function OzelGunFormu({ g, rol, kapat }: { g?: OzelGun; rol: Rol; kapat: () => void }) {
  const ben = benKimim(rol), es: Kisi = ben === 'cagla' ? 'kubra' : 'cagla';
  const [ad, setAd] = useState(g?.ad || ''), [tarih, setTarih] = useState(g ? tarihYaz(g.tarih) : ''), [tur, setTur] = useState<OzelGun['tur']>(g?.tur || 'dogum'), [kimin, setKimin] = useState<'ben' | 'es' | 'diger'>(g?.kisi ? (g.kisi === ben ? 'ben' : 'es') : g ? 'diger' : 'ben'), [hata, setHata] = useState(''), [sil, setSil] = useState(false);
  const kisiVar = tur === 'dogum' && kimin !== 'diger', kisi = kisiVar ? (kimin === 'ben' ? ben : es) : undefined;
  const kaydet = () => { const t = tarihCoz(tarih); const ad2 = ad.trim() || (kisi ? AD[kisi] + '’ın doğum günü' : ''); if (!ad2) return setHata('Adını yaz'); if (!tarihGecerli(t)) return setHata('Tarihi 14.06.2020 gibi yaz'); if (!olayEkle('ozel_gun', { id: g?.id || 'og' + uid(), ad: ad2, tarih: t, tur, kisi })) return; esitleSonra(); kapat(); };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{g ? 'Özel günü düzelt' : 'Özel gün ekle'}</Text>
      <Secici l={[['dogum', 'Doğum günü'], ['yildonumu', 'Yıldönümü'], ['diger', 'Diğer']]} v={tur} d={setTur} />
      {tur === 'dogum' && <Secici l={[['ben', 'Benim'], ['es', 'Eşimin'], ['diger', 'Başkası']]} v={kimin} d={setKimin} />}
      {!kisiVar && <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Ne?" v={ad} d={setAd} ph={tur === 'dogum' ? 'ör. Annemin doğum günü' : 'ör. Evlilik yıldönümü'} /></View>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Alan et="Tarih (ilk yıl)" v={tarih} d={setTarih} ph="14.06.2020" k="numbers-and-punctuation" /></View>
      <Text style={[s.sub, { fontSize: 12 }]}>{kisiVar ? 'Sende ve eşinde kendi açısından görünür: “Doğum günüm” / “Eşimin doğum günü”. ' : ''}Her yıl aynı gün hatırlatılır; yıldönümünde kaçıncı yıl olduğu yazar.</Text>
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {g && <Dugme yazi={sil ? 'Emin misin? Sil' : 'Sil'} tur="tehlike" onPress={() => { if (!sil) return setSil(true); if (!olayEkle('ozel_gun_sil', { id: g.id })) return; esitleSonra(); kapat(); }} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} stil={{ flex: 1 }} />
      </View>
    </View>
  );
}

/** Özel günün bir sonraki tekrarı ve kalan gün */
export function ozelSonraki(g: OzelGun) {
  const b = new Date(); b.setHours(0, 0, 0, 0); const t = tarihOf(g.tarih);
  let d = new Date(b.getFullYear(), t.getMonth(), t.getDate()); if (d < b) d = new Date(b.getFullYear() + 1, t.getMonth(), t.getDate());
  return { d, kalan: Math.round((d.getTime() - b.getTime()) / 86400000), yil: d.getFullYear() - t.getFullYear() };
}
/** İzin günlerini aralığa toplar (yaklaşanlar) */
function izinAraliklari(iz: Record<string, string>) {
  const b = new Date(); b.setHours(0, 0, 0, 0);
  const g = Object.keys(iz).filter((k) => tarihOf(k) >= b).sort((x, y) => tarihOf(x).getTime() - tarihOf(y).getTime()), r: { t: string; b: string; s: string }[] = [];
  g.forEach((k) => { const son = r[r.length - 1]; if (son && son.t === iz[k] && (tarihOf(k).getTime() - tarihOf(son.s).getTime()) / 86400000 <= 3) son.s = k; else r.push({ t: iz[k], b: k, s: k }); });
  return r;
}

// ---------- Ana bölümler (Ailem) ----------
export function AileTakvimi() {
  const o = useGorunum(), rol = useRol();
  const O: Ortak = o.aile?.ortak || bosOrtak(), ad = O.ad || AD;
  const [pen, setPen] = useState<null | { e?: Etkinlik; randevu?: boolean }>(null), [n, setN] = useState(0);
  const ac = (p: { e?: Etkinlik; randevu?: boolean }) => { setPen(p); setN((x) => x + 1); };
  // Yaklaşanlar: bütün gelecek etkinlik ve randevular (önceden 30 günden ilerisi özette sayılıyor ama listede görünmüyordu)
  // + 30 gün içindeki izin günleri (özel günler yalnız Özel Günler kartında)
  const yak = useMemo(() => {
    const b = new Date(); b.setHours(0, 0, 0, 0); const son = new Date(b.getTime() + 30 * 86400000), r: { k: string; tip: 'etk' | 'izin'; e?: Etkinlik; baslik: string; alt: string; renk: string; ikon: string }[] = [];
    O.takvim.forEach((e) => { const d = tarihOf(e.tarih); if (d < b) return; r.push({ k: e.tarih + (e.saat || '') + e.id, tip: 'etk', e, baslik: (e.tur === 'randevu' ? 'Randevu · ' : '') + e.ad, alt: [e.saat, e.yer, e.kisi === 'aile' ? 'Aile' : AD[(e.kisi || e.kim) as Kisi]].filter(Boolean).join(' · '), renk: e.tur === 'randevu' ? RANDEVU : KISI_RENK[e.kim], ikon: e.tur === 'randevu' ? 'ilac' : 'gun' }); });
    izinAraliklari(O.izin).forEach((z) => { if (tarihOf(z.b) > son) return; r.push({ k: tamAnahtar(tarihOf(z.b)) + 'z', tip: 'izin', baslik: ad.cagla + ' · ' + (IZIN_AD[z.t] || 'İzin'), alt: kisaTarih(z.b) + (z.s !== z.b ? ' – ' + kisaTarih(z.s) : ''), renk: rk('#5fe0f5'), ikon: 'izin' }); });
    return r.sort((a, z) => a.k.localeCompare(z.k));
  }, [O.takvim, O.izin, rol]);
  const randevular = O.takvim.filter((e) => e.tur === 'randevu' && tarihOf(e.tarih) >= new Date(new Date().setHours(0, 0, 0, 0)));
  const tarihEt = (k: string) => { const d = tarihOf(k.slice(0, 10)); return d.getDate() + ' ' + AY[d.getMonth()].slice(0, 3) + ' ' + GK[d.getDay()]; };
  return (
    <>
      <KartK ad="aileTakvim" baslik="Yaklaşanlar" ozet={yak.length + ' yaklaşan · ' + randevular.length + ' randevu'}>
        {yak.length ? yak.map((x) => { const sahip = x.tip === 'etk' && duzenler(rol, x.e!.kim); return (
          <Pressable key={x.k} disabled={!sahip} onPress={() => ac({ e: x.e })} accessibilityRole={sahip ? 'button' : undefined} accessibilityLabel={x.baslik + ', ' + x.alt + (sahip ? ', düzelt' : '')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 10, borderRadius: 14, backgroundColor: x.tip === 'etk' && x.e?.tur === 'randevu' ? saydam(RANDEVU, 0.1) : R.ic }}>
            <View style={{ width: 44, alignItems: 'center' }}><Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>{tarihOf(x.k.slice(0, 10)).getDate()}</Text><Text style={[s.sub, { fontSize: 12 }]}>{tarihEt(x.k).split(' ').slice(1).join(' ')}</Text></View>
            <View style={{ width: 3, alignSelf: 'stretch', marginVertical: 8, borderRadius: 2, backgroundColor: x.renk }} />
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{x.baslik}</Text><Text numberOfLines={1} style={[s.sub, { fontSize: 12 }]}>{x.alt}</Text></View>
            {sahip ? <Ikon ad="kalem" boy={14} renk={R.yazi2} kalin={2} /> : <Ikon ad={x.ikon} boy={15} renk={x.renk} kalin={2} />}
          </Pressable>); }) : <Bos yazi="Yaklaşan etkinlik ya da randevu yok; önümüzdeki 30 günde izin de yok." ikon="gun" />}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Dugme yazi="Etkinlik" ikon="arti" tur="ikinci" onPress={() => ac({})} stil={{ flex: 1 }} />
          <Dugme yazi="Randevu" ikon="arti" tur="ikinci" onPress={() => ac({ randevu: true })} stil={{ flex: 1 }} />
        </View>
        <Dugme yazi="İzin girişi" ikon="izin" tur="ikinci" onPress={() => sekmeGit(2, { kayit: 'izin' })} />
        <Text style={[s.sub, { fontSize: 12 }]}>{rol === 'es' ? ad.cagla + '’ın izinleri yalnız görüntülenir. Kendi eklediklerine dokunup düzeltebilirsin.' : 'Eşinin eklediği randevular burada görünür; yalnız o düzeltebilir.'}</Text>
      </KartK>
      <AltPencere acik={!!pen} kapat={() => setPen(null)}>
        {pen && <EtkinlikFormu key={n} rol={rol} e={pen.e} randevu0={pen.randevu} kapat={() => setPen(null)} />}
      </AltPencere>
    </>
  );
}

export function OzelGunler() {
  const o = useGorunum(), rol = useRol();
  const O: Ortak = o.aile?.ortak || bosOrtak();
  const [pen, setPen] = useState<null | { g?: OzelGun }>(null), [n, setN] = useState(0);
  const ac = (p: { g?: OzelGun }) => { setPen(p); setN((x) => x + 1); };
  const ozeller = O.ozel.map((g) => ({ g, ...ozelSonraki(g) })).sort((a, b) => a.kalan - b.kalan);
  return (
    <>
      <KartK ad="ozelGun" baslik="Sıradaki günler" ozet={ozeller.length ? ozelAd(ozeller[0].g, rol) + ' · ' + (ozeller[0].kalan ? ozeller[0].kalan + ' gün' : 'bugün') : 'kayıt yok'} sag={<Pressable onPress={() => ac({})} accessibilityRole="button" accessibilityLabel="Özel gün ekle" hitSlop={4} style={{ height: 44, paddingHorizontal: 12, borderRadius: 22, backgroundColor: 'rgba(251,191,36,0.18)', justifyContent: 'center' }}><Text style={{ color: rk('#fbbf24'), fontSize: 12.5, fontWeight: '700' }}>+ Ekle</Text></Pressable>}>
        {ozeller.length ? ozeller.map(({ g, kalan, yil, d }) => { const sahip = duzenler(rol, g.kim); return (
          <Pressable key={g.id} disabled={!sahip} onPress={() => ac({ g })} accessibilityRole={sahip ? 'button' : undefined} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 10, borderRadius: 14, backgroundColor: kalan <= 7 ? 'rgba(251,191,36,0.1)' : R.ic }}>
            <Ikon ad={g.tur === 'dogum' ? 'yildiz' : g.tur === 'yildonumu' ? 'kalp' : 'gun'} boy={17} renk={rk('#fbbf24')} kalin={2} />
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{ozelAd(g, rol)}{g.tur === 'yildonumu' && yil > 0 ? ' · ' + yil + '. yıl' : ''}</Text><Text style={[s.sub, { fontSize: 12 }]}>{d.getDate()} {AY[d.getMonth()]} · ekleyen {AD[g.kim]}</Text></View>
            <Hap yazi={kalan === 0 ? 'Bugün' : kalan + ' gün'} t={kalan <= 7 ? 'o' : 'n'} />
          </Pressable>); }) : <Text style={s.soluk}>Doğum günü, yıldönümü gibi günleri ekle; kalan gün burada sayılır.</Text>}
      </KartK>
      <AltPencere acik={!!pen} kapat={() => setPen(null)}>
        {pen && <OzelGunFormu key={n} g={pen.g} rol={rol} kapat={() => setPen(null)} />}
      </AltPencere>
    </>
  );
}
