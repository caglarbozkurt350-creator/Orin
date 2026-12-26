// Menü & Market › Menü (onaylı tasarım P50, P60): Bugün, Yarın, Bu hafta; "Ay görünümü ve haftalık şablon"; Tariflerim; Beslenme notları.
// Haftalık şablon ("0..6-öğün") ile tarihli gün ("YYYY-AA-GG-öğün") ayrı kayıtlardır. Boş günde şablon soluk görünür.
// Beslenme notu eş ekranında yok; eşte toplu boşaltma da yok.
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { AltPencere } from '@/bilesen/formlar';
import { Bag, GecisSatiri, Girdi, gonder, gonderHepsi, GUN, GUN_TAM, gunUzun, Kutu, useMarketVeri } from '@/bilesen/MarketOrtak';
import { MarketeEkle } from '@/bilesen/Tarifler';
import { Bolumler, Dugme, s } from '@/bilesen/ortak';
import { ekGun, gunK, gunTarih, haftaGunu, tarifAdla } from '@/lib/market';
import { kaldirErtele, marketKoy } from '@/lib/marketUi';
import { R, saydam } from '@/lib/tema';
import { AY } from '@/lib/zaman';

const POR: [string, string][] = [['tavuk', 'Tavuk göğsü'], ['balik', 'Balık'], ['et', 'Kırmızı et'], ['karb', 'Bulgur / kurubaklagil'], ['salata', 'Salata']];
const OG = ['ogle', 'aksam'] as const;
const OG_AD = { ogle: 'Öğle', aksam: 'Akşam' };
const kart = () => ({ borderRadius: 18, padding: 14, gap: 4, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }) as const;

/** Menü (beklemedeki boşaltmalar gizli) ve gün/öğün değeri: tarihli kayıt, yoksa şablon (soluk) */
function useMenu() {
  const V = useMarketVeri(), ham = V.o.aile?.menu || {};
  const menu: Record<string, string> = Object.fromEntries(Object.entries(ham).filter(([k]) => !V.U.gizli[k]));
  const ogun = (k: string, og: string) => { const v = menu[k + '-' + og]; return v ? { v, s: '' } : { v: '', s: menu[haftaGunu(k) + '-' + og] || '' }; };
  return { ...V, menu, ogun };
}
type Duz = { k: string; v: string; baslik: string };
function useDuzenle(menu: Record<string, string>) {
  const [duz, setDuz] = useState<Duz | null>(null);
  const ac = (k: string, baslik: string) => setDuz({ k, v: menu[k] || '', baslik });
  const pencere = (
    <AltPencere acik={!!duz} kapat={() => setDuz(null)}>
      {duz && <View style={{ gap: 12 }}>
        <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{duz.baslik}</Text>
        <Girdi v={duz.v} d={(v) => setDuz({ ...duz, v })} et="Yemek" ph="ör. Mercimek çorbası" en={60} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {!!menu[duz.k] && <Dugme yazi="Boşalt" tur="tehlike" onPress={() => { const k = duz.k; setDuz(null); kaldirErtele('1 öğün boşaltıldı', [k], () => { gonder('menu_yaz', { k, v: '' }); }); }} />}
          <Dugme yazi="Vazgeç" tur="ikinci" onPress={() => setDuz(null)} stil={{ flex: 1 }} />
          <Dugme yazi="Kaydet" onPress={() => { if (gonder('menu_yaz', { k: duz.k, v: duz.v.trim() })) setDuz(null); }} stil={{ flex: 1 }} />
        </View>
      </View>}
    </AltPencere>
  );
  return { ac, pencere };
}
/** Tek öğün kutusu */
function Ogun({ v, sab, etiket, on, bas }: { v: string; sab: string; etiket?: string; on: string; bas: () => void }) {
  return (
    <Pressable onPress={bas} accessibilityRole="button" accessibilityLabel={on + ': ' + (v || sab || 'boş')} style={{ flex: 1, minWidth: 0, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 }}>
      {!!etiket && <Text style={[s.sub, { width: 46 }]}>{etiket}</Text>}
      <Text numberOfLines={2} style={{ flex: 1, color: v ? R.yazi : R.solukk, fontSize: etiket ? 15 : 13, fontStyle: !v && sab ? 'italic' : 'normal' }}>{v || sab || (etiket ? 'Yemek ekle' : '+')}</Text>
    </Pressable>
  );
}

export function MenuAna() {
  const { o, es, menu, ogun } = useMenu(), D = useDuzenle(menu);
  const [bes, setBes] = useState(false), [ekle, setEkle] = useState('');
  const bugun = gunK(new Date()), T = o.aile?.tarifler, b = o.aile?.beslenme, seker = o.aile?.seker || {};
  const sin = gunK(new Date(Date.now() - 30 * 864e5)), sk = Object.keys(seker).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && k >= sin && seker[k] > 0), ort = sk.length ? Math.round(sk.reduce((x, k) => x + seker[k], 0) / sk.length) : null;
  const gunKart = (k: string, baslik: string) => {
    const d = gunTarih(k), R2 = OG.map((og) => { const x = ogun(k, og); return tarifAdla(T, x.v || x.s); }).filter(Boolean);
    return (
      <View style={kart()}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}><Text style={{ flex: 1, color: R.yazi, fontSize: 16, fontWeight: '700' }}>{baslik}</Text><Text style={s.sub}>{d.getDate()} {AY[d.getMonth()].slice(0, 3)} · {GUN[haftaGunu(k)]}</Text></View>
        {OG.map((og) => { const x = ogun(k, og); return <View key={og} style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: R.ic }}><Ogun v={x.v} sab={x.s} etiket={OG_AD[og]} on={baslik + ' ' + OG_AD[og]} bas={() => D.ac(k + '-' + og, gunUzun(k) + ' · ' + OG_AD[og])} /></View>; })}
        {R2.map((r) => <Bag key={r!.id} yazi={(R2.length > 1 ? r!.ad + ': ' : '') + 'Malzemesini markete ekle'} bas={() => setEkle(r!.id)} />)}
      </View>
    );
  };
  return (
    <View style={{ gap: 10 }}>
      {gunKart(bugun, 'Bugün')}
      {gunKart(ekGun(bugun, 1), 'Yarın')}
      <View style={kart()}>
        <Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>Bu hafta</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ width: 46 }} /><Text style={[s.sub, { flex: 1 }]}>Öğle</Text><Text style={[s.sub, { flex: 1 }]}>Akşam</Text></View>
        {[2, 3, 4, 5, 6].map((i) => { const k = ekGun(bugun, i); return (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: R.ic }}>
            <Text style={[s.sub, { width: 46 }]}>{GUN[haftaGunu(k)]} {gunTarih(k).getDate()}</Text>
            {OG.map((og) => { const x = ogun(k, og); return <Ogun key={og} v={x.v} sab={x.s} on={gunUzun(k) + ' ' + OG_AD[og]} bas={() => D.ac(k + '-' + og, gunUzun(k) + ' · ' + OG_AD[og])} />; })}
          </View>); })}
      </View>
      <Dugme yazi="Ay görünümü ve haftalık şablon" ikon="gun" tur="ikinci" onPress={() => marketKoy({ gor: 'ay' })} />
      <View style={[kart(), { paddingVertical: 2, gap: 0 }]}>
        <GecisSatiri yazi={'Tariflerim' + (T ? ' (' + T.length + ')' : '')} bas={() => marketKoy({ gor: 'tarif', tarif: '' })} />
        {!es && <View style={{ borderTopWidth: 1, borderTopColor: R.ic }}><GecisSatiri yazi="Menü Planlayıcı" alt="7 günlük menü ve alışveriş listesi" bas={() => marketKoy({ gor: 'plan' })} /></View>}
      </View>
      {!es && (
        <View style={[kart(), { paddingVertical: 2 }]}>
          <GecisSatiri yazi="Beslenme notları" acik={bes} bas={() => setBes(!bes)} />
          {bes && <View style={{ gap: 8, paddingBottom: 12 }}>
            <Text style={s.sub}>Sabah şekeri ort. (30 gün): <Text style={{ color: R.yazi, fontWeight: '700' }}>{ort != null ? ort + ' mg/dL' : '— mg/dL'}</Text></Text>
            <Text style={s.sub}>Su hedefi: <Text style={{ color: R.yazi, fontWeight: '700' }}>{b?.su ? b.su.toLocaleString('tr-TR') + ' L / gün' : '— L'}</Text></Text>
            {!!b?.not && <Text style={{ color: R.yazi2, fontSize: 13 }}>{b.not}</Text>}
            <Text style={s.sub}>Akşam dikkat maddeleri</Text>
            {b?.dikkat?.length ? b.dikkat.map((x, i) => <Text key={i} style={{ color: R.yazi, fontSize: 13 }}>✓  {x}</Text>) : <Text style={s.soluk}>Madde eklenmedi.</Text>}
            <Text style={s.sub}>Tabak düzeni (akşam): %50 sebze · %25 protein · %25 karbonhidrat</Text>
            <Text style={s.sub}>Porsiyon önerisi</Text>
            {POR.map(([k, ad]) => <View key={k} style={{ flexDirection: 'row', gap: 8 }}><Text style={{ flex: 1, color: R.yazi2, fontSize: 13 }}>{ad}</Text><Text style={{ color: R.yazi, fontSize: 13, fontWeight: '600' }}>{b?.por?.[k] || '—'}</Text></View>)}
            <Text style={s.sub}>Notlar bilgisayarda düzenlenir.</Text>
          </View>}
        </View>
      )}
      {D.pencere}
      <MarketeEkle id={ekle} kapat={() => setEkle('')} />
    </View>
  );
}

export function AyGorunumu() {
  const { menu, ogun } = useMenu(), D = useDuzenle(menu);
  const [tab, setTab] = useState<'ay' | 'sablon'>('ay'), [ay, setAy] = useState(0);
  const t = new Date(), bas = new Date(t.getFullYear(), t.getMonth() + ay, 1), son = new Date(bas.getFullYear(), bas.getMonth() + 1, 0).getDate(), bugun = gunK(t);
  const satir = (anahtar: string, etiket: React.ReactNode, kutular: React.ReactNode, on?: boolean) => (
    <View key={anahtar} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: R.ic, backgroundColor: on ? saydam(R.ana, 0.08) : undefined }}>
      <View style={{ width: 46 }}>{etiket}</View>{kutular}
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <Bag yazi="‹ Menü" bas={() => marketKoy({ gor: '' })} />
      <Bolumler secenek={[['ay', 'Ay'], ['sablon', 'Haftalık şablon']]} deger={tab} sec={setTab} />
      {tab === 'ay' && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: R.yazi, fontSize: 16, fontWeight: '700' }}>{AY[bas.getMonth()]} {bas.getFullYear()}</Text>
        <Dugme yazi="‹" tur="ikinci" onPress={() => setAy(ay - 1)} /><Dugme yazi="›" tur="ikinci" onPress={() => setAy(ay + 1)} />
      </View>}
      <View style={kart()}>
        <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ width: 46 }} /><Text style={[s.sub, { flex: 1 }]}>Öğle</Text><Text style={[s.sub, { flex: 1 }]}>Akşam</Text></View>
        {tab === 'ay' ? Array.from({ length: son }, (_, i) => {
          const k = gunK(new Date(bas.getFullYear(), bas.getMonth(), i + 1));
          return satir(k, <><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{i + 1}</Text><Text style={s.sub}>{GUN[haftaGunu(k)]}</Text></>,
            OG.map((og) => { const x = ogun(k, og); return <Ogun key={og} v={x.v} sab={x.s} on={gunUzun(k) + ' ' + OG_AD[og]} bas={() => D.ac(k + '-' + og, gunUzun(k) + ' · ' + OG_AD[og])} />; }), k === bugun);
        }) : GUN.map((g, i) => satir(g, <Text style={{ color: R.yazi, fontSize: 13, fontWeight: '700' }}>{g}</Text>,
          OG.map((og) => <Ogun key={og} v={menu[i + '-' + og] || ''} sab="" on={GUN_TAM[i] + ' ' + OG_AD[og] + ' şablonu'} bas={() => D.ac(i + '-' + og, GUN_TAM[i] + ' · ' + OG_AD[og] + ' şablonu')} />)))}
      </View>
      {tab === 'ay' && <Text style={s.sub}>Boş günde haftalık şablon soluk görünür.</Text>}
      {D.pencere}
    </View>
  );
}

/** Toplu seçim: bugünden 7 gün; boşalt ya da sonraki haftaya kopyala (yalnız Çağlar) */
export function MenuSecim() {
  const { U, es, menu, ogun } = useMenu(), bugun = gunK(new Date()), gunler = Array.from({ length: 7 }, (_, i) => ekGun(bugun, i));
  if (es) return null;
  const S = U.sec || {}, n = gunler.filter((k) => S[k]).length, bitti = () => marketKoy({ sec: null });
  const dolu = gunler.filter((k) => S[k]).flatMap((k) => OG.map((og) => k + '-' + og)).filter((k) => menu[k]);
  const bosalt = () => { bitti(); kaldirErtele(dolu.length + ' öğün boşaltıldı', dolu, () => { gonderHepsi(dolu.map((k) => ['menu_yaz', { k, v: '' }])); }); };
  const kopyala = () => {
    const bos: [string, any][] = [], ust: [string, any][] = [];
    gunler.forEach((k) => OG.forEach((og) => { const v = menu[k + '-' + og], h = ekGun(k, 7) + '-' + og; if (!v) return; if (!menu[h]) bos.push(['menu_yaz', { k: h, v }]); else if (menu[h] !== v) ust.push(['menu_yaz', { k: h, v }]); }));
    if (!bos.length && !ust.length) return Alert.alert('Orvane', 'Kopyalanacak yemek yok.');
    if (!gonderHepsi(bos)) return;
    bitti();
    if (ust.length) Alert.alert('Orvane', 'Sonraki haftada ' + ust.length + ' öğün dolu. Üstüne yazılsın mı?', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Üstüne yaz', onPress: () => { gonderHepsi(ust); } }]);
    else Alert.alert('Orvane', bos.length + ' öğün sonraki haftaya kopyalandı.');
  };
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Bag yazi="Vazgeç" bas={bitti} />
        <Text style={{ flex: 1, textAlign: 'center', color: R.yazi, fontSize: 15, fontWeight: '700' }}>{n} gün seçili</Text>
        <Bag yazi="Tümünü seç" bas={() => marketKoy({ sec: Object.fromEntries(gunler.map((k) => [k, 1 as const])) })} />
      </View>
      <View style={kart()}>
        {gunler.map((k) => { const on = !!S[k], o = ogun(k, 'ogle'), a = ogun(k, 'aksam'); return (
          <Pressable key={k} onPress={() => { const y = { ...S }; if (on) delete y[k]; else y[k] = 1; marketKoy({ sec: y }); }} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Kutu on={on} yuvarlak />
            <View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: R.yazi, fontSize: 15 }}>{gunUzun(k)}</Text><Text style={s.sub}>Öğle: {o.v || o.s || '—'} · Akşam: {a.v || a.s || '—'}</Text></View>
          </Pressable>); })}
      </View>
      <Dugme yazi={'Boşalt (' + dolu.length + ')'} onPress={bosalt} kapali={!dolu.length} />
      <Dugme yazi="Haftayı kopyala: sonraki haftaya" tur="ikinci" onPress={kopyala} />
    </View>
  );
}
