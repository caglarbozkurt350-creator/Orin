# Telefondan yazma planı (2. aşama, onay bekliyor; kod yok)

**İlke:** `durum.json`'u yalnız bilgisayar yazar. Telefon dosya değil **kayıt olayı** gönderir. Hiçbir yerde "son yazan bütün dosyayı ezer" yoktur.

1. **Olay:** `orvane_tam_olay` (yalnız sahibi; eklenir, değiştirilmez): `id` (telefonda üretilir), `ts`, `bolum` (ör. `S.orvA`), `yol`, `kayit` (kayıt kimliği), `tur` (ekle / düzelt / sil), `alan: {ad: [eski, yeni]}`. Bugünkü `orvane_olay` türleri aynen çalışır.
2. **Kimlik:** kayıtların sabit kimliği olmalı. İlk iş: kimliği olmayan listeleri (dizi sırasıyla bulunanlar) saptamak. Kimliksiz listede düzeltme/silme açılmaz, yalnız ekleme açılır.
3. **Telefonda:** olay önce telefondaki kuyruğa yazılır (çevrimdışı da), ekranda "bekliyor" işaretiyle son veri üstüne bindirilir. Bilgisayar işleyip yeni veriyi yayınlayınca kuyruktan düşer.
4. **Bilgisayar kapalıysa:** olaylar sunucuda sırayla bekler, açılınca işlenir. Telefon kendi değişikliğini "bekliyor" olarak görür; eşe ve öteki ekranlara işlendikten sonra yansır.
5. **Birleştirme (alan düzeyinde):**
   - Farklı kayıt ya da aynı kaydın farklı alanı: ikisi de uygulanır.
   - Aynı alan: bilgisayardaki değer olaydaki `eski` ile aynıysa uygulanır. Değilse **çakışma**: bilgisayardaki kalır, telefondaki değer çakışma listesine yazılır, kullanıcı seçer.
   - Silme ile düzeltme çakışırsa kayıt kalır, kullanıcıya sorulur. Silinen kayıt geri alınabilsin diye olayda tam kopyası durur.
   - Aynı olay iki kez gelirse `id` ile atlanır (işlenen kimlikler `durum.json`'da, kayıtla aynı yazmada).
6. **Kayıp olmaması:** olay ancak `durum.json` diske yazıldıktan sonra "işlendi" sayılır. Toplu işleme öncesi `Yedekler`'e yedek. İşlenemeyen olay silinmez, nedeni yazılır.
7. **Bütçe kuralları:** telefon toplam ya da bakiye göndermez, yalnız kayıt gönderir. Bilgisayar masaüstünün var olan ekleme işlevlerini kullanır; sınır tek yerde denetlenir (gelir ≤ Bordro Net + SGK ödeneği). Sınırı aşan gelir bütçeye girmez, bugünkü gibi `S.orvA.gelirRed`'de saklanır ve telefonda nedeni görünür. Bakiye bildirimi gelir olmaz; fark kayıt dışı harcamadır. Otomatik kayıtları (maaş, devir, kayıt dışı) yalnız bilgisayar üretir.
8. **Sıra:** (a) ekleme, (b) düzeltme + çakışma ekranı, (c) silme. Her adımda iki taraflı eşzamanlı değişiklik, çevrimdışı kuyruk ve çift teslim testi.

**Kabul edilen sınır:** bilgisayar uzun süre kapalıysa telefon değişikliği "bekliyor" kalır. Bunu kaldırmak kuralların sunucuda da yazılmasını gerektirir; önerilmez (iki ayrı bütçe hesabı riski).
