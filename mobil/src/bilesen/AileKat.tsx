// Ailem ve Finans sayfaları (0.9.4): menüde seçilen sayfanın içeriği; telefondan değiştirilebilir.
// • Sağlık: bugünkü ilaçlar (ilac_al), sabah açlık şekeri (seker), spor (spor: adım, yürüyüş dk, başka aktivite)
// • Menü & Market: haftalık menü (menu_yaz {k, v}) · market listesi (market_ekle / market_tik / market_temizle)
//   0.9.50 Hafta / Ay / Market: aylık menü (menu_yaz k "YYYY-AA-GG-ogle|aksam"), günlük market (market_ekle + gun, kat, mk), beslenme notları (salt okunur)
// • Satın Alma: öneriler ve karar (oneri_ekle / oneri_karar)
// • Ev İşleri: yapılacaklar (ev_ekle / ev_tik / ev_temizle)
// Veri masaüstünden gelir (orv-telefon.js → OT9.aile); olayları masaüstü OT9.aileOlay uygular, telefonda lib/ozet.ts → katUygula.
import { ReactElement, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bolumler, Dugme, Hap, Ikon, s } from '@/bilesen/ortak';
import { bugunIlac, IlacSatiri, SekerSatiri, SporKarti } from '@/bilesen/Saglik';
import { KiloBant } from '@/bilesen/Kilo';
import { useBugun } from '@/lib/bugun';
import type { MarketKat, MarketMadde, Oneri, Ozet } from '@/lib/depo';
import { olayEkle, uid } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { sekmeGit } from '@/lib/gezinti';
import { useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, saydam, rk } from '@/lib/tema';
import { AY } from '@/lib/zaman';

const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const GUN_TAM = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
/** false: telefona yazılamadı (lib/depo uyarır); form açık, alanlar dolu kalır */
const gonder = (tur: string, veri: any): boolean => { if (!olayEkle(tur, veri)) return false; esitleSonra(); return true; };
const bugunGun = () => (new Date().getDay() + 6) % 7; // 0 = Pazartesi

/** İşaret kutulu satır (market maddesi, ev işi) */
function Isaret({ ad, alt, on, degis }: { ad: string; alt?: string; on: boolean; degis: () => void }) {
  return (
    <Pressable onPress={degis} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={ad + (alt ? ', ' + alt : '')}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 10, borderRadius: 14, backgroundColor: on ? 'rgba(62,207,90,0.08)' : R.ic, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: on ? R.yesil : R.cizgi2, backgroundColor: on ? R.yesil : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Ikon ad="tik" boy={13} renk="#fff" kalin={3.2} />}</View>
      <Text numberOfLines={2} style={{ flex: 1, color: on ? R.yazi2 : R.yazi, fontSize: 14, textDecorationLine: on ? 'line-through' : 'none' }}>{ad}</Text>
      {!!alt && <Text style={[s.sub, { fontSize: 12 }]}>{alt}</Text>}
    </Pressable>
  );
}
/** Tek satırlık ekleme kutusu: yaz + Enter ya da + düğmesi */
function Ekle({ ph, ekle, et }: { ph: string; ekle: (t: string) => boolean; et: string }) {
  const [v, setV] = useState('');
  const git = () => { const t = v.trim(); if (!t || !ekle(t)) return; setV(''); };
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <View style={[s.giris, { flex: 1, paddingVertical: 4 }]}><TextInput value={v} onChangeText={setV} onSubmitEditing={git} placeholder={ph} placeholderTextColor={R.solukk} returnKeyType="done" blurOnSubmit={false} maxLength={80} accessibilityLabel={et} style={[s.girisY, { paddingVertical: 8 }]} /></View>
      <Pressable onPress={git} accessibilityRole="button" accessibilityLabel={et + ' ekle'} style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: R.ana, alignItems: 'center', justifyContent: 'center', opacity: v.trim() ? 1 : 0.5, transform: [{ scale: pressed ? 0.92 : 1 }] })}><Ikon ad="arti" boy={20} renk="#fff" kalin={2.4} /></Pressable>
    </View>
  );
}
function Secim<T extends string>({ l, v, d }: { l: T[]; v: T; d: (x: T) => void }) {
  return <View style={{ flexDirection: 'row', gap: 6 }}>{l.map((k) => <Pressable key={k} onPress={() => d(k)} accessibilityRole="radio" accessibilityState={{ selected: v === k }} style={{ minHeight: 44, paddingHorizontal: 12, borderRadius: 17, justifyContent: 'center', backgroundColor: v === k ? saydam(R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: v === k ? R.ana : R.cizgi }}><Text style={{ color: v === k ? '#fff' : rk('#c9c9cf'), fontSize: 12.5, fontWeight: '600' }}>{k}</Text></Pressable>)}</View>;
}
const Alan = ({ et, v, d, ph }: { et: string; v: string; d: (x: string) => void; ph?: string }) => (
  <View style={s.giris}><Text style={s.girisEt}>{et}</Text><TextInput value={v} onChangeText={d} placeholder={ph} placeholderTextColor={R.solukk} style={s.girisY} accessibilityLabel={et} maxLength={200} /></View>
);

// ---------- Sağlık ----------
function Saglik({ o }: { o: Ozet }) {
  const es = useRol() === 'es', L = bugunIlac(o, useBugun(), es ? 'kubra' : 'cagla'), [bol, setBol] = useState<'ilac' | 'kilo' | 'olcum'>('ilac');
  return (
    <>
      <Bolumler secenek={[['ilac', 'İlaç'], ['kilo', 'Kilo ve Bant'], ['olcum', 'Ölçümler']]} deger={bol} sec={setBol} />
      {bol === 'ilac' && <>
        <Text style={s.sub}>Bugünkü ilaçlar · içtiğinde düğmeyi aç</Text>
        {L.length ? L.map((i, n) => <IlacSatiri key={i.id} o={o} i={i} no={n + 1} />) : <Bos yazi={(o.aile?.ilac || []).length ? 'Bugün için ilaç yok.' : 'İlaç planı boş. Bana Özel’den ilaç ekleyebilirsin.'} ikon="ilac" />}
        <Dugme yazi="İlaç planını düzenle" ikon="ilac" tur="ikinci" onPress={() => sekmeGit(3)} />
      </>}
      {bol === 'kilo' && <KiloBant o={o} />}
      {bol === 'olcum' && <>
        <SekerSatiri o={o} />
        <SporKarti key={'sp' + o.ts} o={o} />
      </>}
    </>
  );
}

// ---------- Menü & Market ----------
function MenuHafta({ o }: { o: Ozet }) {
  const menu = o.aile?.menu || {}, bg = bugunGun();
  const [duz, setDuz] = useState<null | { k: string; v: string }>(null);
  const yaz = () => { if (duz && gonder('menu_yaz', { k: duz.k, v: duz.v.trim() })) setDuz(null); };
  return (
    <>
      <Text style={s.sub}>Haftalık menü · güne dokunup yaz</Text>
      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', gap: 6, paddingLeft: 44 }}><Text style={[s.sub, { flex: 1, fontSize: 12 }]}>Öğle</Text><Text style={[s.sub, { flex: 1, fontSize: 12 }]}>Akşam</Text></View>
        {GUN.map((g, i) => (
          <View key={g} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ width: 38, color: i === bg ? R.ana2 : R.yazi2, fontSize: 12.5, fontWeight: i === bg ? '700' : '500' }}>{g}</Text>
            {(['ogle', 'aksam'] as const).map((og) => { const k = i + '-' + og, v = menu[k]; return (
              <Pressable key={og} onPress={() => setDuz({ k, v: v || '' })} accessibilityRole="button" accessibilityLabel={GUN_TAM[i] + ' ' + (og === 'ogle' ? 'öğle' : 'akşam') + ': ' + (v || 'boş')}
                style={({ pressed }) => ({ flex: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 9, borderRadius: 11, backgroundColor: v ? 'rgba(253,164,175,0.10)' : R.ic, borderWidth: 1, borderColor: i === bg ? saydam(R.ana, 0.45) : 'transparent', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                <Text numberOfLines={2} style={{ color: v ? R.yazi : R.solukk, fontSize: 12.5 }}>{v || '+'}</Text>
              </Pressable>); })}
          </View>
        ))}
      </View>
      <AltPencere acik={!!duz} kapat={() => setDuz(null)}>
        {duz && <View style={{ gap: 12 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{GUN_TAM[+duz.k[0]]} · {duz.k.endsWith('ogle') ? 'Öğle' : 'Akşam'} menüsü</Text>
          <Alan et="Yemek" v={duz.v} d={(v) => setDuz({ ...duz, v })} ph="ör. Mercimek çorbası" />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!!menu[duz.k] && <Dugme yazi="Boşalt" tur="tehlike" onPress={() => { if (gonder('menu_yaz', { k: duz.k, v: '' })) setDuz(null); }} />}
            <Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setDuz(null)} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={yaz} stil={{ flex: 1 }} />
          </View>
        </View>}
      </AltPencere>
    </>
  );
}

// 0.9.50 Menü & Market: Hafta (yukarıdaki ızgara + düz liste, aynen) · Ay (aylık menü + beslenme notları) · Market (günlük liste + haftalık toplu liste)
const KAT: [MarketKat, string, string][] = [['et', 'Et / Tavuk', '#ff5b37'], ['sut', 'Süt ürünleri', '#6aa7ff'], ['sebze', 'Sebze ve yeşillik', '#3ecf5a'], ['temel', 'Temel ürünler', '#ffb020'], ['diger', 'Diğer', '#a9a9b0']];
const POR: [string, string][] = [['tavuk', 'Tavuk göğsü'], ['balik', 'Balık'], ['et', 'Kırmızı et'], ['karb', 'Bulgur / kurubaklagil'], ['salata', 'Salata']];
const p2 = (n: number) => (n < 10 ? '0' : '') + n;
const gunK = (d: Date) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const gi = (d: Date) => (d.getDay() + 6) % 7;
/** Madde adından kategori ön seçimi (masaüstü YM.tahmin / Menü Planlayıcı MP.GRUP ile aynı) */
function katTahmin(ad: string): MarketKat {
  if (/Tavuk|Kıyma|Kuşbaşı|Somon|Levrek|Ton balığı|bonfile|Sucuk/.test(ad)) return 'et';
  if (/Yumurta|Yoğurt|Peynir|Kaşar|Süt|Tereyağı|Krema/.test(ad)) return 'sut';
  if (/Domates|Biber|Kabak|Mantar|Avokado|Muz|Patlıcan|Patates|Havuç|Soğan|Sarımsak|Ispanak|Marul|Roka|Salatalık|Limon|Elma|Mandalina|Maydanoz|Dereotu|Taze fasulye/.test(ad)) return 'sebze';
  if (/Yulaf|Bulgur|Pirinç|Makarna|Şehriye|Mercimek|mercimek|Nohut|Kuru fasulye|Kinoa|Un|Ceviz|Badem|Mısır/.test(ad)) return 'temel';
  return /Ekmek|Yağ|Tuz|Şeker|Salça|Sirke|Baharat|Çay|Kahve|Pirinç|Bulgur|Makarna|Un\b/i.test(ad) ? 'temel' : 'diger';
}
function Cip({ yazi, on, bas, renk }: { yazi: string; on: boolean; bas: () => void; renk?: string }) {
  return <Pressable onPress={bas} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ minHeight: 44, paddingHorizontal: 11, borderRadius: 17, justifyContent: 'center', backgroundColor: on ? saydam(renk || R.ana, 0.2) : R.ic, borderWidth: 1, borderColor: on ? renk || R.ana : 'transparent' }}><Text style={{ color: on ? R.yazi : R.yazi2, fontSize: 12.5, fontWeight: on ? '700' : '500' }}>{yazi}</Text></Pressable>;
}
function Menu({ o }: { o: Ozet }) {
  const [gor, setGor] = useState<'hafta' | 'ay' | 'market'>('hafta');
  return (
    <>
      <Bolumler secenek={[['hafta', 'Hafta'], ['ay', 'Ay'], ['market', 'Market']]} deger={gor} sec={setGor} />
      {gor === 'hafta' ? <MenuHafta o={o} /> : gor === 'ay' ? <MenuAy o={o} /> : <MenuMarket o={o} />}
    </>
  );
}
function MenuAy({ o }: { o: Ozet }) {
  const menu = o.aile?.menu || {}, b = o.aile?.beslenme, seker = o.aile?.seker || {}, t = new Date();
  const [ay, setAy] = useState(0);
  const [duz, setDuz] = useState<null | { k: string; v: string }>(null);
  const bas = new Date(t.getFullYear(), t.getMonth() + ay, 1), son = new Date(bas.getFullYear(), bas.getMonth() + 1, 0).getDate(), bg = gunK(t);
  const sin = gunK(new Date(Date.now() - 30 * 864e5)), sk = Object.keys(seker).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= sin && seker[k] > 0), ort = sk.length ? Math.round(sk.reduce((x, k) => x + seker[k], 0) / sk.length) : null;
  const yaz = () => { if (duz && gonder('menu_yaz', { k: duz.k, v: duz.v.trim() })) setDuz(null); };
  const gunler = Array.from({ length: son }, (_, i) => new Date(bas.getFullYear(), bas.getMonth(), i + 1));
  const dd = duz ? new Date(+duz.k.slice(0, 4), +duz.k.slice(5, 7) - 1, +duz.k.slice(8, 10)) : null;
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: R.yazi, fontSize: 16, fontWeight: '700' }}>{AY[bas.getMonth()]} {bas.getFullYear()}</Text>
        <Dugme yazi="‹" tur="ikinci" onPress={() => setAy(ay - 1)} /><Dugme yazi="›" tur="ikinci" onPress={() => setAy(ay + 1)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1, padding: 10, borderRadius: 14, backgroundColor: 'rgba(255,176,32,0.10)', borderWidth: 1, borderColor: 'rgba(255,176,32,0.3)' }}><Text style={[s.sub, { fontSize: 12 }]}>Sabah şekeri ort. (30 gün)</Text><Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{ort != null ? ort + ' mg/dL' : '— mg/dL'}</Text></View>
        <View style={{ flex: 1, padding: 10, borderRadius: 14, backgroundColor: 'rgba(106,167,255,0.10)', borderWidth: 1, borderColor: 'rgba(106,167,255,0.35)' }}><Text style={[s.sub, { fontSize: 12 }]}>Su hedefi</Text><Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{b?.su ? b.su.toLocaleString('tr-TR') + ' L / gün' : '— L'}</Text></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, paddingLeft: 50 }}><Text style={[s.sub, { flex: 1, fontSize: 12 }]}>İşyeri öğle</Text><Text style={[s.sub, { flex: 1, fontSize: 12 }]}>Akşam</Text></View>
      <View style={{ gap: 4 }}>
        {gunler.map((d) => { const k0 = gunK(d), bu = k0 === bg; return (
          <View key={k0} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 44 }}><Text style={{ color: bu ? R.ana2 : R.yazi, fontSize: 14, fontWeight: '700' }}>{d.getDate()}</Text><Text style={{ color: R.yazi2, fontSize: 12 }}>{GUN[gi(d)]}</Text></View>
            {(['ogle', 'aksam'] as const).map((og) => { const k = k0 + '-' + og, v = menu[k], sab = menu[gi(d) + '-' + og]; return (
              <Pressable key={og} onPress={() => setDuz({ k, v: v || '' })} accessibilityRole="button" accessibilityLabel={d.getDate() + ' ' + AY[d.getMonth()] + ' ' + (og === 'ogle' ? 'öğle' : 'akşam') + ': ' + (v || 'boş')}
                style={({ pressed }) => ({ flex: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 9, borderRadius: 11, backgroundColor: v ? 'rgba(253,164,175,0.10)' : R.ic, borderWidth: 1, borderColor: bu ? saydam(R.ana, 0.45) : 'transparent', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                <Text numberOfLines={2} style={{ color: v ? R.yazi : R.solukk, fontSize: 12.5, fontStyle: !v && sab ? 'italic' : 'normal' }}>{v || sab || '—'}</Text>
              </Pressable>); })}
          </View>); })}
      </View>
      <Text style={[s.sub, { fontSize: 12 }]}>Boş günde haftalık menü soluk görünür; güne dokunup yaz.</Text>
      <View style={{ gap: 8, padding: 12, borderRadius: 16, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }}>
        <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>Beslenme notları</Text>
        {!!b?.not && <Text style={{ color: R.yazi2, fontSize: 13 }}>{b.not}</Text>}
        <Text style={[s.sub, { fontSize: 12 }]}>Akşam dikkat maddeleri</Text>
        {b?.dikkat?.length ? b.dikkat.map((x, i) => <Text key={i} style={{ color: R.yazi, fontSize: 13 }}>✓  {x}</Text>) : <Text style={s.soluk}>Madde eklenmedi.</Text>}
        <Text style={[s.sub, { fontSize: 12 }]}>Tabak düzeni (akşam)</Text>
        <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden' }}><View style={{ flex: 2, backgroundColor: '#3ecf5a' }} /><View style={{ flex: 1, backgroundColor: '#ff5b37' }} /><View style={{ flex: 1, backgroundColor: '#ffb020' }} /></View>
        <Text style={{ color: R.yazi2, fontSize: 12 }}>%50 sebze · %25 protein · %25 karbonhidrat</Text>
        <Text style={[s.sub, { fontSize: 12 }]}>Porsiyon önerisi</Text>
        {POR.map(([k, ad]) => <View key={k} style={{ flexDirection: 'row' }}><Text style={{ flex: 1, color: R.yazi2, fontSize: 13 }}>{ad}</Text><Text style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>{b?.por?.[k] || '—'}</Text></View>)}
        <Text style={[s.sub, { fontSize: 12 }]}>Notlar masaüstünde (Ailem › Menü & Market › Aylık menü) düzenlenir.</Text>
      </View>
      <AltPencere acik={!!duz} kapat={() => setDuz(null)}>
        {duz && dd && <View style={{ gap: 12 }}>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{dd.getDate()} {AY[dd.getMonth()]} {GUN_TAM[gi(dd)]} · {duz.k.endsWith('ogle') ? 'İşyeri öğle' : 'Akşam'}</Text>
          <Alan et="Yemek" v={duz.v} d={(v) => setDuz({ ...duz, v })} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!!menu[duz.k] && <Dugme yazi="Boşalt" tur="tehlike" onPress={() => { if (gonder('menu_yaz', { k: duz.k, v: '' })) setDuz(null); }} />}
            <Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setDuz(null)} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={yaz} stil={{ flex: 1 }} />
          </View>
        </View>}
      </AltPencere>
    </>
  );
}
function MenuMarket({ o }: { o: Ozet }) {
  const menu = o.aile?.menu || {}, market = o.aile?.market || [], t = new Date();
  const [hf, setHf] = useState(0);
  const [sec, setSec] = useState(gi(t));
  const [ad, setAd] = useState(''), [mk, setMk] = useState(''), [kat, setKat] = useState<MarketKat | null>(null);
  const pz = new Date(t.getFullYear(), t.getMonth(), t.getDate() - gi(t) + hf * 7), L = Array.from({ length: 7 }, (_, i) => new Date(pz.getFullYear(), pz.getMonth(), pz.getDate() + i)), ks = L.map(gunK);
  const k = ks[sec], H = market.filter((m) => m.gun && ks.includes(m.gun)), gunsuz = market.filter((m) => !m.gun), G = H.filter((m) => m.gun === k), kalan = G.filter((m) => !m.al).length, ak = menu[k + '-aksam'], bg = gunK(t);
  const kt = kat || (ad.trim() ? katTahmin(ad) : 'diger');
  const ekle = () => { const a = ad.trim(); if (!a) return; const v: any = { id: 'mk' + uid(), ad: a.slice(0, 60), gun: k, kat: kt }; if (mk.trim()) v.mk = mk.trim().slice(0, 20); if (!gonder('market_ekle', v)) return; setAd(''); setMk(''); setKat(null); };
  const grup = (kk: MarketKat) => { const g: Record<string, MarketMadde[]> = {}; H.forEach((m) => { if ((m.kat || katTahmin(m.ad)) !== kk) return; const x = m.ad.toLocaleLowerCase('tr'); (g[x] = g[x] || []).push(m); }); return Object.keys(g).sort((x, y) => x.localeCompare(y, 'tr')).map((x) => g[x]); };
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: R.yazi, fontSize: 15, fontWeight: '700' }}>{L[0].getDate()} {AY[L[0].getMonth()].slice(0, 3)} – {L[6].getDate()} {AY[L[6].getMonth()].slice(0, 3)}</Text>
        <Dugme yazi="‹" tur="ikinci" onPress={() => setHf(hf - 1)} /><Dugme yazi="›" tur="ikinci" onPress={() => setHf(hf + 1)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {L.map((d, i) => { const on = i === sec, bu = ks[i] === bg; return (
          <Pressable key={i} onPress={() => setSec(i)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={d.getDate() + ' ' + AY[d.getMonth()] + ' ' + GUN_TAM[i]}
            style={{ flex: 1, minHeight: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? R.ana : R.ic, borderWidth: 1, borderColor: bu && !on ? saydam(R.ana, 0.5) : 'transparent' }}>
            <Text style={{ color: on ? '#fff' : R.yazi, fontSize: 15, fontWeight: '700' }}>{d.getDate()}</Text><Text style={{ color: on ? '#fff' : R.yazi2, fontSize: 12 }}>{GUN[i]}</Text>
          </Pressable>); })}
      </View>
      <View style={{ gap: 8, padding: 12, borderRadius: 16, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }}>
        <Text style={[s.sub, { fontSize: 12 }]}>Akşam yemeği</Text>
        <Text style={{ color: ak ? R.yazi : R.solukk, fontSize: 14 }}>{ak || 'Menü girilmedi'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={[s.sub, { flex: 1 }]}>{GUN_TAM[sec]} market listesi</Text><Hap yazi={kalan + ' kaldı'} t={kalan ? 'o' : 'n'} /></View>
        {G.length ? G.map((m) => <Isaret key={m.id} ad={m.ad} alt={m.mk} on={m.al} degis={() => gonder('market_tik', { id: m.id, al: m.al ? 0 : 1 })} />) : <Text style={s.soluk}>Bu güne madde yok.</Text>}
        <View style={[s.giris, { paddingVertical: 4 }]}><TextInput value={ad} onChangeText={setAd} placeholder="Madde ekle" placeholderTextColor={R.solukk} maxLength={60} accessibilityLabel="Market maddesi" style={[s.girisY, { paddingVertical: 8 }]} /></View>
        <View style={[s.giris, { paddingVertical: 4 }]}><TextInput value={mk} onChangeText={setMk} placeholder="Miktar (isteğe bağlı)" placeholderTextColor={R.solukk} maxLength={20} accessibilityLabel="Miktar" style={[s.girisY, { paddingVertical: 8 }]} /></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{KAT.map(([kk, y, r]) => <Cip key={kk} yazi={y} on={kt === kk} renk={r} bas={() => setKat(kk)} />)}</View>
        <Dugme yazi="Ekle" ikon="arti" onPress={ekle} />
      </View>
      <Text style={s.sub}>Haftalık toplu liste</Text>
      {KAT.map(([kk, y, r]) => { const g = grup(kk); return (
        <View key={kk} style={{ gap: 6, padding: 10, borderRadius: 14, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi, borderLeftWidth: 3, borderLeftColor: r }}>
          <View style={{ flexDirection: 'row' }}><Text style={{ flex: 1, color: R.yazi, fontSize: 13.5, fontWeight: '700' }}>{y}</Text><Text style={s.sub}>{g.length ? g.length + ' madde' : '—'}</Text></View>
          {g.map((X) => { const al = X.every((m) => m.al), mks = X.map((m) => m.mk).filter(Boolean).join(', ');
            return <Isaret key={X[0].id} ad={X[0].ad + (X.length > 1 ? ' ×' + X.length : '')} alt={mks || undefined} on={al} degis={() => X.forEach((m) => gonder('market_tik', { id: m.id, al: al ? 0 : 1 }))} />; })}
        </View>); })}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={[s.sub, { flex: 1 }]}>Güne bağlı olmayan liste</Text><Hap yazi={gunsuz.filter((m) => !m.al).length + ' kaldı'} t={gunsuz.some((m) => !m.al) ? 'o' : 'n'} /></View>
      {gunsuz.length ? gunsuz.map((m) => <Isaret key={m.id} ad={m.ad} alt={m.mk} on={m.al} degis={() => gonder('market_tik', { id: m.id, al: m.al ? 0 : 1 })} />) : <Text style={s.soluk}>Güne bağlı olmayan madde yok.</Text>}
      <Ekle ph="Güne bağlamadan ekle (ör. Süt)" et="Günsüz market maddesi" ekle={(t) => gonder('market_ekle', { id: 'mk' + uid(), ad: t })} />
      {market.some((m) => m.al) && <Dugme yazi="Alınanları kaldır" tur="ikinci" onPress={() => gonder('market_temizle', {})} />}
    </>
  );
}

// ---------- Satın Alma ----------
const KARAR: Record<Oneri['karar'], [string, 'g' | 'o' | 'n' | 'r']> = { bekliyor: ['Karar bekliyor', 'n'], onay: ['Onaylandı', 'g'], ertele: ['Ertelendi', 'o'], red: ['Reddedildi', 'r'] };
function SatinAlma({ o }: { o: Ozet }) {
  const L = [...(o.aile?.oneri || [])].sort((a, b) => (a.karar === 'bekliyor' ? 0 : 1) - (b.karar === 'bekliyor' ? 0 : 1) || b.ts - a.ts);
  const [form, setForm] = useState(false), [ad, setAd] = useState(''), [fiyat, setFiyat] = useState(''), [alt, setAlt] = useState('');
  const kaydet = () => { if (!ad.trim()) return; if (!gonder('oneri_ekle', { id: 'on' + uid(), ad: ad.trim(), fiyat: fiyat.trim(), alt: alt.trim() })) return; setAd(''); setFiyat(''); setAlt(''); setForm(false); };
  return (
    <>
      {L.length ? L.map((x) => (
        <View key={x.id} style={{ gap: 8, padding: 12, borderRadius: 16, backgroundColor: R.ic }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '600' }}>{x.ad}</Text>{!!x.fiyat && <Text style={s.sub}>{x.fiyat}</Text>}</View>
            <Hap yazi={KARAR[x.karar][0]} t={KARAR[x.karar][1]} />
          </View>
          {!!x.alt && <Text style={{ color: rk('#d2d2d7'), fontSize: 12.5, lineHeight: 18 }}>Not: {x.alt}</Text>}
          {!!x.otto && <Text style={{ color: rk('#d2d2d7'), fontSize: 12.5, lineHeight: 18 }}>Görüş: {x.otto}</Text>}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(['onay', 'ertele', 'red'] as const).map((k) => <Dugme key={k} yazi={k === 'onay' ? 'Onayla' : k === 'ertele' ? 'Ertele' : 'Reddet'} tur={k === 'onay' && x.karar !== 'onay' ? 'ana' : 'ikinci'} kapali={x.karar === k} stil={{ flex: 1, minHeight: 44, paddingHorizontal: 6 }} onPress={() => gonder('oneri_karar', { id: x.id, karar: k })} />)}
          </View>
        </View>
      )) : <Bos yazi="Henüz öneri yok. Almak istediğin bir şeyi kaydet; onayla, ertele ya da reddet." ikon="ara" />}
      {form ? <View style={{ gap: 8 }}>
        <Alan et="Ürün" v={ad} d={setAd} ph="ör. Robot süpürge" />
        <Alan et="Fiyat" v={fiyat} d={setFiyat} ph="ör. 15.000 ₺" />
        <Alan et="Not" v={alt} d={setAlt} ph="isteğe bağlı" />
        <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setForm(false)} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={kaydet} kapali={!ad.trim()} stil={{ flex: 1 }} /></View>
      </View> : <Dugme yazi="Öneri ekle" ikon="arti" tur="ikinci" onPress={() => setForm(true)} />}
    </>
  );
}

// ---------- Ev İşleri ----------
function EvIsleri({ o }: { o: Ozet }) {
  const L = o.aile?.ev || [], kalan = L.filter((m) => !m.bitti).length, [kim, setKim] = useState<'Ortak' | 'Çağlar' | 'Kübra'>('Ortak');
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={[s.sub, { flex: 1 }]}>Yapılacaklar</Text><Hap yazi={kalan + ' açık'} t={kalan ? 'o' : 'g'} /></View>
      {L.length ? L.map((m) => <Isaret key={m.id} ad={m.ad} alt={m.kim} on={m.bitti} degis={() => gonder('ev_tik', { id: m.id, bitti: m.bitti ? 0 : 1 })} />) : <Text style={s.soluk}>Yapılacak yok. Aşağıdan ev işi ekle.</Text>}
      <Text style={s.sub}>Kim yapacak?</Text>
      <Secim l={['Ortak', 'Çağlar', 'Kübra']} v={kim} d={setKim} />
      <Ekle ph="Yeni ev işi (ör. Çamaşır)" et="Ev işi" ekle={(t) => gonder('ev_ekle', { id: 'ev' + uid(), ad: t, kim })} />
      {L.some((m) => m.bitti) && <Dugme yazi="Bitenleri kaldır" tur="ikinci" onPress={() => gonder('ev_temizle', {})} />}
    </>
  );
}

const PANEL: Record<string, (p: { o: Ozet }) => ReactElement> = { saglik: Saglik, market: Menu, satinalma: SatinAlma, evisleri: EvIsleri };
/** Seçili sayfanın içerik kartı (başlık sayfanın başlığında) */
export function KatPanel({ id }: { id: string }) {
  const o = useGorunum(), Govde = PANEL[id];
  return Govde ? <View style={[s.cam, { gap: 12 }]}><Govde o={o} /></View> : null;
}
