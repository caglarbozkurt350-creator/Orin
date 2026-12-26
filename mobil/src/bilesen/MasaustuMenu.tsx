// Masaüstü menüsünün telefondaki aynısı (0.9.49 · Ayarlar › Alt çubuk › Masaüstü): altta 5 ana sekmeli cam dock
// (Anasayfa · Ailem · Finans · İş Günleri · Merkez; degradeli kare simge + ad, İş Günleri'nde takvim yaprağı),
// hemen üstünde seçili ana sekmenin alt sekmeleri (hap). Simgeler masaüstüyle aynı SVG (menuIkon.ts).
// Hareket (0.9.55): simge dokununca ve seçilince bir kez oynar (Ayarlar › Hareket dili önayarı ya da özgün hareket).
// "Hareketi azalt" (sistem ya da Ayarlar) açıksa simgeler durur, seçim kayması olmadan değişir.
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop, SvgXml } from 'react-native-svg';
import { Ikon } from '@/bilesen/ortak';
import { Hareket, MENU_IKON } from '@/bilesen/menuIkon';
import { useGezinti } from '@/lib/gezinti';
import { aktifOge, altGor, katBul, katGit, MENU, MenuKat, MenuOge, ogeGit } from '@/lib/menu';
import { OnayarId, oynat, simgeHareketi, tekDonusum, useAzalt, useHareketAyari, EGRI, sure, YERLI } from '@/lib/hareket';
import { useRol } from '@/lib/rol';
import { acikMi, R, saydam, rk, YZ } from '@/lib/tema';

/** "Hareketi azalt": işletim sistemi + Ayarlar › Hareket dili (0.9.55, lib/hareket.ts) */
export const useHareketAzalt = useAzalt;

/**
 * Masaüstü simgesi (0.9.55): sürekli döngü yok. Dokununca (tetik değişince) ve seçili olunca BİR KEZ oynar.
 * Hareket: Ayarlar › Hareket dili'nde seçilen önayar, yoksa simgenin özgün hareketi (menuIkon.ts › Hareket).
 */
export function MenuIkon({ ad, boy = 20, renk = '#fff', oyna = false, tetik = 0, kalin = 2.2, onayar }: { ad: string; boy?: number; renk?: string; oyna?: boolean; tetik?: number; kalin?: number; onayar?: OnayarId }) {
  const az = useAzalt(), ayar = useHareketAyari(), v = useRef(new Animated.Value(0)).current, x = MENU_IKON[ad];
  const ozgun: Hareket = x ? x[1] : '';
  const hk = onayar ? simgeHareketi(ad, ozgun, { ...ayar, simge: { ...ayar.simge, [ad]: onayar } }) : simgeHareketi(ad, ozgun, ayar);
  useEffect(() => {
    if (az || !hk.h || (!tetik && !oyna)) { v.stopAnimation(); v.setValue(0); return; }
    oynat(v, hk.ms, hk.egri);
  }, [tetik, oyna]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!x) return <Ikon ad={ad} boy={boy} renk={renk} kalin={kalin - 0.2} />; // telefona özgü öğe (Bana Özel): telefon simgesi
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round" stroke-linejoin="round">${x[0].replace(/ class="[^"]*"/g, '')}</svg>`;
  return <Animated.View style={{ width: boy, height: boy, transform: az ? [] : tekDonusum(hk.h, v) }}><SvgXml xml={xml} width={boy} height={boy} /></Animated.View>;
}

/** Ana sekme kutucuğu: degradeli kare (köşe %30) içinde beyaz simge; İş Günleri'nde takvim yaprağı (GÜN / sayı) */
const GUN = ['PAZ', 'PZT', 'SAL', 'ÇAR', 'PER', 'CUM', 'CMT'];
function Kutu({ k, on, tetik, boy = 36 }: { k: MenuKat; on: boolean; tetik: number; boy?: number }) {
  const renk = k.tarih ? ['#5fe0f5', '#0e7fa8'] : k.renk || [R.ana2, R.ana], id = 'mk-' + k.id, bugun = new Date();
  return (
    <View style={{ width: boy, height: boy, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 5, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
      <Svg width={boy} height={boy} style={{ position: 'absolute' }}>
        <Defs><LinearGradient id={id} x1="0.2" y1="0" x2="0.6" y2="1"><Stop offset="0" stopColor={renk[0]} /><Stop offset="1" stopColor={renk[1]} /></LinearGradient></Defs>
        <Rect x={0} y={0} width={boy} height={boy} rx={boy * 0.3} fill={`url(#${id})`} />
        <Rect x={0.5} y={0.5} width={boy - 1} height={boy - 1} rx={boy * 0.3} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1} />
      </Svg>
      {k.tarih ? <>
        <Text style={{ color: '#fff', opacity: 0.85, fontSize: YZ.xs, lineHeight: 13, fontWeight: '700' }} maxFontSizeMultiplier={1}>{GUN[bugun.getDay()]}</Text>
        <Text style={{ color: '#fff', fontSize: YZ.m, lineHeight: 17, fontWeight: '700' }} maxFontSizeMultiplier={1}>{bugun.getDate()}</Text>
      </> : <MenuIkon ad={k.ikon || 'liste'} boy={20} oyna={on} tetik={tetik} />}
    </View>
  );
}

/** A9: seçilen ana sekme kutucuğu yayla yükselir */
function Secili({ on, children }: { on: boolean; children: React.ReactNode }) {
  const az = useAzalt(), v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    if (az) { v.setValue(on ? 1 : 0); return; }
    Animated.timing(v, { toValue: on ? 1 : 0, duration: sure('orta'), easing: EGRI.yay, useNativeDriver: YERLI }).start();
  }, [on, az, v]);
  return <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }}>{children}</Animated.View>;
}

function masaustundeNot(a: MenuOge) { Alert.alert(a.ad, 'Bu sayfa şimdilik yalnız masaüstünde. Telefonda karşılığı eklenince menüden açılır.'); }

/** Hap: seçili ana sekmenin alt sekmeleri (masaüstündeki gibi seçili ana sekmenin hemen üstünde) */
function Hap({ k, oge }: { k: MenuKat; oge: string | null }) {
  const es = useRol() === 'es', L = altGor(k, es), [tetik, setTetik] = useState<Record<string, number>>({});
  const sc = useRef<ComponentRef<typeof ScrollView>>(null), yer = useRef<Record<string, number>>({});
  // seçili öğe şeridin görünmeyen kısmında kalmasın
  useEffect(() => { const t = setTimeout(() => sc.current?.scrollTo({ x: Math.max(0, (yer.current[oge || ''] || 0) - 80), animated: false }), 60); return () => clearTimeout(t); }, [oge, k.id]);
  if (L.length < 2) return null;
  return (
    <ScrollView ref={sc} horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel={k.ad + ' alt sekmeleri'}
      style={{ flexGrow: 0, maxWidth: '100%' }} contentContainerStyle={{ gap: 4, padding: 4, borderRadius: 26, backgroundColor: rk('rgba(40,40,44,0.96)'), borderWidth: 1, borderColor: R.cizgi2 }}>
      {L.map((a) => {
        const on = a.id === oge, yok = !a.hedef;
        return (
          <Pressable key={a.id} onLayout={(e) => { yer.current[a.id] = e.nativeEvent.layout.x; }} onPress={() => { setTetik((t) => ({ ...t, [a.id]: (t[a.id] || 0) + 1 })); if (!ogeGit(a)) masaustundeNot(a); }}
            accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={a.ad + (yok ? ', yalnız masaüstünde' : a.tel ? ', yalnız telefonda' : '')}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 12, borderRadius: 22, opacity: yok ? 0.5 : 1, backgroundColor: on ? saydam(R.ana, 0.22) : 'transparent', transform: [{ scale: pressed ? 0.95 : 1 }] })}>
            <MenuIkon ad={a.ikon} boy={17} renk={a.renk} oyna={on} tetik={tetik[a.id] || 0} />
            <Text style={{ color: on ? (acikMi() ? R.yazi : '#fff') : rk('#d2d2d7'), fontSize: YZ.s, fontWeight: on ? '700' : '500' }}>{a.ad}</Text>
            {yok && <Ikon ad="bilgi" boy={12} renk={R.yazi2} />}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Masaüstü düzeni alt menü: hap + dock. Hap yüksekliği içerik altına boşluk bırakmak için dışarı verilir (MASAUSTU_MENU_H). */
export const MASAUSTU_MENU_H = 72 + 8 + 54;
export function MasaustuMenu({ bildirim, secili }: { bildirim: number; secili?: { kat: string; oge: string } }) {
  const d = useGezinti((x) => x), { kat, oge } = secili || aktifOge(d), k = katBul(kat);
  const W = Math.min(useWindowDimensions().width - 24, 420), alt = useSafeAreaInsets().bottom;
  const [tetik, setTetik] = useState<Record<string, number>>({});
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(alt, 8) + 10, paddingHorizontal: 12, alignItems: 'center', gap: 8, zIndex: 4 }}>
      {k && <Hap k={k} oge={oge} />}
      <View accessibilityRole="tablist" style={{ width: W, height: 72, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, borderRadius: 26, backgroundColor: rk('rgba(40,40,44,0.96)'), borderWidth: 1.2, borderColor: R.cizgi }}>
        {MENU.map((m) => {
          const on = m.id === kat, n = m.id === 'merkez' ? bildirim : 0;
          return (
            <Pressable key={m.id} onPress={() => { setTetik((t) => ({ ...t, [m.id]: (t[m.id] || 0) + 1 })); katGit(m); }}
              accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={m.ad + (n ? ', ' + n + ' okunmamış bildirim' : '')}
              style={({ pressed }) => ({ flex: 1, height: 64, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 4, gap: 3, transform: [{ scale: pressed ? 0.94 : 1 }] })}>
              <Secili on={on}><Kutu k={m} on={on} tetik={tetik[m.id] || 0} /></Secili>
              <Text numberOfLines={1} style={{ color: on ? (acikMi() ? R.yazi : '#fff') : rk('#c9c9cf'), fontSize: YZ.xs, fontWeight: '500' }} adjustsFontSizeToFit minimumFontScale={0.9} maxFontSizeMultiplier={1.15}>{m.ad}</Text>
              {on && <View pointerEvents="none" style={{ position: 'absolute', bottom: 1, width: 5, height: 5, borderRadius: 2.5, backgroundColor: acikMi() ? R.yazi : '#fff', shadowColor: '#fff', shadowOpacity: 0.9, shadowRadius: 4, elevation: 2 }} />}
              {n > 0 && <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: '18%', minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: R.ana, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: rk('#2c2c30') }}><Text style={{ color: '#fff', fontSize: YZ.xs, lineHeight: 14, fontWeight: '700' }}>{n > 9 ? '9+' : n}</Text></View>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
