// 0.9.83 · Finans › Yatırım. Tasarım: Claude Design telefon tuvali, pano 26. Üç bölüm: Hisse (izlenen BIST hisseleri), Otomatik
// (yılbaşından beri en çok kazandıran 5, salt okunur), Altın (mevcut Altın Hesabım ekranı, değişmez, /altin).
// Veri: ozet.hisse ve ozet.hisseOto (masaüstü orv-telefon-yzp.js). Fiyat telefonda hesaplanmaz; yoksa “—”.
// Olay: hisse_ekle {kod}; geçerliliği masaüstü Yahoo Finance ile doğrular, bulunamazsa eklenmez. Silme, alım-satım, portföy değeri ve tavsiye yok.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Bolumler, Dugme, Ekran, s } from '@/bilesen/ortak';
import { sayiTr } from '@/bilesen/Varlik';
import { olayEkle, useDurum } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { esitleSonra } from '@/lib/senk';
import { yeniGoruldu } from '@/lib/yeni';
import { R, rk } from '@/lib/tema';

const kart = { borderRadius: 22, paddingVertical: 6, paddingHorizontal: 16, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') } as const;
const kutu = { color: R.yazi, backgroundColor: rk('#252528'), borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 } as const;
const kodY = (k: string) => k.replace(/\.IS$/, '');
const fiyat = (v: number | null) => (v == null || !isFinite(v) ? '— ₺' : sayiTr(v, 2) + ' ₺');
const yz = (v: number | null) => (v == null || !isFinite(v) ? '— %' : (v > 0 ? '+' : v < 0 ? '−' : '') + sayiTr(Math.abs(v), 2) + ' %');
const yzRenk = (v: number | null) => (v == null || !isFinite(v) || v === 0 ? R.soluk : v > 0 ? rk('#7ee2a0') : rk('#ffb39e'));
/** Masaüstü OTY.hisseKod ile aynı: büyük harf, .IS eklenir */
export function hisseKodu(k: string) { let t = k.trim().toUpperCase().replace(/[^A-Z0-9.]/g, ''); if (t && !/\.IS$/.test(t)) t += '.IS'; return /^[A-Z0-9]{2,8}\.IS$/.test(t) ? t : ''; }

function Satir({ ilk, y, kod, ad, sag }: { ilk: boolean; y: string; kod: string; ad: string; sag: string }) {
  return (
    <View accessible accessibilityLabel={`${kodY(kod)} ${ad}, ${y}, ${sag}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderTopWidth: ilk ? 0 : 1, borderTopColor: rk('rgba(255,255,255,0.06)') }}>
      <Text style={{ width: 62, fontSize: 11.5, fontWeight: '700', color: yzRenk(parseFloat(y.replace('−', '-').replace(',', '.')) || null) }}>{y}</Text>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5, fontWeight: '600' }}>{kodY(kod)}</Text>
        {!!ad && <Text numberOfLines={1} style={[s.sub, { fontSize: 11 }]}>{ad}</Text>}
      </View>
      <Text style={[s.sub, { fontSize: 11.5 }]}>{sag}</Text>
    </View>
  );
}

function HisseFormu({ kapat }: { kapat: () => void }) {
  const [q, setQ] = useState('');
  const gonder = () => {
    const kod = hisseKodu(q);
    if (!kod) return Alert.alert('Hisse kodunu yaz (ör. THYAO)');
    Alert.alert('Önizleme', `${kodY(kod)} masaüstüne iletilecek. Masaüstü hisseyi doğrular; bulunamazsa eklenmez.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Gönder', onPress: () => { olayEkle('hisse_ekle', { kod }); esitleSonra(); kapat(); } },
    ]);
  };
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ color: R.yazi, fontSize: 18, fontWeight: '800' }}>Hisse ekle</Text>
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Hisse kodu</Text>
        <TextInput value={q} onChangeText={setQ} autoCapitalize="characters" autoCorrect={false} maxLength={12} placeholder="ör. THYAO" placeholderTextColor={R.soluk} accessibilityLabel="Hisse kodu" style={kutu} /></View>
      <Text style={[s.sub, { fontSize: 11.5, lineHeight: 17, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: rk('rgba(255,255,255,0.12)') }]}>
        Telefon yalnız kod gönderir; geçerliliği masaüstü Yahoo Finance ile doğrular, eklenir ya da bulunamaz. Alım-satım ve emir yok.</Text>
      <Dugme yazi="Önizle ve gönder" onPress={gonder} />
    </View>
  );
}

export function YatirimSayfa() {
  const o: Ozet = useGorunum(), [b, setB] = useState<'hisse' | 'oto' | 'altin'>('hisse'), [form, setForm] = useState(false);
  useEffect(() => { yeniGoruldu('yatirim'); }, []);
  const bek = useDurum((d) => d.olaylar.filter((x) => x.tur === 'hisse_ekle' && !(x.sira && x.sira <= (o.olaySira || 0))).map((x) => String(x.veri?.kod || '')).join(','));
  const H = o.hisse || [], oto = o.hisseOto, saat = o.ts ? new Date(o.ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <Ekran geri baslik={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ color: R.soluk, fontSize: 13 }}>Finans ›</Text><Text style={{ color: R.yazi, fontSize: 17, fontWeight: '600' }}>Yatırım</Text></View>}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Bolumler secenek={[['hisse', 'Hisse'], ['oto', 'Otomatik'], ['altin', 'Altın']]} deger={b} sec={setB} />
        {b === 'hisse' && <>
          {H.length ? <View style={kart}>{H.map((h, i) => <Satir key={h.kod} ilk={!i} y={yz(h.gunluk)} kod={h.kod} ad={h.ad} sag={fiyat(h.bugun)} />)}</View>
            : <Bos ikon="grafik" yazi={o.ts ? 'İzlenen hisse yok. Hisse ekleyebilirsin.' : 'Hisseler masaüstüyle eşitlenince burada görünür.'} />}
          {!!bek && <Text style={[s.sub, { fontSize: 11.5, color: rk('#f7bd55') }]}>Eklenmesi bekleyen: {bek.split(',').map((k) => kodY(k)).join(', ')} (masaüstü doğrulayınca listede görünür).</Text>}
          {!!saat && <Text style={[s.sub, { fontSize: 11 }]}>Son güncelleme {saat}. Fiyatlar masaüstü özetinden.</Text>}
          {!!o.ts && <Dugme yazi="+ Hisse ekle" tur="ikinci" onPress={() => setForm(true)} />}
        </>}
        {b === 'oto' && <>
          <Text style={[s.sub, { fontSize: 12 }]}>Yılbaşından beri en çok kazandıran 5 BIST 100 hissesi</Text>
          {oto?.liste?.length ? <View style={kart}>{oto.liste.map((h, i) => <Satir key={h.kod} ilk={!i} y={yz(h.yuzde)} kod={h.kod} ad={`başlangıç ${fiyat(h.bas)} · bugün ${fiyat(h.bugun)}`} sag="" />)}</View>
            : <Bos ikon="grafik" yazi="Masaüstünde hesaplanınca burada" />}
          <Text style={[s.sub, { fontSize: 11.5, lineHeight: 17, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: rk('rgba(255,255,255,0.12)') }]}>Liste masaüstünde hesaplanır; telefon yalnız okur. Bilgi amaçlıdır, yatırım tavsiyesi değildir.</Text>
        </>}
        {b === 'altin' && <>
          <Text style={[s.sub, { fontSize: 12 }]}>Altın birikimin ayrı ekranda durur; burada değişmez.</Text>
          <Dugme yazi="Altın Hesabım’ı aç" ikon="altin" onPress={() => router.push('/altin' as any)} />
        </>}
      </ScrollView>
      <AltPencere acik={form} kapat={() => setForm(false)}>{form && <HisseFormu kapat={() => setForm(false)} />}</AltPencere>
    </Ekran>
  );
}
