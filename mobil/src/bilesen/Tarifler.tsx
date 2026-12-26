// Menü & Market › Tariflerim (onaylı tasarım P62–P67). Veri: o.aile.tarifler. Eş salt okunur (kalori gitmez);
// markete ekle ve menüye koy eşte de var (bugünkü olay türleri). Yazma işleri yalnız masaüstü `yetenek` bildirirse.
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bag, Cip, Girdi, gonder, gonderHepsi, gunKisa, GunPenceresi, Kutu, useMarketVeri } from '@/bilesen/MarketOrtak';
import { Bolumler, Dugme, Ikon, s } from '@/bilesen/ortak';
import { uid } from '@/lib/depo';
import type { Ozet, Tarif } from '@/lib/depo';
import { ayristir, gunK, kucuk, malzemeler, miktar, OGUN_AD, satirYaz, TarifAlan, TarifSatir, tarifOku, tarifTemizle, yeniMadde } from '@/lib/market';
import { marketKoy } from '@/lib/marketUi';
import { R } from '@/lib/tema';

const OG = Object.fromEntries(OGUN_AD) as Record<string, string>;
const bilgi = (r: TarifAlan, kcal: boolean) => [(r.kisi || '—') + ' kişilik', r.ogun ? r.ogun.split('').map((k) => OG[k]).join(', ') : 'Öğün —', r.mz.length + ' malzeme', ...(kcal ? [(r.kcal || '—') + ' kcal'] : [])].join(' · ');
const kart = () => ({ borderRadius: 18, padding: 14, gap: 4, backgroundColor: R.kart, borderWidth: 1, borderColor: R.cizgi }) as const;

/** Tarifin malzemesini markete ekle (listede olanlar ayrıca sorulur) */
export function MarketeEkle({ id, kisi, kapat }: { id: string; kisi?: number; kapat: () => void }) {
  const { o, market } = useMarketVeri(), r = o.aile?.tarifler?.find((x) => x.id === id);
  const var0 = new Set(market.filter((m) => !m.al).map((m) => kucuk(ayristir(m).ad)));
  const kat = r?.kisi && kisi ? kisi / r.kisi : 1, L = (r?.mz || []).map((z) => ({ ad: z.ad, mk: miktar(z, kat), var: var0.has(kucuk(z.ad)) })), yeni = L.filter((x) => !x.var);
  const ekle = (X: typeof L) => { if (gonderHepsi(X.map((x) => ['market_ekle', yeniMadde('mk' + uid(), x.ad, x.mk, '', '')]))) kapat(); };
  return (
    <AltPencere acik={!!r} kapat={kapat}>
      {r && <View style={{ gap: 10 }}>
        <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{r.ad} · markete ekle</Text>
        <Text style={s.sub}>{r.kisi ? (kisi || r.kisi) + ' kişi için' : 'Kaç kişilik yazılmadığı için miktarlar tarifteki gibi'}</Text>
        {L.map((x, i) => <Text key={i} style={{ color: R.yazi, fontSize: 14 }}>{x.ad}{x.mk ? ' · ' + x.mk : ''}{x.var ? ' (listede var)' : ''}</Text>)}
        <Dugme yazi={(yeni.length < L.length ? 'Yalnız yenileri ekle (' : 'Ekle (') + yeni.length + ')'} onPress={() => ekle(yeni)} kapali={!yeni.length} />
        {yeni.length < L.length && <Dugme yazi="Hepsini ekle" tur="ikinci" onPress={() => ekle(L)} />}
        <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} />
      </View>}
    </AltPencere>
  );
}

function MenuyeKoy({ r, kapat }: { r: Tarif; kapat: () => void }) {
  const { o } = useMarketVeri();
  const [gun, setGun] = useState(gunK(new Date())), [og, setOg] = useState<'ogle' | 'aksam'>('aksam'), [gunP, setGunP] = useState(false);
  const koy = () => {
    const k = gun + '-' + og, eski = o.aile?.menu?.[k], yaz = () => { if (gonder('menu_yaz', { k, v: r.ad.slice(0, 60) })) kapat(); };
    if (eski && eski !== r.ad) Alert.alert('Orvane', 'Bu öğünde “' + eski + '” var. Üstüne yazılsın mı?', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Üstüne yaz', onPress: yaz }]);
    else yaz();
  };
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{r.ad} · menüye koy</Text>
      <Cip yazi={'Gün: ' + gunKisa(gun) + ' ▾'} bas={() => setGunP(true)} />
      <Bolumler secenek={[['ogle', 'Öğle'], ['aksam', 'Akşam']]} deger={og} sec={setOg} />
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Koy" onPress={koy} stil={{ flex: 1 }} /></View>
      <GunPenceresi acik={gunP} secili={gun} sec={setGun} kapat={() => setGunP(false)} />
    </View>
  );
}

/** Yeni ya da var olan tarif; kaydet() alanları döndürür */
function TarifFormu({ r, kaydet, kapat }: { r: Partial<TarifAlan>; kaydet: (x: TarifAlan) => void; kapat: () => void }) {
  const [ad, setAd] = useState(r.ad || ''), [kisi, setKisi] = useState(r.kisi ? String(r.kisi) : ''), [kcal, setKcal] = useState(r.kcal ? String(r.kcal) : ''), [ogun, setOgun] = useState(r.ogun || '');
  const [mz, setMz] = useState((r.mz || []).map(satirYaz).join('\n')), [yap, setYap] = useState(r.yap || ''), [plan, setPlan] = useState(r.plan !== false), [hata, setHata] = useState('');
  const tamam = () => { const x = tarifTemizle({ ad, kisi, kcal, ogun, mz: malzemeler(mz, r.mz), yap, plan }); if (!x) return setHata('Tarif adını yaz'); kaydet(x); };
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{r.ad ? 'Tarifi düzenle' : 'Yeni tarif'}</Text>
      <Girdi v={ad} d={setAd} et="Tarif adı" ph="Tarif adı" en={60} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Girdi v={kisi} d={setKisi} et="Kaç kişilik" ph="Kaç kişilik" en={2} k="number-pad" /></View>
        <View style={{ flex: 1 }}><Girdi v={kcal} d={setKcal} et="Kalori, kişi başı" ph="Kalori" en={4} k="number-pad" /></View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{OGUN_AD.map(([k, y]) => <Cip key={k} yazi={y} on={ogun.includes(k)} bas={() => setOgun(ogun.includes(k) ? ogun.replace(k, '') : ogun + k)} />)}</View>
      <Text style={s.sub}>Malzemeler (her satıra bir: ad miktar birim)</Text>
      <Girdi v={mz} d={setMz} et="Malzemeler" cok en={3000} />
      <Text style={s.sub}>Yapılışı</Text>
      <Girdi v={yap} d={setYap} et="Yapılışı" cok en={1500} />
      <Cip yazi={'Planlayıcı önerilerine kat: ' + (plan ? 'açık' : 'kapalı')} on={plan} bas={() => setPlan(!plan)} />
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}><Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} stil={{ flex: 1 }} /><Dugme yazi="Kaydet" onPress={tamam} stil={{ flex: 1 }} /></View>
    </View>
  );
}

function Detay({ r }: { r: Tarif }) {
  const { es, yapar } = useMarketVeri();
  const [kisi, setKisi] = useState(r.kisi || 0), [pen, setPen] = useState<'' | 'menu' | 'duz' | 'market'>('');
  const kat = r.kisi && kisi ? kisi / r.kisi : 1, kapat = () => setPen('');
  const sil = () => Alert.alert('Tarif silinsin mi?', r.ad, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => { if (gonder('tarif_sil', { id: r.id })) marketKoy({ tarif: '' }); } }]);
  return (
    <View style={{ gap: 10 }}>
      <Bag yazi="‹ Tariflerim" bas={() => marketKoy({ tarif: '' })} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: R.yazi, fontSize: 20, fontWeight: '700' }}>{r.ad}</Text>
        {yapar('tarif_duzelt') && <Dugme yazi="Düzenle" tur="ikinci" onPress={() => setPen('duz')} />}
      </View>
      <Text style={s.sub}>{bilgi(r, !es)}</Text>
      <View style={kart()}>
        <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>Malzemeler</Text>
        {r.mz.map((z, i) => <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderTopWidth: 1, borderTopColor: R.ic }}><Text style={{ flex: 1, color: R.yazi, fontSize: 15 }}>{z.ad}</Text><Text style={s.sub}>{miktar(z, kat)}</Text></View>)}
        {!r.mz.length && <Text style={s.soluk}>Malzeme yazılmamış.</Text>}
      </View>
      {!!r.kisi && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text style={{ flex: 1, color: R.yazi, fontSize: 14 }}>Kaç kişi için</Text>
        <Dugme yazi="−" tur="ikinci" onPress={() => setKisi(Math.max(1, kisi - 1))} />
        <Text style={{ minWidth: 28, textAlign: 'center', color: R.yazi, fontSize: 16, fontWeight: '700' }}>{kisi}</Text>
        <Dugme yazi="+" tur="ikinci" onPress={() => setKisi(Math.min(50, kisi + 1))} />
      </View>}
      {!!r.mz.length && <Dugme yazi="Malzemeleri markete ekle" onPress={() => setPen('market')} />}
      <Dugme yazi="Menüye koy" tur="ikinci" onPress={() => setPen('menu')} />
      {!es && <View style={kart()}><Text style={{ color: R.yazi2, fontSize: 13 }}>Planlayıcı önerilerine kat: {r.plan === false ? 'kapalı' : 'açık'}</Text></View>}
      {!!r.yap && <View style={kart()}><Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>Yapılışı</Text><Text style={{ color: R.yazi, fontSize: 14, lineHeight: 21 }}>{r.yap}</Text></View>}
      {yapar('tarif_sil') && <Bag yazi="Tarifi sil" renk={R.kotu} bas={sil} />}
      <AltPencere acik={pen === 'menu' || pen === 'duz'} kapat={kapat}>
        {pen === 'menu' && <MenuyeKoy r={r} kapat={kapat} />}
        {pen === 'duz' && <TarifFormu r={r} kapat={kapat} kaydet={(x) => { if (gonder('tarif_duzelt', { id: r.id, ...x })) kapat(); }} />}
      </AltPencere>
      <MarketeEkle id={pen === 'market' ? r.id : ''} kisi={kisi} kapat={kapat} />
    </View>
  );
}

export function Tarifler() {
  const { o, U, es, yapar } = useMarketVeri(), L = o.aile?.tarifler;
  const [ara, setAra] = useState(''), [yeni, setYeni] = useState(false);
  const r = L?.find((x) => x.id === U.tarif);
  if (r) return <Detay key={r.id} r={r} />;
  const S = (L || []).filter((x) => kucuk(x.ad).includes(kucuk(ara).trim())).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  return (
    <View style={{ gap: 10 }}>
      <Bag yazi="‹ Menü" bas={() => marketKoy({ gor: '' })} />
      <Text style={{ color: R.yazi, fontSize: 20, fontWeight: '700' }}>Tariflerim</Text>
      {!!L?.length && <Girdi v={ara} d={setAra} et="Tarif ara" ph="Tarif ara" en={60} />}
      {S.length ? <View style={kart()}>
        {S.map((x, i) => (
          <Pressable key={x.id} onPress={() => marketKoy({ tarif: x.id })} accessibilityRole="button" style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: i ? 1 : 0, borderTopColor: R.ic }}>
            <View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: R.yazi, fontSize: 16 }}>{x.ad}</Text><Text style={s.sub}>{bilgi(x, !es)}</Text></View>
            <Ikon ad="sag" boy={18} renk={R.yazi2} kalin={2.2} />
          </Pressable>
        ))}
      </View> : <Bos yazi={!L ? 'Tarif listesi bilgisayardan henüz gelmedi.' : L.length ? 'Aramaya uyan tarif yok.' : es ? 'Henüz tarif yok.' : 'Henüz tarif yok. İçe aktar ya da elle ekle; bilgisayarda da eklenebilir.'} />}
      {yapar('tarif_ekle') && <><Dugme yazi="Tarif içe aktar" onPress={() => marketKoy({ gor: 'aktar' })} /><Dugme yazi="Elle yeni tarif" tur="ikinci" onPress={() => setYeni(true)} /></>}
      <AltPencere acik={yeni} kapat={() => setYeni(false)}>
        {yeni && <TarifFormu r={{}} kapat={() => setYeni(false)} kaydet={(x) => { if (gonder('tarif_ekle', { id: 'tr' + uid(), ...x })) setYeni(false); }} />}
      </AltPencere>
    </View>
  );
}

export function TarifAktar({ o }: { o: Ozet }) {
  const mevcut = o.aile?.tarifler || [];
  const [yol, setYol] = useState<'metin' | 'dosya'>('metin'), [metin, setMetin] = useState(''), [L, setL] = useState<TarifSatir[]>([]), [duz, setDuz] = useState(-1), [hata, setHata] = useState('');
  const oku = (v: string) => { setMetin(v); setL(tarifOku(v, mevcut)); };
  const kapat = () => marketKoy({ gor: 'tarif' });
  const dosya = async () => {
    setYol('dosya'); setHata('');
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['text/plain', 'text/csv', 'text/comma-separated-values'], copyToCacheDirectory: true });
      const a = r.canceled ? null : r.assets?.[0]; if (!a) return;
      try {
        if ((a.size || 0) > 200000) return setHata('Dosya çok büyük (en çok 200 KB)');
        oku(await new File(a.uri).text());
      } finally { try { new File(a.uri).delete(); } catch { /* önbellek kopyası silinemezse kalır */ } }
    } catch { setHata('Dosya okunamadı'); }
  };
  const secilen = L.filter((x) => x.r && !x.ikinci && (!x.var || x.guncelle)), iyi = L.filter((x) => x.r).length;
  const aktar = () => {
    let bos = 300 - mevcut.length;
    const O: [string, any][] = secilen.flatMap((x): [string, any][] => {
      if (x.var) return [['tarif_duzelt', { ...x.r, id: x.var, plan: mevcut.find((t) => t.id === x.var)?.plan !== false }]];
      return bos-- > 0 ? [['tarif_ekle', { ...x.r, id: 'tr' + uid() }]] : [];
    });
    if (gonderHepsi(O)) kapat();
  };
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><Text style={{ flex: 1, color: R.yazi, fontSize: 17, fontWeight: '700' }}>Tarif içe aktar</Text><Bag yazi="Kapat" bas={kapat} /></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Cip yazi="Metin yapıştır" on={yol === 'metin'} bas={() => setYol('metin')} /><Cip yazi="Dosya seç (.txt, .csv)" on={yol === 'dosya'} bas={dosya} /></View>
      {yol === 'metin' && <Girdi v={metin} d={oku} et="Tarif metni" cok en={20000} ph={'Tarif adı\nMalzeme miktar\nKaç kişilik: …\nÖğün: …\nYapılışı: …\n(boş satır = yeni tarif)'} />}
      {!!hata && <Text style={{ color: R.kotu, fontSize: 13 }}>{hata}</Text>}
      <Text style={{ color: R.yazi, fontSize: 15, fontWeight: '700' }}>{iyi} tarif bulundu, {L.length - iyi} anlaşılmadı</Text>
      {L.map((x, i) => (
        <View key={i} style={kart()}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ flex: 1, color: R.yazi, fontSize: 16, fontWeight: '700' }}>{x.r?.ad || x.ham}</Text>
            <Text style={s.sub}>{!x.r ? 'Anlaşılmadı' : x.ikinci ? 'Aynı ad iki kez' : x.var ? 'Aynı ad var' : 'Yeni'}</Text>
            <Pressable onPress={() => setL(L.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel="Çıkar" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="kapat" boy={16} renk={R.yazi2} kalin={2.2} /></Pressable>
          </View>
          {x.r ? <>
            <Text style={s.sub}>{bilgi(x.r, true)}{x.r.yap ? ' · Yapılışı var' : ''}</Text>
            {x.r.mz.map((z, j) => <Text key={j} style={{ color: R.yazi, fontSize: 14 }}>{z.ad}{z.m ? ' · ' + miktar(z, 1) : ''}</Text>)}
            {!!x.var && !x.ikinci && <Pressable onPress={() => setL(L.map((y, j) => (j === i ? { ...y, guncelle: !y.guncelle } : y)))} accessibilityRole="checkbox" accessibilityState={{ checked: x.guncelle }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 }}><Kutu on={x.guncelle} /><Text style={{ color: R.yazi, fontSize: 14 }}>Var olanı güncelle (seçmezsen atlanır)</Text></Pressable>}
            <Bag yazi="Düzelt" bas={() => setDuz(i)} />
          </> : <Text style={s.sub}>Malzemesi okunamadı; metni düzelt.</Text>}
        </View>
      ))}
      <Dugme yazi={secilen.length + ' tarifi içe aktar'} onPress={aktar} kapali={!secilen.length} />
      <AltPencere acik={duz >= 0} kapat={() => setDuz(-1)}>
        {duz >= 0 && !!L[duz]?.r && <TarifFormu r={L[duz].r!} kapat={() => setDuz(-1)} kaydet={(r) => { setL(L.map((y, j) => (j === duz ? { ...y, r, var: mevcut.find((t) => kucuk(t.ad) === kucuk(r.ad))?.id || '' } : y))); setDuz(-1); }} />}
      </AltPencere>
    </View>
  );
}
