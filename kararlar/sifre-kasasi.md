# Şifre kasası (0.9.54)

Tasarım: Claude Design "Orvane şifre kasası — tasarım" (https://claude.ai/artifact/A96tvgGtZuvLpp1DQZ45JS), ana sekme onayı 2026-12-11.

- Yalnız masaüstü, yalnız bu bilgisayar. Kasa buluta, Supabase'e, eşe, telefona ASLA gitmez; yapay zekâ / OmniRoute erişemez. `kasa.js` ağ ya da bulut modülü yüklemez; bulut/eşitleme/eş/telefon/yapay zekâ dosyaları kasayı yüklemez (smoke testi denetler).
- Dosya `Veriler\kasa.orvk`, durum.json'a girmez. Yedeğe yalnız şifreli hâli gider (haftalık, güncelleme/geri dönüş öncesi, elle). Geri yüklemede mevcut kasa önce Yedekler'e kopyalanır. Veri klasörü taşınınca kasa da taşınır.
- Ana parola kullanıcınındır, hiçbir yerde saklanmaz.
- Zarf şifreleme (ana sekme kararı 2026-12-11): kayıtlar rastgele 32 B veri anahtarıyla (DEK) şifrelenir. DEK dosyada ayrı ayrı sarılır: (a) Argon2id(ana parola) ile, (b) kurtarma anahtarıyla, (c) cihaz bağı açıksa (a) ayrıca bu Windows hesabının safeStorage/DPAPI sırrıyla birleştirilir (HKDF). Başlıkta yalnız sarılmış DEK'ler durur (`orvk: 2`).
- Ana parola değiştirme: eski parola ile (ya da "Parolamı unuttum" → kurtarma anahtarıyla) açılır, yeni parolayla yalnız DEK yeniden sarılır; kayıtlar yeniden şifrelenmez.
- Kurtarma anahtarı: kurulumda üretilir (6×5 Base32, 150 bit), bir kez gösterilir, "kâğıda yazdım" onayı, yazdırma; o ekranda ekran görüntüsü koruması zorla açık. Ayarlar'da "Yeni kurtarma anahtarı üret" (ana parola ister, eskisi geçersiz). Kurulum uyarısı: "Kurtarma anahtarını kaybedersen ve parolayı unutursan kurtarma yok" + onay kutusu.
- Cihaz bağı = ikinci adım (isteğe bağlı, varsayılan kapalı): açıkken kasa yalnız bu Windows hesabında parola + cihazla açılır; başka bilgisayarda/yeniden kurulumda yalnız kurtarma anahtarı açar (açınca cihaz bağı kapanır, uyarılır).
- E-postayla giriş ve TOTP YOK: yerel dosyada kriptografik koruma katmaz (yalnız ekran kapısı olur), e-posta buluta bağımlılık getirir.
- Anahtar türetme: Argon2id (hash-wasm, sürüm sabit 4.12.0; m=64 MiB, t=3, p=1); yoksa PBKDF2-SHA256 600 000 tur. Şifreleme AES-256-GCM, her şifrelemede rastgele 12 bayt IV; kayıt kimliği + alan AAD'dir.
- Arayüze kasanın tamamı verilmez: liste yalnız başlık bilgisi; parola yalnız tek kayıt için "göster" (süreli) ya da "kopyala" ile ana süreçte çözülür.
- Otomatik kilit varsayılan 5 dk boşta + pencere küçülünce; Windows ekran kilidi, uyku ve çıkışta her zaman. Pano 30 sn sonra (hâlâ aynıysa) temizlenir. Göster 15 sn. Kasa sayfası açıkken pencere içerik koruması (ekran görüntüsünde boş).
- 5 hatalı denemeden sonra katlanan bekleme; sayaç dosyada tutulur.
- CSV içe aktarma (Google/Chrome: name,url,username,password,note): çakışmada Atla varsayılan / Üzerine yaz (eski parola + not geçmişe) / İkisini tut. Mevcut kayıt silinmez. CSV yalnız main süreçte akış olarak okunur; kopyalanmaz, geçici dosya yazılmaz; arayüze yalnız meta (site, kullanıcı adı, sayı) gider; okunan Buffer'lar fill(0).
- Güvenli sil (ana sekme düzeltmesi 2026-12-11; önceki "çöp kutusuna gönder" kararının yerine, çünkü çöp kutusu düz metin saklar): içe aktarma bitince "CSV dosyası şifresiz duruyor. Güvenli sil?" Onaylanırsa içerik aynı boyda rastgele baytla üzerine yazılır, fsync, kalıcı silinir. Onaylanmazsa dosyaya dokunulmaz, uyarı listede kalır. SSD'de tam garanti olmadığı tek satırla söylenir + "İndirilenler ve Geri Dönüşüm Kutusu'nu da kontrol et". Silinen yol yalnız main'in kendi `dialog.showOpenDialog` sonucundan gelir; arayüzden yol kabul edilmez.
- CSV dışa aktarma aynı Google biçiminde: ana parola yeniden, klasörü kullanıcı seçer (varsayılan yok), "dosya şifresiz" uyarısı + onay kutusu. Son dışa aktarılan dosyanın yolu kasada şifreli tutulur; Ayarlar'da aynı "Güvenli sil" düğmesi.
- Tarayıcının kendi şifre deposu (Chrome Login Data vb.) doğrudan OKUNMAZ; yalnız resmî CSV dışa aktarımı.
- Hiçbir log, hata mesajı ya da konsol çıktısı parola, kullanıcı adı veya CSV içeriği yazmaz; hata metinleri sabittir (test denetler).
- Windows Hello ile hızlı açma sonraki sürüm, isteğe bağlı; ana parolanın yerine geçmez, 7 günde bir ana parola.
- Tarayıcıda otomatik doldurma yok (eklenti gerekir, kapsam dışı).

## 0.9.56 · Kaynak ve API anahtarı (ana sekme kararı 2026-12-12; tasarım panoları 11 ve 12)
- Tek kasa, ayrı kasa dosyası yok. Her kayıtta `kaynak` (Google hesabı adı; elle eklenen "Elle"). İçe aktarmada dosya başına bir kez sorulur, tüm kayıtlara uygulanır; düzenlemede kayıt başına değişir. Listede kaynak filtresi + rozet.
- Çakışma anahtarı site (host) + kullanıcı adı. Farklı kaynak → varsayılan "ikisini tut" (ad değişmez, "İki kaynakta" rozeti); aynı kaynak → varsayılan "atla". Üzerine yaz her zaman seçilebilir. Mevcut kayıt silinmez.
- Dışa aktarmada kaynağa göre seçim. API anahtarları Google CSV'ye girmez.
- Kayıt türü `tur`: parola | api. API anahtarı: servis (site), anahtar adı (kullanici), değer (parola alanında şifreli), ortam canlı/test, oluşturma + son kullanma (YYYY-AA-GG). Uyarı 30 gün sarı, 7 gün kırmızı. Tür kayıt oluşunca sabit. API anahtarları zayıf/tekrar/eski parola sayımına girmez.
- Biçim yükseltmesi: 0.9.54 kayıtları (tür yok, kaynak yok ya da "CSV") açılışta bellekte "parola" + "Elle" sayılır; dosya kayıt düzenlenince yeni alanlarla yazılır. Test: `tools/fixtures/kasa-0.9.54.orvk` (uydurma IZ- değerleri) yeni kodla açılır.

## 0.9.57 · Kullanıcı adı filtresi (pano 13, ana sekme onayı 2026-12-12)
- Kenar çubuğunda Kaynak'ın altında açılır liste + arama; kaynak/tür/kategori/sağlık/aramayla birlikte (VE). Anahtar: trim + küçük harf (Türkçe I→ı dönüşümü yok; e-posta/kullanıcı adı ASCII ağırlıklı). Boş ad ayrı seçenek.
- Kaynak değişince seçili ad o kaynakta yoksa filtre kalkar. Kilitte sıfırlanır.
- Hesap `renderer/js/orv-kasa-kullanici.js` (arayüz + `tools/kasa-test.js` ortak). Yalnız `liste()` meta'sı; yeni IPC yok.
