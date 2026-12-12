# Şifre kasası (0.9.54)

Tasarım: Claude Design "Orvane şifre kasası — tasarım" (https://claude.ai/artifact/A96tvgGtZuvLpp1DQZ45JS), ana sekme onayı 2026-12-11.

- (0.9.59'dan beri güncel kural en altta: telefonun kendi kasası + yalnız ev ağı eşitlemesi.) Buluta, Supabase'e, eşe ASLA gitmez; yapay zekâ / OmniRoute erişemez. `kasa.js` ağ ya da bulut modülü yüklemez; bulut/eşitleme/eş/telefon/yapay zekâ dosyaları kasayı yüklemez (smoke testi denetler).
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

## 0.9.59 · Telefonda kasa, LAN eşitleme, parola ipucu (kullanıcı kararı 2026-12-12; tasarım: "Orvane telefon şifre kasası — tasarım", ana sekme onayı)
- **Önceki "kasa telefona ASLA gitmez" kuralı değişti**: telefonun KENDİ şifreli kasası olur. Buluta, Supabase'e, eşe, yapay zekâya hâlâ gitmez. Masaüstüyle yalnız ev ağında (LAN) ve kullanıcı başlatınca eşitlenir.
- Telefon kasa dosyası `kasa.orvk` (uygulama belge klasörü), `durum.json`/Supabase/OTA yedeği dışında. Zarf şifreleme masaüstüyle aynı (DEK; Argon2id ana parola + kurtarma anahtarı; AES-256-GCM, kayıt kimliği AAD). Telefonda Argon2id saf JS (@noble): m=19 MiB, t=2, p=1 (masaüstü 64 MiB; dosyalar ayrı olduğundan uyumsuzluk yok).
- Açılış varsayılan **parmak izi**: DEK, biyometrik kapılı `expo-secure-store`'da (Keystore) tutulur. Ana parola yalnız ilk kurulumda, parmak izi yoksa/başarısızsa/biyometri değişmişse ve 7 günde bir. Pano 30 sn, göster 15 sn, arka planda 1 dk sonra kilit, ekran görüntüsü kapalı.
- **Eşitleme** (`kasa-lan.js`, yalnız masaüstü ana süreç): kullanıcı "Telefonla eşitle" deyince 120 sn ömürlü http sunucusu yerel ağ adresinde açılır; QR `orvk-es:1:IP:PORT:ANAHTAR` (tek kullanımlık 32 B). İstek/yanıt AES-256-GCM, HKDF ile ayrı anahtarlar (ağ düz HTTP olsa da uçtan uca şifreli). Yalnız özel ağ/loopback adresleri; ilk başarılı eşitleme, 3 hatalı istek ya da süre dolunca kapanır. `kasa-lan.js` kasa.js'i, bulutu, Supabase'i yüklemez (kasa örneği main.js'ten verilir). Birleştirme: aynı kimlikte daha yeni `degisim` kazanır; silme izi (silindi) da eşitlenir; farklı kimlikli ama aynı site+kullanıcı+kaynak+parola kayıt çoğaltılmaz. Her eşitlemede yeni QR (kalıcı eşleşme yok): tasarımdaki doğrulama kelimeleri bu yüzden kaldırıldı, QR'ı görebilen taraf anahtarı bilir.
- Android cleartext: LAN'a düz HTTP gidebilsin diye `expo-build-properties` ile `usesCleartextTraffic` açıldı (uygulama genelinde; kasa verisi zaten uçtan uca şifreli). Yeni native modüller (runtimeVersion 3→4, eski APK OTA almaz): expo-secure-store, expo-camera, expo-clipboard, expo-document-picker, expo-screen-capture, expo-crypto, expo-build-properties → **yeni APK gerekir**.
- **Parola ipucu** (masaüstü + telefon aynı): kilit ekranında hep görünmez, küçük sönük "?" simgesi; dokununca soluk küçük yazıyla açılır, tekrar dokununca gizlenir. Şifresiz saklanır (kilit açılmadan okunmalı); kayıt sırasında ana parola istenir, ipucu parolayı ya da 4+ karakterlik bir parçasını içeriyorsa kaydedilmez. Ekle/değiştir/sil yalnız kasa açıkken.
- Testler: `node tools/kasa-test.js` (ipucu, esDisa/esIce, LAN sunucusu), `npm run test:telefon-kasa` (telefon çekirdeği + telefon↔masaüstü uçtan uca; Node 22.18+).

## 0.9.60 · Kategoriler + Siteyi aç / Programı aç (2026-12-12)
- Kayıt türü (`tur`) 10 değere genişledi: web, uygulama, eposta, banka, wifi, sunucu, veritabani, lisans, not, api. Tek tablo: `renderer/js/orv-kasa-tur.js` (masaüstü) ve `mobil/src/kasa/tur.ts` (telefon). Bilinmeyen/boş/eski "parola" → "web"; `api` özel kalır. Google CSV → "web".
- Masaüstü `siteAc(id)` ana süreçtedir: parolayı kendisi panoya koyar (30 sn), sonra `shell.openExternal` (yalnız http/https) ya da Uygulama türünde `shell.openPath` (yalnız var olan, mutlak sürücü yolundaki .exe/.lnk; UNC, argüman, tırnak yok). Parola IPC ile arayüze gitmez.
- Telefonda program yolu gösterilmez/düzenlenmez ama korunur (düzenlemede `url` verilmezse eskisi kalır). Yalnız http/https açılır.
- Native modül eklenmedi: OTA ile gelir, runtimeVersion 4.

## 0.9.61 · "Güncel" işareti (2026-12-12)
- Meta alanı `dogrulandi` (ISO tarih), şifreli kayıt meta parçasında. `dogrula(id, acik)` işareti koyar/kaldırır ve `degisim`'i ilerletir; böylece LAN eşitlemesinde (yeni `degisim` kazanır) işaret de doğru yöne taşınır.
- Parola ya da kullanıcı adı değişince `kaydetKayit` işareti düşürür; diğer alan değişimleri korur. `esIce` parolayı işaretten sonra değişmiş kaydın işaretini kabul etmez (`dogrulandi < parolaDegisim`).
- Native modül yok; OTA, runtimeVersion 4.

## 0.9.62 · Düzenleme ekranında parola hataları (2026-12-12)
- Kural: parola alanı kirliyse (yapıştırılan/üretilen) "Göster" kasadan değer ÇEKMEZ, yalnız type password/text değişir. Üretici açılıp kapanınca form ve parola taslağı korunur.
- Çekirdek: düzenlemede boş `parola` = değiştirme (eskisini silmez). Parola değişimi "Güncel" işaretini düşürür.
## 0.9.63 · Platform alanı (2026-12-12)
- `platform` (web | android | masaustu) türden ayrı meta alanı; yalnız web/uygulama/eposta/banka/api türlerinde gösterilir. Tablo: `renderer/js/orv-kasa-tur.js` (PLAT) ve `mobil/src/kasa/tur.ts` (PLATFORMLAR). Renkler: web #5aa9ff, android #ffb020, masaüstü #b18cff; yeşil "Güncel"e ayrılmıştır.
- Sınıflama: elle seçilen > kayıttaki > adresten tahmin (android:// → android, .exe/.lnk/sürücü yolu → masaüstü, http → web, tür "uygulama" → masaüstü).
- Masaüstü Android kaydını açmaz. Telefon Android'de önce parolayı panoya alır, sonra `intent:` ile paketi açmayı dener, olmazsa `market://`, sonra Play web adresi (native modül yok).
- Cihazda doğrulanmadı: `intent:` ile paket açma Linking üzerinden bazı cihazlarda doğrudan Play Store'a düşebilir.
