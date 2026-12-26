import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BirakHap } from '@/bilesen/BirakHap';
import { TemaGecis } from '@/bilesen/TemaGecis';
import { Ikon } from '@/bilesen/ortak';
import { KasaTelOnay } from '@/kasa/TelOnay';
import { apkIndir, useGuncelleme, yenidenBaslat } from '@/lib/guncelle';
import { esitle, onde } from '@/lib/senk';
import { acikMi, R, useGorunumAyari } from '@/lib/tema';

const temaDeger = () => { const T = acikMi() ? DefaultTheme : DarkTheme; return { ...T, colors: { ...T.colors, background: R.zemin, card: R.zemin, primary: R.ana, text: R.yazi, border: R.cizgi } }; };

/** Güncelleme hazırsa ekranın üstünde küçük bir şerit: "Yeniden başlat" ya da "Yeni sürümü indir" */
function GuncellemeSeridi() {
  useGorunumAyari(); // tema rengi değişince şerit de yeni renge geçsin
  const g = useGuncelleme(), ust = useSafeAreaInsets().top, [gizle, setGizle] = useState('');
  const apk = g.apk && gizle !== 'apk-' + g.apk.runtime ? g.apk : null, ota = g.bekliyor && gizle !== 'ota';
  if (!apk && !ota) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: ust + 6, left: 12, right: 12, zIndex: 50 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: R.ic, borderWidth: 1, borderColor: R.cizgi2, borderRadius: 16, paddingVertical: 8, paddingLeft: 12, paddingRight: 6, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 }}>
        <Ikon ad={apk ? 'gonder' : 'yildiz'} boy={18} renk={R.bilgi} />
        <Text style={{ flex: 1, color: R.yazi, fontSize: 13 }}>{apk ? 'Yeni Orvane sürümü (' + apk.surum + ') var' + (apk.not ? ' · ' + apk.not : '') : 'Güncelleme indirildi'}</Text>
        <Pressable onPress={() => (apk ? apkIndir(apk) : yenidenBaslat())} accessibilityRole="button" style={{ backgroundColor: R.dugme, borderRadius: 11, paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>{apk ? 'İndir' : 'Yeniden başlat'}</Text>
        </Pressable>
        <Pressable onPress={() => setGizle(apk ? 'apk-' + apk.runtime : 'ota')} accessibilityLabel="Sonra" hitSlop={8} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ikon ad="kapat" boy={16} renk={R.soluk} /></Pressable>
      </View>
    </View>
  );
}

export default function KokDuzen() {
  useGorunumAyari(); // tema değişince kök yeniden çizilsin
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(R.zemin).catch(() => {});
    esitle();
    const t = setInterval(() => { if (onde()) esitle(); }, 60000); // 60 sn'de bir, yalnız uygulama öndeyken (veri tasarrufu; öne gelince hemen eşitler)
    return () => clearInterval(t);
  }, []);
  return (
    <ThemeProvider value={temaDeger()}>
      <StatusBar style={acikMi() ? 'dark' : 'light'} />
      <View style={{ flex: 1, backgroundColor: R.zemin }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: R.zemin }, animation: 'fade' }} />
        <TemaGecis />
        <GuncellemeSeridi />
        <BirakHap />
        <KasaTelOnay />
      </View>
    </ThemeProvider>
  );
}
