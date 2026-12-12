// 0.9.73 · Sönük hap (accessibilityLiveRegion): "[Ad]'a atandı · Geri al". Kökte bir kez gösterilir (_layout.tsx).
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { geriAl, useHap } from '@/lib/birak';
import { R, rk, saydam } from '@/lib/tema';

export function BirakHap() {
  const h = useHap(), alt = useSafeAreaInsets().bottom;
  if (!h) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: alt + 84, alignItems: 'center', zIndex: 60 }}>
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999, backgroundColor: rk('#1b1c20'), borderWidth: 1, borderColor: R.cizgi }}>
        <Text style={{ color: R.yazi, fontSize: 13.5 }}>{h.metin}</Text>
        {!!h.geriAl && <Pressable onPress={geriAl} accessibilityRole="button" accessibilityLabel="Geri al" hitSlop={10}><Text style={{ color: saydam(R.ana, 1), fontSize: 13.5, fontWeight: '700' }}>Geri al</Text></Pressable>}
      </View>
    </View>
  );
}
