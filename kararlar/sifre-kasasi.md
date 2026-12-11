# Şifre kasası (0.9.53)

Tasarım: Claude Design "Orvane şifre kasası — tasarım" (https://claude.ai/artifact/A96tvgGtZuvLpp1DQZ45JS), ana sekme onayı 2026-12-11.

- Yalnız masaüstü, yalnız bu bilgisayar. Kasa buluta, Supabase'e, eşe, telefona ASLA gitmez; yapay zekâ / OmniRoute erişemez. `kasa.js` ağ ya da bulut modülü yüklemez; bulut/eşitleme/eş/telefon/yapay zekâ dosyaları kasayı yüklemez (smoke testi denetler).
- Dosya `Veriler\kasa.orvk`, durum.json'a girmez. Yedeğe yalnız şifreli hâli gider (haftalık, güncelleme/geri dönüş öncesi, elle). Geri yüklemede mevcut kasa önce Yedekler'e kopyalanır. Veri klasörü taşınınca kasa da taşınır.
- Ana parola kullanıcınındır, hiçbir yerde saklanmaz. Kurtarma YOK; ilk kurulumda uyarı + onay kutusu zorunlu.
- Anahtar: Argon2id (hash-wasm, sürüm sabit 4.12.0; m=64 MiB, t=3, p=1); yoksa PBKDF2-SHA256 600 000 tur. Şifreleme AES-256-GCM, her şifrelemede rastgele 12 bayt IV; kayıt kimliği + alan AAD'dir.
- Arayüze kasanın tamamı verilmez: liste yalnız başlık bilgisi; parola yalnız tek kayıt için "göster" (süreli) ya da "kopyala" ile ana süreçte çözülür.
- Otomatik kilit varsayılan 5 dk boşta + pencere küçülünce; Windows ekran kilidi, uyku ve çıkışta her zaman. Pano 30 sn sonra (hâlâ aynıysa) temizlenir. Göster 15 sn. Kasa sayfası açıkken pencere içerik koruması (ekran görüntüsünde boş).
- 5 hatalı denemeden sonra katlanan bekleme; sayaç dosyada tutulur.
- CSV içe aktarma (Google/Chrome: name,url,username,password,note): çakışmada Atla varsayılan / Üzerine yaz (eski parola + not geçmişe) / İkisini tut. Mevcut kayıt silinmez. "CSV'yi sil" yalnız kullanıcı düğmeye basıp onaylayınca, `shell.trashItem` ile çöp kutusuna; kalıcı silme yapılmaz.
- CSV dışa aktarma aynı Google biçiminde: ana parola yeniden, klasörü kullanıcı seçer (varsayılan yok), "dosya şifresiz" uyarısı + onay kutusu.
- Hiçbir log, hata mesajı ya da konsol çıktısı parola, kullanıcı adı veya CSV içeriği yazmaz; hata metinleri sabittir (test denetler).
- Windows Hello / DPAPI hızlı açma sonraki sürüm, isteğe bağlı; ana parolanın yerine geçmez, 7 günde bir ana parola.
- Tarayıcıda otomatik doldurma yok (eklenti gerekir, kapsam dışı).
