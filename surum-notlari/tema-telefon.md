# Telefon tema seçici (PR C)

- Ayarlar › **Tema**: Katalogdaki temalar (Gece, PR B ile Mac Koyu/Açık) önizleme kartları (renkler `tasarim/temalar/*.json` → üretilen `tema.json`), vurgu rengi (10 vurgu aynen), **Efekt** satırı, Rastgele dene, Önceki temaya dön, Favoriler, Arşiv.
- Efektler: Kapalı, Sade, Canlı, Nabız, Kesikli, Çok renkli, Çift kenar. Renkler vurguyu izler. Profil halkası (Ayarlar), eşitleniyor göstergesi (Anasayfa) ve ilerleme halkası bileşeni (`IlerlemeHalka`) kullanır. RN Animated + react-native-svg; yeni yerel modül yok (OTA uyumlu).
- Hareketi azalt açıkken ve uygulama arka plandayken halkalar durur. Pil tasarrufu ayrıca algılanmaz (expo-battery yerel modül; runtime 4'te yok).
- Temalar arası yumuşak çapraz geçiş. Mac Açık, açık-cam altyapısını kullandığı için uygulamayı yeniden başlatır.
- “Masaüstüyle eşitle”: açıkken `{ad, vurgu, efekt, esitle, favoriler, onceki}` masaüstü özetinden (`ozet.tema`) uygulanır; telefondaki seçim `tema_sec` olayıyla masaüstüne gider. Kapalıyken yalnız telefonda kalır.
- Üretici `mobilTemalar` çıktısını verir; Mac Koyu/Açık token dosyalarını PR B ekler, katalogda olan tema seçicide kendiliğinden görünür.
