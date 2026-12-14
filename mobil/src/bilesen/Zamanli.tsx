// 0.9.83 · Merkez › Zamanlanmış işler. Tasarım: Claude Design telefon tuvali, pano 27.
// İşler masaüstünde program açıkken çalışır; telefon durumu (ozet.zp) gösterir ve güvenli komut kuyruğuna ekler.
// Olaylar: zp_komut {id, komut: calistir | beklet | surdur | arsivle}, zp_yeni {id, tur, baslik, metin, sik, saat} (masaüstü orv-telefon-yzp.js uygular).
// Yalnız hatırlatma, yedek ve Sheets kopyası; rastgele komut/betik yok. Silme yok, yalnız arşiv.
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AltPencere, Bos, Secim } from '@/bilesen/formlar';
import { Dugme, Ekran, s } from '@/bilesen/ortak';
import { olayEkle, uid, useDurum } from '@/lib/depo';
import type { Ozet, ZpIs } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { esitleSonra } from '@/lib/senk';
import { yeniGoruldu } from '@/lib/yeni';
import { R, rk } from '@/lib/tema';
import { AY } from '@/lib/zaman';

const kart = { borderRadius: 22, padding: 16, gap: 4, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') } as const;
const kutu = { color: R.yazi, backgroundColor: rk('#252528'), borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 } as const;
export const SIK: [string, string][] = [['gun', 'Her gün'], ['hi', 'Hafta içi'], ['pz', 'Haftalık · Pazar'], ['bir', 'Bir kez']];
const TUR: [string, string][] = [['hatirlat', 'Hatırlatma'], ['yedek', 'Yedek al'], ['sheets', 'Sheets kopyası']];
const KOMUT: Record<string, string> = { calistir: 'Çalıştırma', beklet: 'Bekletme', surdur: 'Sürdürme', arsivle: 'Arşivleme' };
const sikY = (k: string) => SIK.find((x) => x[0] === k)?.[1] || k;
const tarihSaat = (ms: number | null) => { if (!ms) return '—'; const d = new Date(ms); return d.getDate() + ' ' + AY[d.getMonth()].slice(0, 3) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const sira = (t: string) => { if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(t)) return '—'; return +t.slice(8, 10) + ' ' + AY[+t.slice(5, 7) - 1].slice(0, 3) + ' ' + t.slice(11); };
export const SAAT = /^([01]?\d|2[0-3]):[0-5]\d$/;

/** Masaüstünün henüz işlemediği (özete girmemiş) zp olayları: iş → kuyruktaki komut, ayrıca bekleyen yeni iş sayısı */
function useKuyruk(olaySira: number) {
  const ol = useDurum((d) => d.olaylar);
  return useMemo(() => {
    const k: Record<string, string> = {}; let yeni = 0;
    ol.forEach((e) => { if (e.sira && e.sira <= olaySira) return; if (e.tur === 'zp_komut') k[e.veri?.id] = KOMUT[e.veri?.komut] || '…'; else if (e.tur === 'zp_yeni') yeni++; });
    return { k, yeni };
  }, [ol, olaySira]);
}

function Formu({ kapat }: { kapat: () => void }) {
  const [tur, setTur] = useState('hatirlat'), [baslik, setBaslik] = useState(''), [metin, setMetin] = useState(''), [sik, setSik] = useState('hi'), [saat, setSaat] = useState('');
  const kaydet = () => {
    if (tur === 'hatirlat' && !baslik.trim()) return Alert.alert('Başlığı yaz');
    if (!SAAT.test(saat.trim())) return Alert.alert('Saati ss:dd yaz (ör. 18:30)');
    const ad = baslik.trim() || (tur === 'yedek' ? 'Yedek al' : 'Google Sheets kopyası');
    Alert.alert('Önizleme', `${ad} · ${sikY(sik)} · ${saat.trim()} (İstanbul saati). Masaüstü işleyince listede görünür.`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Gönder', onPress: () => { olayEkle('zp_yeni', { id: 'zt' + uid(), tur, baslik: baslik.trim().slice(0, 60), metin: tur === 'hatirlat' ? metin.trim().slice(0, 300) : '', sik, saat: saat.trim() }); esitleSonra(); kapat(); } },
    ]);
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 18, fontWeight: '800' }}>İş ekle</Text>
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>İş türü</Text><Secim secenek={TUR} deger={tur} sec={setTur} /></View>
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Başlık{tur === 'hatirlat' ? '' : ' (isteğe bağlı)'}</Text>
        <TextInput value={baslik} onChangeText={setBaslik} maxLength={60} placeholder="Başlık" placeholderTextColor={R.soluk} accessibilityLabel="Başlık" style={kutu} /></View>
      {tur === 'hatirlat' && <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Metin (en çok 300)</Text>
        <TextInput value={metin} onChangeText={setMetin} maxLength={300} multiline placeholder="Metin" placeholderTextColor={R.soluk} accessibilityLabel="Metin" style={[kutu, { minHeight: 70, textAlignVertical: 'top' }]} /></View>}
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Sıklık</Text><Secim secenek={SIK} deger={sik} sec={setSik} /></View>
      <View style={{ gap: 4 }}><Text style={[s.sub, { fontSize: 12 }]}>Saat</Text>
        <TextInput value={saat} onChangeText={setSaat} keyboardType="numbers-and-punctuation" maxLength={5} placeholder="18:30" placeholderTextColor={R.soluk} accessibilityLabel="Saat" style={kutu} /></View>
      <Text style={[s.sub, { fontSize: 11.5, lineHeight: 17, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: rk('rgba(255,255,255,0.12)') }]}>Rastgele komut veya betik yok. Yalnız hatırlatma, yedek ve Sheets kopyası.</Text>
      <Dugme yazi="Önizle ve gönder" onPress={kaydet} />
    </View>
  );
}

function Detay({ z, kuyruk, gonder }: { z: ZpIs; kuyruk?: string; gonder?: (komut: string) => void }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={kart}>
        <Text style={[s.sub, { fontSize: 11, letterSpacing: 1.4 }]}>DURUM</Text>
        <Text style={{ color: R.yazi, fontSize: 14 }}>{z.durum === 'aktif' ? 'Aktif' : 'Bekletildi'} · son çalışma {tarihSaat(z.son)}</Text>
        {!!z.sonSonuc && <Text style={[s.sub, { fontSize: 11.5 }]}>{z.sonSonuc}</Text>}
        {z.durum === 'aktif' && <Text style={[s.sub, { fontSize: 11 }]}>Sıradaki {sira(z.siradaki)}</Text>}
        {!!kuyruk && <Text style={{ color: rk('#f7bd55'), fontSize: 12, marginTop: 4 }}>Kuyrukta: {kuyruk} komutu masaüstünü bekliyor</Text>}
      </View>
      {!!z.metin && <View style={kart}><Text style={[s.sub, { fontSize: 11, letterSpacing: 1.4 }]}>METİN</Text><Text style={{ color: R.yazi, fontSize: 13 }}>{z.metin}</Text></View>}
      {gonder && <View style={{ gap: 8 }}>
        <Dugme yazi="Şimdi çalıştır iste" tur="ikinci" onPress={() => gonder('calistir')} />
        <Dugme yazi={z.durum === 'aktif' ? 'Beklet' : 'Sürdür'} tur="ikinci" onPress={() => gonder(z.durum === 'aktif' ? 'beklet' : 'surdur')} />
        <Dugme yazi="Arşivle" tur="ikinci" onPress={() => Alert.alert('Arşivle', `“${z.ad}” arşive alınır ve çalışmaz. Silinmez; masaüstünde Sürdür ile geri açılır.`, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Arşivle', onPress: () => gonder('arsivle') }])} />
      </View>}
      <Text style={[s.sub, { fontSize: 11.5, lineHeight: 17, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: rk('rgba(255,255,255,0.12)') }]}>Her komut önce “Kuyrukta” görünür; masaüstü işleyince durum güncellenir.</Text>
    </View>
  );
}

export function ZamanliSayfa() {
  const o: Ozet = useGorunum(), [id, setId] = useState<string | null>(null), [form, setForm] = useState(false), q = useKuyruk(o.olaySira || 0);
  useEffect(() => { yeniGoruldu('zamanli'); }, []);
  const L = o.zp || [], z = id ? L.find((x) => x.id === id) || null : null, ac = !!o.ts;
  const gonder = (komut: string) => { if (!z) return; olayEkle('zp_komut', { id: z.id, komut }); esitleSonra(); if (komut === 'arsivle') setId(null); };
  return (
    <Ekran geri baslik={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={{ color: R.soluk, fontSize: 13 }}>{z ? 'Zamanlanmış ›' : 'Merkez ›'}</Text>
      <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>{z ? z.ad : 'Zamanlanmış işler'}</Text></View>}
      sag={z ? <Pressable onPress={() => setId(null)} accessibilityRole="button" accessibilityLabel="İş listesine dön" style={{ padding: 8 }}><Text style={{ color: R.ana, fontWeight: '600' }}>Liste</Text></Pressable> : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        {z ? <Detay z={z} kuyruk={q.k[z.id]} gonder={ac ? gonder : undefined} /> : <>
          {L.length ? (
            <View style={{ ...kart, paddingVertical: 6, paddingHorizontal: 16, gap: 0 }}>
              {L.map((x, i) => (
                <Pressable key={x.id} onPress={() => setId(x.id)} accessibilityRole="button" accessibilityLabel={`${x.ad}, ${sikY(x.sik)} ${x.saat}, ${x.durum === 'aktif' ? 'aktif' : 'bekletildi'}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, borderTopWidth: i ? 1 : 0, borderTopColor: rk('rgba(255,255,255,0.06)') }}>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 13.5 }}>{x.ad}</Text>
                    <Text style={[s.sub, { fontSize: 11 }]}>{sikY(x.sik)} · {x.saat} · son: {tarihSaat(x.son)}</Text>
                  </View>
                  <Text style={[s.sub, { fontSize: 11, color: q.k[x.id] ? rk('#f7bd55') : R.soluk }]}>{q.k[x.id] ? 'Kuyrukta' : x.durum === 'aktif' ? 'Aktif' : 'Bekletildi'}</Text>
                </Pressable>
              ))}
            </View>
          ) : <Bos ikon="alarm" yazi={ac ? 'Zamanlanmış iş yok.' : 'İşler masaüstüyle eşitlenince burada görünür.'} />}
          {(o.zpArsiv || 0) > 0 && <Text style={[s.sub, { fontSize: 12, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: rk('rgba(255,255,255,0.1)') }]}>Arşiv ({o.zpArsiv}) · silinmez, masaüstünde görünür</Text>}
          {q.yeni > 0 && <Text style={[s.sub, { fontSize: 11.5, color: rk('#f7bd55') }]}>{q.yeni} yeni iş masaüstünü bekliyor.</Text>}
          <Text style={[s.sub, { fontSize: 11.5 }]}>Masaüstü kapalıysa komutlar bekler; program açılınca çalışır. Saatler İstanbul saatidir.</Text>
          {ac && <Dugme yazi="+ İş ekle" tur="ikinci" onPress={() => setForm(true)} />}
        </>}
      </ScrollView>
      <AltPencere acik={form} kapat={() => setForm(false)}>{form && <Formu kapat={() => setForm(false)} />}</AltPencere>
    </Ekran>
  );
}
