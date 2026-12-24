# Telefon düzeni

- 5 sekme: Anasayfa · Ailem · İş Hayatı (ortadaki +) · Bana Özel · Bildirim. Ayarlar üstteki profil düğmesinde.
- Yazı kutusu klavyenin üstünde kalır.
- PDF'ler A4: aylık iş günü, ilaç (şeker çizelgesi + ölçüm listesi), bütçe (kayıt dışı ayrı satır).
- Bildirim: sessiz saat 22:00–08:00.
- Ailem'de Altın Hesabım ve FuzulEv kutucukları (0.9.14): salt okunur; düzenleme masaüstünde. FuzulEv gecikmesi telefonda bugüne göre hesaplanır. Kutucuk tam sayfa açar (geri ok ve Android geri Ailem'e döner); "Yeni" etiketi ilk açılışta ya da 14 gün sonra kalkar. Tutarlar elle Türkçe biçimlenir (17.500 ₺). Veri yoksa "veri yok" ve nedeni, tahmin yok. Özet 6 saatten eskiyse son güncelleme zamanı küçük yazıyla görünür.
- Google Sheets eşitlemesi (sheets.js, sync.js, queue.js, gece 00:00 işi) ve PocketBase (pb.js, giriş ekranı, Ayarlar › Sunucu): kullanıcı onayıyla kaldırıldı, 2026-12-15 (0.9.94). `durum.json` içindeki eski Sheets alanları (Q, DR, sheetStart, orvPb) silinmedi; yalnız okunmaz. Telefona giden boş `ekip` alanı da çıkarıldı.
- Tam masaüstü (0.9.127, kullanıcı kararı 2026-12-24): masaüstünün `renderer/` arayüzü telefonda WebView içinde açılır (`/masaustu`), 0.9.135'den beri yazılabilir (`telefon-yazma-plani.md`). Paket `mobil/masaustu/paketle.js` ile üretilir; **her OTA/APK öncesi `cd mobil && npm run paylas`** çalıştırılır, yoksa telefon eski arayüzü gösterir. Eşin telefonunda yoktur. Yazma planı: `kararlar/telefon-yazma-plani.md`.
