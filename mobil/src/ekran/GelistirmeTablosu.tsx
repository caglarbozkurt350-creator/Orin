/**
 * 0.9.92 · Uygulama Geliştirme tablosu (telefon). Masaüstü karşılığı: renderer/js/orv-gelistirme.js (birini değiştirirken ötekini de güncelle).
 * Öneriler masaüstünün özetinden gelir (o.gelistirme: gelistirme/oneriler.json + eski öneri listesi); seçim ve yazılan istekler telefonda tutulur.
 * Geliştir: gelistirme_gonder olayı gider; masaüstü Veriler\Gelistirme\kuyruk\<zaman>.json dosyasına yazar. Durumu ana sekme günceller, özetle geri gelir.
 * Bordro ve şirket verisi bu akışa girmez.
 */
import { useState } from 'react';
import { Alert, Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Dugme, Hap, KartK, s } from '@/bilesen/ortak';
import { olayEkle } from '@/lib/depo';
import type { Ozet } from '@/lib/depo';
import { esitleSonra, hizliBekle } from '@/lib/senk';
import { R, rk } from '@/lib/tema';

const KATLAR = ['Yapısal', 'Görsel', 'İşlevsel', 'Kullanım', 'Kullanımına göre', 'Senin fikrin'];
const ADIM = ['gonderildi', 'isleniyor', 'pr_acildi', 'yayinda'] as const;
const ADIM_AD: Record<string, string> = { gonderildi: 'gönderildi', isleniyor: 'işleniyor', pr_acildi: 'PR açıldı', yayinda: 'yayında' };
type Istek = { id: string; m: string; k: string; on: boolean };
const yeniIstek = (n: number): Istek => ({ id: 'i' + Date.now().toString(36) + n, m: '', k: '', on: false });

function Tik({ surum }: { surum?: string }) {
  return <Text style={{ color: R.yesil, fontSize: 12, fontWeight: '600' }} accessibilityLabel={'uygulandı ' + (surum || '')}>✓ {surum && surum !== '-' ? 'v' + surum : ''}</Text>;
}

export function GelistirmeTablosu({ o }: { o: Ozet }) {
  const g = o.gelistirme, L = g?.oneriler || [], G = g?.gecmis || [];
  const [sec, setSec] = useState<Record<string, boolean>>({});
  const [ist, setIst] = useState<Istek[]>(() => [yeniIstek(0), yeniIstek(1), yeniIstek(2)]);
  const [kat, setKat] = useState('');
  const [gonderildi, setGonderildi] = useState(0);
  const kategoriler = [...KATLAR, ...L.map((x) => x.kategori).filter((k, i, a) => !KATLAR.includes(k) && a.indexOf(k) === i)];
  const secili = L.filter((x) => sec[x.id] && !x.uygulandi), yazili = ist.filter((x) => x.on && x.m.trim());
  const n = secili.length + yazili.length;
  const gonder = () => {
    if (!n) return;
    const basliklar: Record<string, string> = {};
    secili.forEach((x) => { basliklar[x.id] = x.baslik; });
    Alert.alert('Ana sekmeye gönderilsin mi?', [...secili.map((x) => '• ' + x.baslik), ...yazili.map((x) => '• ' + (x.k ? '[' + x.k + '] ' : '') + (x.m.length > 120 ? x.m.slice(0, 120) + '…' : x.m.trim()))].join('\n') + '\n\nBordro ve şirket verisi gönderilmez.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Gönder', onPress: () => {
        olayEkle('gelistirme_gonder', { oneriler: secili.map((x) => x.id), istekler: yazili.map((x) => x.m.trim()), istekKategori: yazili.map((x) => x.k), basliklar, ts: Date.now() });
        setSec({}); setIst((a) => a.map((x) => ({ ...x, on: false, m: '', k: '' }))); setGonderildi(Date.now()); esitleSonra(); hizliBekle(90);
      } },
    ]);
  };
  const grup = (k: string) => L.filter((x) => x.kategori === k && !x.uygulandi);
  const bitti = L.filter((x) => x.uygulandi && (!kat || x.kategori === kat));
  const bos = !kategoriler.some((k) => (!kat || kat === k) && grup(k).length);
  return (
    <KartK ad="gelistirmeTablo" baslik="UYGULAMA GELİŞTİRME" ozet={n ? 'seçili ' + n : 'seç ve gönder'} kapali>
      <Text style={s.sub}>Önerileri aç, kendi isteğini yaz, Geliştir ile ana sekmeye gönder.{!o.ts ? ' Öneriler masaüstü Orvane ile eşitlenince görünür.' : ''}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {['', ...kategoriler].map((k) => (
          <Pressable key={k || 'tum'} onPress={() => setKat(kat === k ? '' : k)} accessibilityRole="button" accessibilityState={{ selected: kat === k }} style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: kat === k ? R.ana : R.cizgi }}>
            <Text style={{ color: kat === k ? R.yazi : R.yazi2, fontSize: 12.5 }}>{k || 'Tümü'}</Text>
          </Pressable>
        ))}
      </View>
      {kategoriler.map((k) => {
        const Z = grup(k);
        if (!Z.length || (kat && kat !== k)) return null;
        return (
          <View key={k} style={{ gap: 6 }}>
            <Text style={{ color: R.yazi2, fontSize: 12 }}>{k}</Text>
            {Z.map((x) => (
              <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: R.cizgi, borderRadius: 12, padding: 10 }}>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>{x.baslik}</Text>
                  {!!x.aciklama && <Text style={{ color: R.yazi2, fontSize: 12.5 }}>{x.aciklama}</Text>}
                  {(!!x.etki || !!x.zorluk) && <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>{!!x.etki && <Hap yazi={'etki ' + x.etki} />}{!!x.zorluk && <Hap yazi={'zorluk ' + x.zorluk} />}</View>}
                </View>
                <Switch value={!!sec[x.id]} onValueChange={(v) => setSec((a) => ({ ...a, [x.id]: v }))} accessibilityLabel={'Seç: ' + x.baslik} />
              </View>
            ))}
          </View>
        );
      })}
      {bos && <View style={{ borderWidth: 1, borderColor: R.cizgi, borderRadius: 12, padding: 10 }}><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Henüz öneri yok</Text><Text style={{ color: R.yazi2, fontSize: 12.5 }}>Claude öneri yazınca burada görünür. Kendi isteğini aşağıya yazabilirsin.</Text></View>}
      {!!bitti.length && (
        <View style={{ gap: 6 }}>
          <Text style={{ color: R.yazi2, fontSize: 12 }}>Eklenenler</Text>
          {bitti.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 6 }}>
              <Text style={{ flex: 1, color: R.yazi2, fontSize: 13.5 }}>{x.baslik}</Text>
              <Tik surum={x.uygulandi} />
            </View>
          ))}
        </View>
      )}
      <View style={{ gap: 6 }}>
        <Text style={{ color: R.yazi2, fontSize: 12 }}>Senin isteklerin · kategori isteğe bağlı</Text>
        {ist.map((b, i) => (
          <View key={b.id} style={{ gap: 6, borderWidth: 1, borderColor: R.cizgi, borderRadius: 12, padding: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TextInput value={b.m} onChangeText={(t) => setIst((a) => a.map((x, j) => (j === i ? { ...x, m: t } : x)))} multiline maxLength={2000} placeholder="İsteğini buraya yaz…" placeholderTextColor={R.soluk} accessibilityLabel={'İstek ' + (i + 1)} style={{ flex: 1, minHeight: 44, color: R.yazi, fontSize: 14, backgroundColor: rk('#252528'), borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 }} />
              <Switch value={b.on} onValueChange={(v) => setIst((a) => a.map((x, j) => (j === i ? { ...x, on: v } : x)))} accessibilityLabel={'İsteği seç: ' + (i + 1)} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {KATLAR.map((k) => (
                <Pressable key={k} onPress={() => setIst((a) => a.map((x, j) => (j === i ? { ...x, k: x.k === k ? '' : k } : x)))} accessibilityRole="button" accessibilityState={{ selected: b.k === k }} style={{ minHeight: 32, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, borderColor: b.k === k ? R.ana : R.cizgi }}>
                  <Text style={{ color: b.k === k ? R.yazi : R.yazi2, fontSize: 12 }}>{k}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
        <Dugme yazi="+ kutu ekle" tur="ikinci" onPress={() => setIst((a) => [...a, yeniIstek(a.length)])} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderWidth: 1, borderColor: R.ana, borderRadius: 16, padding: 12 }}>
        <View><Text style={{ color: R.yazi, fontSize: 14, fontWeight: '600' }}>Seçili: {n}</Text>{!!gonderildi && Date.now() - gonderildi < 600000 && <Text style={{ color: R.yazi2, fontSize: 12 }}>Gönderildi · bilgisayardaki Orvane açılınca işlenir</Text>}</View>
        <Dugme yazi="Geliştir" kapali={!n || !o.ts} onPress={gonder} />
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ color: R.yazi2, fontSize: 12 }}>Gönderilenler</Text>
        {!G.length && <Text style={{ color: R.yazi2, fontSize: 12.5 }}>Henüz bir şey göndermedin</Text>}
        {G.map((x) => (
          <View key={x.dosya} style={{ gap: 6, borderWidth: 1, borderColor: R.cizgi, borderRadius: 12, padding: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{new Date(x.ts).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {x.n} öneri, {x.m} istek{x.kaynak === 'telefon' ? ' · telefondan' : ''}</Text>
              {x.durum === 'yayinda' && <Tik surum={x.surum} />}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
              {ADIM.map((a, i) => (
                <Text key={a} style={{ color: a === x.durum ? R.yazi : R.yazi2, fontSize: 11.5, fontWeight: a === x.durum ? '700' : '400' }}>{ADIM_AD[a]}{i < ADIM.length - 1 ? ' →' : ''}</Text>
              ))}
            </View>
          </View>
        ))}
      </View>
    </KartK>
  );
}
