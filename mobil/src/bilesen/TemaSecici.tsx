// Orvane Mobil 0.9.86 · Ayarlar › Tema (Claude Design panoları 29 "Tema seçici" ve 31 "Efektler"). Tema, vurgu ve efekt ayrı satırlar; hepsi her an yeniden seçilebilir.
// Renkler üretilen tema.json'dan (tasarim/temalar/*.json) gelir; burada sabit tema rengi yok.
import { Pressable, Switch, Text, View } from 'react-native';
import { EfektHalka } from '@/bilesen/Efekt';
import { Dugme, Ikon, s } from '@/bilesen/ortak';
import { yenidenBaslat } from '@/lib/guncelle';
import { efektSec, EFEKTLER, EfektAd, esitleSec, favoriDegistir, KATALOG, onizleme, oncekineDon, R, rastgeleDene, rk, saydam, temaAciklamasi, temaAdSec, useGorunumAyari } from '@/lib/tema';

function Onizleme({ id, genis }: { id: string; genis: number }) {
  const o = onizleme(id), g = useGorunumAyari(), acc = R.ana, acc2 = R.ana2;
  return (
    <View style={{ width: genis, height: 78, borderRadius: 14, backgroundColor: o.zemin, padding: 9, overflow: 'hidden', borderWidth: 1, borderColor: o.kenar }}>
      <View style={{ position: 'absolute', left: -20, top: -24, width: 90, height: 90, borderRadius: 45, backgroundColor: o.leke[0], opacity: 0.7 }} />
      <View style={{ position: 'absolute', right: -24, bottom: -28, width: 90, height: 90, borderRadius: 45, backgroundColor: o.leke[1] || o.leke[0], opacity: 0.6 }} />
      <View style={{ flex: 1, borderRadius: Math.min(o.rad, 12), backgroundColor: o.kart, borderWidth: 1, borderColor: o.kenar, padding: 7, gap: 4 }}>
        <View style={{ height: 5, width: '52%', borderRadius: 3, backgroundColor: o.yazi }} />
        <View style={{ height: 4, width: '78%', borderRadius: 2, backgroundColor: o.soluk }} />
        <View style={{ marginTop: 'auto', height: 10, width: '40%', borderRadius: 999, backgroundColor: acc, borderRightWidth: 14, borderRightColor: acc2 }} />
      </View>
      {g.ad === id && <View style={{ position: 'absolute', top: 6, right: 6, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.6)' }}><Text style={{ color: '#fff', fontSize: 9.5, fontWeight: '700' }}>Kullanımda</Text></View>}
    </View>
  );
}

/** Seçim sonrası: Mac Açık açık-cam altyapısını kullanır, uygulama yeniden başlar (Açık sıvı cam anahtarı gibi) */
const sec = (ad: string) => { if (temaAdSec(ad)) setTimeout(yenidenBaslat, 300); };

export function TemaSecici() {
  const g = useGorunumAyari();
  const liste = KATALOG.filter((t) => !t.arsiv), arsiv = KATALOG.filter((t) => t.arsiv), fav = g.favoriler.map((id) => KATALOG.find((t) => t.id === id)).filter(Boolean) as typeof KATALOG;
  const ad = (id: string) => KATALOG.find((t) => t.id === id)?.ad || id;
  const kart = (t: (typeof KATALOG)[number]) => {
    const on = g.ad === t.id, fv = g.favoriler.includes(t.id);
    return (
      <View key={t.id} style={{ width: '48.5%' }}>
        <Pressable onPress={() => sec(t.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={t.ad + ' teması'}
          style={({ pressed }) => ({ borderRadius: 18, padding: 3, borderWidth: 2, borderColor: on ? R.ana : 'transparent', transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <Onizleme id={t.id} genis={9999} />
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5, paddingTop: 3 }}>
          <View style={{ flex: 1 }}><Text style={{ color: R.yazi, fontSize: 13, fontWeight: '700' }}>{t.ad}</Text><Text style={[s.sub, { fontSize: 11 }]}>{temaAciklamasi(t.id)}</Text></View>
          <Pressable onPress={() => favoriDegistir(t.id)} hitSlop={10} accessibilityRole="button" accessibilityState={{ selected: fv }} accessibilityLabel={t.ad + (fv ? ' favoriden çıkar' : ' favoriye ekle')} style={{ padding: 4 }}>
            <Ikon ad="yildiz" boy={18} renk={fv ? R.ana : R.soluk} kalin={fv ? 2.6 : 1.8} />
          </Pressable>
        </View>
      </View>
    );
  };
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.sub}>Bir karta dokun, anında geçer. Mac Açık uygulamayı yeniden başlatır.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{liste.map(kart)}</View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Dugme yazi="Rastgele dene" tur="ikinci" ikon="yenile" onPress={rastgeleDene} stil={{ flex: 1 }} />
        <Dugme yazi={g.onceki ? 'Önceki: ' + ad(g.onceki) : 'Önceki temaya dön'} tur="ikinci" ikon="geri" kapali={!g.onceki} onPress={() => { if (oncekineDon()) setTimeout(yenidenBaslat, 300); }} stil={{ flex: 1 }} />
      </View>
      <Text style={{ color: R.yazi2, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 }}>EFEKT</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(Object.keys(EFEKTLER) as EfektAd[]).map((k) => {
          const on = g.efekt === k;
          return (
            <Pressable key={k} onPress={() => efektSec(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={EFEKTLER[k][0] + ' efekti, ' + EFEKTLER[k][1]}
              style={{ width: '23%', minHeight: 92, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 14, alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: on ? R.ana : rk('rgba(255,255,255,0.1)'), backgroundColor: on ? saydam(R.ana, 0.12) : rk('rgba(255,255,255,0.04)') }}>
              <EfektHalka boy={36} kalin={3} efekt={k} />
              <Text style={{ color: R.yazi, fontSize: 11.5, fontWeight: '600', textAlign: 'center' }}>{EFEKTLER[k][0]}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[s.sub, { fontSize: 11.5 }]}>Efekt vurgu rengini izler; tema değişse de seçimin kalır. Hareketi azalt açıkken halkalar durur.</Text>
      {fav.length > 0 && (
        <View style={{ gap: 6 }}>
          <Text style={{ color: R.yazi2, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 }}>FAVORİLER</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {fav.map((t) => <Pressable key={t.id} onPress={() => sec(t.id)} accessibilityRole="button" accessibilityLabel={t.ad + ' favori temasına geç'} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: g.ad === t.id ? R.ana : rk('rgba(255,255,255,0.12)') }}><Ikon ad="yildiz" boy={14} renk={R.ana} kalin={2.4} /><Text style={{ color: R.yazi, fontSize: 13 }}>{t.ad}</Text></Pressable>)}
          </View>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700' }}>Masaüstüyle eşitle</Text>
          <Text style={s.sub}>Açıkken tema adı, vurgu, efekt ve favoriler iki yönlü eşitlenir; kişisel veri gitmez. Kapalıyken telefon kendi temasını tutar.</Text>
        </View>
        <Switch value={g.esitle} onValueChange={esitleSec} trackColor={{ false: rk('#4a4a50'), true: saydam(R.ana, 0.6) }} thumbColor={g.esitle ? R.ana : rk('#c9c9cf')} accessibilityLabel="Masaüstüyle tema eşitle" />
      </View>
      <View style={{ padding: 12, borderRadius: 14, backgroundColor: rk('rgba(255,255,255,0.05)'), borderWidth: 1, borderColor: rk('rgba(255,255,255,0.10)') }}>
        <Text style={{ color: R.yazi, fontSize: 13.5, fontWeight: '700' }}>Arşiv</Text>
        <Text style={[s.sub, { fontSize: 12 }]}>Eski temalar silinmez; yenisi gelince buraya taşınır. Şimdi: {arsiv.length} tema.</Text>
        {arsiv.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>{arsiv.map(kart)}</View>}
      </View>
    </View>
  );
}
