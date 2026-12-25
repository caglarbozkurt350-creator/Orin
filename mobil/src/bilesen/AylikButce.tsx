// 0.9.82 · Menü › Finans › Aylık Bütçe (telefon). Tasarım: Claude Design telefon tuvali pano 20.
// Veri masaüstünün özetinden gelir (aile.fin.bu / once / islem). Gelirde yalnız toplam; bordro ayrıntısı masaüstünde.
// Harcama ekleme mevcut finans_kayit olayıyla gider; mevcut kayıt telefonda değiştirilmez, silinmez.
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { AltPencere, Bos } from '@/bilesen/formlar';
import { Dugme, Ekran, Ikon, s } from '@/bilesen/ortak';
import { olayEkle } from '@/lib/depo';
import type { ButceAy, Ozet } from '@/lib/depo';
import { useGorunum } from '@/lib/ozet';
import { useRol } from '@/lib/rol';
import { esitleSonra } from '@/lib/senk';
import { R, rk, saydam } from '@/lib/tema';
import { AY, ayAnahtari, tamAnahtar } from '@/lib/zaman';

const tl2 = (n: number) => (Math.round((n || 0) * 100) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const ayAd = (a: string) => (/^\d{4}-\d{2}$/.test(a) ? AY[+a.slice(5, 7) - 1] + ' ' + a.slice(0, 4) : '—');
const KALEMLER = ['Market', 'Fatura', 'Ulaşım', 'Sağlık', 'Dışarıda yemek', 'Ev', 'Çocuk', 'Diğer'];
const TURUNCU = rk('#ffb35b'), UYARI = rk('#f7bd55');

function Kutu({ et, deger, alt, renk }: { et: string; deger: string; alt?: string; renk?: string }) {
  return (
    <View style={{ width: '48%', flexGrow: 1, padding: 13, borderRadius: 18, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)'), gap: 3 }}>
      <Text style={[s.sub, { fontSize: 11.5 }]}>{et}</Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={{ color: renk || R.yazi, fontSize: 19, fontWeight: '800' }}>{deger}</Text>
      {alt ? <Text numberOfLines={2} style={[s.sub, { fontSize: 10.5 }]}>{alt}</Text> : null}
    </View>
  );
}

/** Harcama ekle: önizle, onayla. Bu aya (ya da girilen tarihe) gider olarak eklenir; mevcut kayıt değişmez. */
function EkleFormu({ kapat, kalemler }: { kapat: () => void; kalemler: string[] }) {
  const [tutar, setTutar] = useState(''), [kalem, setKalem] = useState(kalemler[0] || 'Diğer'), [tarih, setTarih] = useState(tamAnahtar(new Date())), [not, setNot] = useState('');
  const t = Math.round((Number(tutar.replace(',', '.')) || 0) * 100) / 100, tarihOk = /^\d{4}-\d{2}-\d{2}$/.test(tarih) && !isNaN(new Date(tarih + 'T12:00:00').getTime());
  const tamam = () => {
    if (!(t > 0)) { Alert.alert('Tutarı yaz'); return; }
    if (!tarihOk) { Alert.alert('Tarihi YYYY-AA-GG yaz', 'Örnek: ' + tamAnahtar(new Date())); return; }
    olayEkle('finans_kayit', { tur: 'gider', kim: 'cagla', tutar: t, kalem, tarih, not: not.trim() }); esitleSonra(); kapat();
  };
  const girdi = { color: R.yazi, fontSize: 15, backgroundColor: rk('#252528'), borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 } as const;
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '600' }}>Harcama ekle</Text>
      <TextInput value={tutar} onChangeText={setTutar} keyboardType="decimal-pad" placeholder="Tutar (₺)" placeholderTextColor={R.soluk} accessibilityLabel="Tutar" style={girdi} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {kalemler.map((k) => (
          <Pressable key={k} onPress={() => setKalem(k)} accessibilityRole="button" accessibilityState={{ selected: kalem === k }}
            style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: kalem === k ? R.secili : rk('#252528'), borderWidth: 1, borderColor: kalem === k ? R.ana : rk('rgba(255,255,255,0.10)') }}>
            <Text style={{ color: R.yazi, fontSize: 13 }}>{k}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput value={tarih} onChangeText={setTarih} placeholder="YYYY-AA-GG" placeholderTextColor={R.soluk} accessibilityLabel="Tarih" style={girdi} />
      <TextInput value={not} onChangeText={setNot} placeholder="Not (isteğe bağlı)" placeholderTextColor={R.soluk} accessibilityLabel="Not" style={girdi} />
      <View style={{ padding: 12, borderRadius: 14, backgroundColor: saydam('#ffb35b', 0.10), gap: 2 }}>
        <Text style={[s.sub, { fontSize: 11.5 }]}>Önizleme</Text>
        <Text style={{ color: R.yazi, fontSize: 14 }}>{kalem} · {t > 0 ? tl2(t) : '— ₺'} · {tarihOk ? tarih.slice(8, 10) + '.' + tarih.slice(5, 7) + '.' + tarih.slice(0, 4) : '[tarih]'}</Text>
      </View>
      <Text style={{ color: R.soluk, fontSize: 12.5 }}>Gider olarak eklenir; bilgisayardaki Orvane işler. Mevcut kayıt değişmez.</Text>
      <Dugme yazi="Onayla ve ekle" ikon="kaydet" onPress={tamam} />
      <Dugme yazi="Vazgeç" tur="ikinci" onPress={kapat} />
    </View>
  );
}

export function AylikButceSayfa() {
  const o: Ozet = useGorunum(), rol = useRol(), [geri, setGeri] = useState(0), [kat, setKat] = useState<string | null>(null), [form, setForm] = useState(false);
  const F = o.aile?.fin, B: ButceAy | undefined = F ? (geri ? F.once : F.bu) : undefined, D: ButceAy | undefined = F ? (geri ? undefined : F.once) : undefined;
  const bugunAy = ayAnahtari(new Date());
  const baslik = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 26, height: 26, borderRadius: 9, backgroundColor: '#ffb35b', alignItems: 'center', justifyContent: 'center' }}><Ikon ad="gun" boy={15} renk="#1c1c1e" kalin={2.2} /></View>
      <Text style={{ color: R.soluk, fontSize: 13 }}>Finans ›</Text>
      <Text numberOfLines={1} style={{ color: R.yazi, fontSize: 17, fontWeight: '600', flexShrink: 1 }}>Aylık Bütçe</Text>
    </View>
  );
  if (rol === 'es') return <Ekran geri baslik={baslik}><Bos yazi="Kişisel aylık bütçe yalnız Çağlar’ın telefonunda." /></Ekran>;
  if (!B) return <Ekran geri baslik={baslik}><Bos yazi="Masaüstü özeti henüz gelmedi. Bilgisayardaki Orvane açılıp eşitlenince bütçe burada görünür." /></Ekran>;
  const kullanim = B.gelir > 0 ? Math.round((B.gider / B.gelir) * 100) : null, hmax = Math.max(1, ...B.hc);
  const kategoriler = Object.keys(B.kat).sort((a, b) => B.kat[b] - B.kat[a]);
  const ayAdi = ayAd(B.ay || (geri ? '' : bugunAy));
  const islem = (kat && F ? F.islem.filter((x) => x[1] === kat && x[0].slice(0, 7) === B.ay) : []);
  const kalemler = Array.from(new Set([...kategoriler, ...KALEMLER])).filter((k) => k !== 'Kira').slice(0, 14);
  return (
    <Ekran geri baslik={baslik}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 36 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[['Bu ay', 0], ['Geçen ay', 1]].map(([ad, i]) => (
            <Pressable key={String(ad)} onPress={() => { setGeri(i as number); setKat(null); }} accessibilityRole="button" accessibilityState={{ selected: geri === i }}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: geri === i ? R.secili : rk('#252528'), borderWidth: 1, borderColor: geri === i ? R.ana : rk('rgba(255,255,255,0.10)') }}>
              <Text style={{ color: R.yazi, fontWeight: '600' }}>{ad}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ borderRadius: 22, padding: 16, gap: 6, backgroundColor: saydam('#ffb35b', 0.12), borderWidth: 1, borderColor: saydam('#ffb35b', 0.25) }}>
          <Text style={s.sub}>{ayAdi} · bütçe kullanımı</Text>
          <Text style={{ color: R.yazi, fontSize: 30, fontWeight: '800' }}>{kullanim == null ? '%—' : '%' + kullanim}</Text>
          <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.min(100, kullanim || 0) }} style={{ height: 7, borderRadius: 4, backgroundColor: rk('rgba(255,255,255,0.08)'), overflow: 'hidden' }}>
            <View style={{ width: `${Math.max(0, Math.min(100, kullanim || 0))}%`, height: '100%', backgroundColor: kullanim != null && kullanim > 100 ? UYARI : TURUNCU }} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Kutu et="Gider" deger={tl2(B.gider)} />
          <Kutu et="Gelir" deger={tl2(B.gelir)} alt="Yalnız toplam" />
        </View>
        <View style={{ borderRadius: 18, padding: 14, gap: 8, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
          <Text style={s.sub}>Haftalar (gider)</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 70 }}>
            {B.hc.map((v, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View style={{ width: '70%', height: Math.max(3, Math.round((v / hmax) * 44)), borderRadius: 4, backgroundColor: v > 0 ? TURUNCU : rk('rgba(255,255,255,0.10)') }} />
                <Text style={{ color: R.soluk, fontSize: 10.5 }}>{i + 1}.</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ borderRadius: 18, padding: 14, gap: 3, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
          <Text style={s.sub}>Kayıt dışı harcama</Text>
          <Text style={{ color: R.yazi, fontSize: 17, fontWeight: '700' }}>{tl2(B.kd || 0)}</Text>
          <Text style={[s.sub, { fontSize: 11 }]}>Bakiye bildiriminden çıkan fark</Text>
        </View>
        <Text style={[s.sub, { fontSize: 11.5 }]}>Bordro ve gelir ayrıntısı masaüstünde.</Text>

        <Text style={[s.sub, { marginTop: 4 }]}>Kategoriler{D ? ' · bu ay / geçen ay' : ''}</Text>
        {kategoriler.length === 0 && <Bos yazi="Bu ay için gider kaydı yok." ikon="bilgi" />}
        {kategoriler.map((k) => {
          const d = D ? D.kat[k] || 0 : null, fark = d == null ? null : B.kat[k] - d;
          return (
            <View key={k} style={{ borderRadius: 14, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: kat === k ? TURUNCU : rk('rgba(255,255,255,0.10)') }}>
              <Pressable onPress={() => setKat(kat === k ? null : k)} accessibilityRole="button" accessibilityState={{ expanded: kat === k }} style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: R.yazi, fontSize: 14.5, flex: 1 }} numberOfLines={1}>{k}</Text>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '700' }}>{tl2(B.kat[k])}</Text>
                  {d != null && <Text style={[s.sub, { fontSize: 10.5 }]}>geçen ay {tl2(d)}{fark ? ' · ' + (fark > 0 ? '+' : '−') + tl2(Math.abs(fark)) : ''}</Text>}
                </View>
              </Pressable>
              {kat === k && (
                <View style={{ paddingHorizontal: 12, paddingBottom: 10, gap: 4 }}>
                  {islem.length === 0 && <Text style={[s.sub, { fontSize: 11.5 }]}>Son kayıtlar arasında bu kategoriden işlem yok.</Text>}
                  {islem.map((x, i) => <Text key={i} style={{ color: R.yazi, fontSize: 12.5 }} numberOfLines={1}>{x[0].slice(8, 10) + '.' + x[0].slice(5, 7)} · {x[2] || x[1]} · {tl2(x[4])}</Text>)}
                </View>
              )}
            </View>
          );
        })}
        <Text style={[s.sub, { fontSize: 11.5 }]}>Kayıtlar masaüstünün aylık işlem listesinden gelir. Telefonda mevcut kayıt değiştirilmez.</Text>

        <Dugme yazi="Harcama ekle" ikon="arti" onPress={() => setForm(true)} />
        <Dugme yazi="Banka dökümü içe aktar" tur="ikinci" onPress={() => router.push('/dokum' as any)} />
      </ScrollView>
      <AltPencere acik={form} kapat={() => setForm(false)}>{form ? <EkleFormu kapat={() => setForm(false)} kalemler={kalemler} /> : null}</AltPencere>
    </Ekran>
  );
}
