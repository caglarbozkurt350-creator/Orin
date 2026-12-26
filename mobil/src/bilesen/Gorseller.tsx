// 0.9.153 · İş Günleri › Görseller (telefon, salt okunur; tasarım P124/P125). Masaüstü: renderer/js/orv-sayfa-b.js OB.gorseller.
// Telefona yalnız dosya adı ve klasör gelir: küçük resim yok, dosyalar bilgisayarda açılır.
import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Bos } from '@/bilesen/formlar';
import { Dugme, Ikon, s } from '@/bilesen/ortak';
import { TamSayfa, useTam } from '@/bilesen/TamSayfa';
import { R } from '@/lib/tema';

type Gorsel = { name: string; klasor?: string };
type Proje = { kod: string; ad: string; gorsel: Gorsel[] };
const trl = (x: unknown) => String(x ?? '').toLocaleLowerCase('tr');
const kacis = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tamAd = (x: Gorsel) => (x.klasor ? x.klasor + ' / ' : '') + x.name;
const bilgisayarda = (x: Gorsel) => Alert.alert(tamAd(x), 'Bilgisayarda açılır.');

/** Proje koduyla başlayan dosyalar o projeye aittir (masaüstündeki imgsFor) */
function esle(PR: any, items: Gorsel[]) {
  const gorulen = new Set<string>(), projeler: Proje[] = [], eslenen = new Set<Gorsel>();
  Object.keys(PR || {}).forEach((ay) => (Array.isArray(PR[ay]) ? PR[ay] : []).forEach((p: any) => {
    const kod = String(p?.[0] || '');
    if (!kod || gorulen.has(kod)) return;
    gorulen.add(kod);
    const re = new RegExp('^' + kacis(kod) + '(?![0-9]|\\.[0-9])', 'i');
    const g = items.filter((x) => re.test(x.name));
    g.forEach((x) => eslenen.add(x));
    projeler.push({ kod, ad: String(p[1] || ''), gorsel: g });
  }));
  return { projeler, diger: items.filter((x) => !eslenen.has(x)) };
}

function Karo({ baslik, alt, onPress }: { baslik: string; alt: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ width: '47%', flexGrow: 1, maxWidth: '50%', minWidth: 0, gap: 4 }}>
      <View style={{ aspectRatio: 4 / 3, borderRadius: 14, backgroundColor: R.ic, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="gorsel" boy={28} renk={R.soluk} /></View>
      <Text numberOfLines={2} style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>{baslik}</Text>
      <Text numberOfLines={2} style={s.sub}>{alt}</Text>
    </Pressable>
  );
}
const Izgara = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>;

export function GorsellerSayfa() {
  const t = useTam();
  const [q, setQ] = useState(''), [secili, setSecili] = useState(''), [tum, setTum] = useState(false);
  const liste = t.ek['images:list'], PR = t.st?.PR;
  const items = useMemo<Gorsel[]>(() => (Array.isArray(liste?.items) ? liste.items.filter((x: any) => x && typeof x.name === 'string') : []), [liste]);
  const { projeler, diger } = useMemo(() => esle(PR, items), [PR, items]);
  const ara = trl(q.trim());
  const P = projeler.filter((p) => (ara ? trl(p.kod).includes(ara) || trl(p.ad).includes(ara) || p.gorsel.some((x) => trl(x.name).includes(ara)) : p.gorsel.length > 0))
    .sort((a, b) => b.gorsel.length - a.gorsel.length);
  const D = diger.filter((x) => !ara || trl(x.name).includes(ara) || trl(x.klasor).includes(ara));
  const detay = secili ? projeler.find((p) => p.kod === secili) : undefined;
  return (
    <TamSayfa t={t} grup="İş Günleri" ad="Görseller" alt={liste ? items.length + ' görsel · dosyalar bilgisayarda' : 'Dosyalar bilgisayarda'}>
      {!liste ? (
        <View style={s.kart}><Bos ikon="gorsel" yazi={'Görsel listesi yok.\nKlasör bilgisayarda seçilir; dosya adı proje koduyla başlamalıdır.'} /></View>
      ) : detay ? (
        <View style={[s.kart, { gap: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Pressable onPress={() => setSecili('')} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: R.vurgu, fontSize: 14, fontWeight: '600' }}>‹ Tüm projeler</Text></Pressable>
            <Text style={s.sub}>{detay.gorsel.length} görsel</Text>
          </View>
          <Text style={s.ct}>{detay.kod}{detay.ad ? ' · ' + detay.ad : ''}</Text>
          {detay.gorsel.length ? (
            <Izgara>{detay.gorsel.map((x, i) => <Karo key={i} baslik={tamAd(x)} alt="Bilgisayarda" onPress={() => bilgisayarda(x)} />)}</Izgara>
          ) : <Bos ikon="gorsel" yazi={'Bu proje için görsel bulunamadı.\nDosya adını proje koduyla başlat.'} />}
        </View>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <View style={[s.giris, { flex: 1, minWidth: 0 }]}>
              <Text style={s.girisEt}>Ara</Text>
              <TextInput value={q} onChangeText={setQ} autoCorrect={false} placeholder="Proje kodu ya da dosya adı" placeholderTextColor={R.soluk} accessibilityLabel="Proje kodu ya da dosya adıyla ara" style={s.girisY} />
            </View>
            <Dugme yazi="Yenile" tur="ikinci" onPress={t.yenile} />
          </View>
          {P.length > 0 ? (
            <View style={[s.kart, { gap: 12 }]}>
              <Text style={s.ct}>Projeler</Text>
              <Izgara>{P.map((p) => <Karo key={p.kod} baslik={p.kod + (p.gorsel.length ? ' · ' + p.gorsel.length + ' görsel' : '')} alt={p.ad} onPress={() => setSecili(p.kod)} />)}</Izgara>
            </View>
          ) : ara ? <View style={s.kart}><Bos ikon="ara" yazi={'Eşleşen proje yok.\nKodu kontrol et.'} /></View>
            : <Text style={[s.sub, { paddingHorizontal: 4 }]}>Adı proje koduyla başlayan görsel yok.</Text>}
          <View style={s.kart}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
              <Text style={[s.ct, { flexShrink: 1 }]}>Klasördeki diğer görseller</Text>
              <Text style={s.sub}>{D.length} görsel</Text>
            </View>
            {(tum ? D : D.slice(0, 48)).map((x, i) => (
              <Pressable key={i} onPress={() => bilgisayarda(x)} accessibilityRole="button" style={s.satir}>
                <Ikon ad="gorsel" boy={18} renk={R.soluk} />
                <Text numberOfLines={2} style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{tamAd(x)}</Text>
              </Pressable>
            ))}
            {!D.length && <Bos ikon="gorsel" yazi={ara ? 'Aramaya uyan görsel yok.' : 'Başka görsel yok.'} />}
            {!tum && D.length > 48 && <Dugme yazi={'Tümünü göster (' + D.length + ')'} tur="ikinci" onPress={() => setTum(true)} stil={{ marginTop: 8 }} />}
            <Text style={[s.sub, { marginTop: 8 }]}>Küçük resim telefona gelmez; dosyalar bilgisayarda açılır.</Text>
          </View>
        </>
      )}
      <Text style={[s.sub, { textAlign: 'center' }]}>Yalnız Çağlar’ın telefonunda; eşin telefonunda bu sayfa yok.</Text>
    </TamSayfa>
  );
}
