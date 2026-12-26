// Ana kaydırma alanı: yapışan bölüm çubuğu (Sağlık) konumu buradan okur ve buraya kaydırır.
import { Animated } from 'react-native';

export const kaydirma = {
  y: new Animated.Value(0), simdi: 0, sc: null as null | { current: unknown },
  dinle: new Set<(y: number) => void>(),
  koy(y: number) { this.simdi = y; this.y.setValue(y); this.dinle.forEach((f) => f(y)); },
};
