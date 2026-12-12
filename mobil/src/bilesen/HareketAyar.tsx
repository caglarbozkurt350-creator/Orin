// Ayarlar › Hareket dili (0.9.55). Tasarım: Claude Design "Orvane hareket dili" 4. pano (ana sekme onayı 2026-12-12).
// Hareketi azalt · genel hız · menü simgeleri için önayar (önizlemeli alt sayfa) · süre ölçeği (40–1500 ms).
// Ayar yalnız bu cihazda (lib/hareket.ts); masaüstüyle ve aileyle eşitlenmez.
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { MenuIkon } from '@/bilesen/MasaustuMenu';
import { MENU_IKON } from '@/bilesen/menuIkon';
import { Dugme, s } from '@/bilesen/ortak';
import {
  AzaltAnahtari, azaltSec, HIZ, HizAnahtari, hizSec, ONAYAR, onayar, OnayarId, simgeOnayarSec, SINIR, sistemAzaltMi,
  SURELER, SureAnahtari, sureSec, sureSifirla, useAzalt, useHareketAyari,
} from '@/lib/hareket';
import { MENU } from '@/lib/menu';
import { R, saydam, rk } from '@/lib/tema';

/** Önizleme sayacı: açıkken ve hareket azaltılmamışken birkaç saniyede bir artar (simgeler bir kez oynar) */
function useTik(acik: boolean) {
  const az = useAzalt(), [n, setN] = useState(1);
  useEffect(() => { if (!acik || az) return; const t = setInterval(() => setN((x) => x + 1), 2600); return () => clearInterval(t); }, [acik, az]);
  return n;
}

function Seg<T extends string>({ l, v, sec, ad }: { l: [T, string][]; v: T; sec: (k: T) => void; ad: string }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={ad} style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 999, backgroundColor: rk('rgba(255,255,255,0.06)') }}>
      {l.map(([k, y]) => {
        const on = k === v;
        return (
          <Pressable key={k} onPress={() => sec(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={ad + ': ' + y}
            style={({ pressed }) => ({ flex: 1, minHeight: 36, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? R.ana : 'transparent', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
            <Text style={{ color: on ? '#fff' : R.yazi, fontSize: 13, fontWeight: '700' }}>{y}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Menüdeki simgeler (veri tabanlı: lib/menu.ts) */
function simgeler() {
  const L: { ik: string; ad: string }[] = [], gor = new Set<string>();
  const ekle = (ik: string | undefined, ad: string) => { if (ik && MENU_IKON[ik] && !gor.has(ik)) { gor.add(ik); L.push({ ik, ad }); } };
  MENU.forEach((k) => { ekle(k.ikon, k.ad); k.alt.forEach((a) => ekle(a.ikon, a.ad)); });
  return L;
}
const ozgunAd = (ik: string) => { const h = MENU_IKON[ik]?.[1]; return h ? onayar(h)?.ad || 'Özgün' : 'Hareketsiz'; };

function SureSatiri({ k, ad, deger }: { k: SureAnahtari; ad: string; deger: number }) {
  const [t, setT] = useState(String(deger)), [hata, setHata] = useState(false);
  useEffect(() => { setT(String(deger)); }, [deger]);
  const bitir = () => { const ok = sureSec(k, t); setHata(!ok); if (!ok) setTimeout(() => setHata(false), 2500); };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
      <Text style={{ flex: 1, color: R.yazi, fontSize: 14 }}>{ad}</Text>
      <TextInput value={t} onChangeText={setT} onEndEditing={bitir} onBlur={bitir} keyboardType="number-pad" maxLength={4} accessibilityLabel={ad + ' süresi, milisaniye'}
        style={{ width: 72, minHeight: 38, borderRadius: 10, borderWidth: 1, borderColor: hata ? '#ff3b30' : rk('rgba(255,255,255,0.16)'), color: R.yazi, textAlign: 'right', paddingHorizontal: 8, fontSize: 14 }} />
      <Text style={s.sub}>ms</Text>
    </View>
  );
}

export function HareketAyar() {
  const a = useHareketAyari(), az = useAzalt(), L = simgeler(), [sec, setSec] = useState<string | null>(null), tik = useTik(true);
  const pAd = (ik: string) => { const p = a.simge[ik]; return p ? onayar(p)!.ad : 'Özgün'; };
  const cur = sec ? L.find((x) => x.ik === sec) : null, secP: OnayarId = (sec && a.simge[sec]) || 'ozgun';
  const hata = SURELER.some(([k, , v]) => a.sure[k] !== v);
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.sub}>Menü simgeleri dokununca ve seçilince bir kez oynar. Ayar yalnız bu telefonda.</Text>
      <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700' }}>Hareketi azalt</Text>
      <Seg ad="Hareketi azalt" l={[['sistem', 'Sistem'], ['acik', 'Açık'], ['kapali', 'Kapalı']] as [AzaltAnahtari, string][]} v={a.azalt} sec={azaltSec} />
      <Text style={s.sub}>Sistem: telefonun “hareketi azalt / animasyonları kaldır” ayarını izler{sistemAzaltMi() ? ' (şu an açık)' : ''}.</Text>
      <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700' }}>Genel hız</Text>
      <Seg ad="Genel hız" l={[['yavas', 'Yavaş'], ['normal', 'Normal'], ['hizli', 'Hızlı']] as [HizAnahtari, string][]} v={a.hiz} sec={hizSec} />
      <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700', marginTop: 4 }}>Simge hareketleri</Text>
      <View style={{ borderRadius: 16, backgroundColor: rk('rgba(255,255,255,0.04)'), paddingVertical: 4 }}>
        {L.map((x) => (
          <Pressable key={x.ik} onPress={() => setSec(x.ik)} accessibilityRole="button" accessibilityLabel={x.ad + ' simgesi, hareket: ' + pAd(x.ik)}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 10, backgroundColor: pressed ? rk('rgba(255,255,255,0.06)') : 'transparent' })}>
            <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: rk('rgba(255,255,255,0.08)'), alignItems: 'center', justifyContent: 'center' }}><MenuIkon ad={x.ik} boy={18} renk={R.yazi} tetik={tik} kalin={1.9} /></View>
            <Text style={{ flex: 1, color: R.yazi, fontSize: 14 }}>{x.ad}</Text>
            <Text style={{ color: R.ana2, fontSize: 13 }}>{pAd(x.ik)}</Text>
            <Text style={{ color: rk('#6b6b73'), fontSize: 16 }}>›</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: R.yazi, fontSize: 14.5, fontWeight: '700', marginTop: 4 }}>Süre ölçeği</Text>
      <Text style={s.sub}>{SINIR[0]}–{SINIR[1]} ms; geçersiz değer varsayılana döner.</Text>
      {SURELER.map(([k, ad, , ne]) => <SureSatiri key={k} k={k} ad={ad + ' · ' + ne} deger={a.sure[k]} />)}
      {hata && <Dugme yazi="Varsayılana dön" tur="ikinci" onPress={sureSifirla} />}

      <Modal visible={!!cur} transparent animationType="slide" onRequestClose={() => setSec(null)} statusBarTranslucent navigationBarTranslucent>
        <Pressable onPress={() => setSec(null)} accessibilityLabel="Kapat" style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }} />
        {cur && <View style={{ borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: rk('#26262a'), borderTopWidth: 1, borderColor: rk('rgba(255,255,255,0.12)'), padding: 16, paddingBottom: 32, gap: 12 }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: rk('rgba(255,255,255,0.3)'), alignSelf: 'center' }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 56, height: 56, borderRadius: 17, backgroundColor: rk('rgba(255,255,255,0.1)'), alignItems: 'center', justifyContent: 'center' }}><MenuIkon ad={cur.ik} boy={28} renk={R.yazi} tetik={tik} kalin={1.8} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: R.yazi, fontSize: 16, fontWeight: '700' }}>{cur.ad}</Text>
              <Text style={s.sub}>{secP === 'ozgun' ? 'Özgün · ' + ozgunAd(cur.ik) : onayar(secP)!.ad + ' · ' + (onayar(secP)!.ms ? Math.round(onayar(secP)!.ms! * HIZ[a.hiz]) + ' ms' : 'hareketsiz')}{az ? ' · hareket azaltıldı' : ''}</Text>
            </View>
          </View>
          <ScrollView style={{ maxHeight: 340 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ONAYAR.map((p) => {
              const on = p.id === secP;
              return (
                <Pressable key={p.id} onPress={() => simgeOnayarSec(cur.ik, p.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={p.ad + ', ' + p.ac}
                  style={({ pressed }) => ({ width: '23.5%', minHeight: 64, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 12, borderWidth: 1, borderColor: on ? saydam(R.ana, 0.6) : rk('rgba(255,255,255,0.08)'), backgroundColor: on ? saydam(R.ana, 0.18) : rk('rgba(255,255,255,0.04)'), transform: [{ scale: pressed ? 0.95 : 1 }] })}>
                  <MenuIkon ad={cur.ik} boy={20} renk={R.yazi} tetik={tik} kalin={1.9} onayar={p.id} />
                  <Text style={{ color: R.yazi, fontSize: 11, fontWeight: '700' }}>{p.ad}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>}
      </Modal>
    </View>
  );
}
