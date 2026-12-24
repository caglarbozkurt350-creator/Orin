# Veri ve güvenlik

- Ana veri: bilgisayardaki `durum.json` (veri klasörü; `konum.json` yedeği LocalAppData'da). Kayıtlar diske zorla yazılır (fsync).
- `durum.json`'a dışarıdan yazmadan önce Orvane kapalı mı bakılır ve Yedekler'e yedek alınır.
- Bordro verisi yalnız bu bilgisayarda; buluta ve telefona gitmez.
- Gizli klasörler: `Belgelerim\Finans` yalnız Finans Uzmanı, `Belgelerim\Sağlık` yalnız Sağlıklı Yaşam Koçu.
- Şirket hesabındaki kayıtlar telefona gönderilmez.
- PocketBase oturumu (0.7.25): Windows şifrelemesiyle saklanır, şifre yazılmaz, çevrimdışı açılış. Görevler ve zamanlanmış işler PocketBase'e yazılır.
- Telefon eşitlemesi Supabase ile; 60 sn'de bir, yalnız uygulama öndeyken; özet yalnız değişince indirilir.

## Girilen veri kaybolmaz (kullanıcı kararı, 2026-11-27)

- **Veri girişleri doğrudur; hata hesapta ve kuralda aranır.** Kullanıcının girdiği kayıtlar gerçek veride değiştirilmez ve silinmez: gelir, gider, bakiye bildirimi, bordro, altın, FuzulEv, ilaç vb. Hata kodun hesaplarında aranır: toplamlar, maaş + SGK sınırı, ay devri, otomatik kayıtlar, çift sayma, bakiye hesabı.
- **Programın kendi ürettiği kayıtlar düzeltilebilir.** Bunlar otomatik maaş, kayıt dışı harcama/gelir, devir, geçmiş ay dengesi gibi kayıtlardır. Önce yedek alınır, eski değer kayıtta kalır (`eski: [{t, ts}]` ya da not) ve düzeltme raporda listelenir.
- Hatalı görünen bir kullanıcı kaydı silinmez; işaretlenir (ör. "sınır dışı") ya da raporda sorulur. Silmek gerekiyorsa önce kullanıcıya sorulur.
- Her yazmadan önce `Yedekler`'e yedek alınır. Kurulumda ve içe aktarmada mevcut kayıtlar aynen kalır. Kurulumdan önce ve sonra kayıt sayıları karşılaştırılıp raporda yazılır.
- Kod: düzenleme ekranları kaydederken düzenlenmeyen alanları korur. Bu ekranlar gelir/gider, altın, FuzulEv taksiti ve sözleşmesi, bakiye bildir. Gelmeyen alan eski değerinde kalır; yalnız bilerek boşaltılan alan silinir. Reddedilen kayıtta formdaki değerler kalır. Sınırı aşan telefon geliri bütçeye yazılmaz ama olduğu gibi saklanır (`S.orvA.gelirRed`). Testler `orv-butce-koruma-test.js`'te.
- Hiçbir denemede gerçek dışı veri kullanılmaz (2026-12-05): uydurma/örnek kayıt programa, durum.json'a, telefona, buluta ve kullanıcıya gösterilen ekran/tasarıma girmez; otomatik testler yalnız geçici, ayrı veri klasöründe çalışır.
- Bulut özetinde iş saatleri (`gun`: L/T/OT/D) ve proje adları (`proj`) gidebilir; bunlar şirket verisi sayılmaz (kullanıcı kararı 2026-12-14). Bordro tutarları ve şirket (`kim:'sirket'`) kayıtları yine gitmez.
- `durum.json` okunamazsa boş durumla üstüne yazılmaz; bozuk dosya kopyalanır, en yeni geçerli yedek yüklenir, yedek yoksa kayıt kilitlenir (0.9.80).
- "Telefona gitmez" kuralı Emeklilik, Sigorta ve Belgeler için kalktı (kullanıcı kararı 2026-12-14): telefonda tam görünür (özet `emk`, `sig`, `belge`). Belge dosya içeriği buluta yüklenmez, Bordro klasörü gitmez; telefon `belge_ac_iste` ile ister, masaüstü dosyayı kendisi açar. Eşin telefonuna gitmez (0.9.84).
- Profil fotoğrafı masaüstü ile telefon arasında iki yönlü eşitlenir (kullanıcı kararı 2026-12-14; olay `foto_ese`, özet `aile.foto`, 256 px). Aynı fotoğraf karma (FNV-1a) ile tanınır, ikinci kez yüklenmez/kopyalanmaz; eşin telefonuna gitmez (0.9.84).
- Sesli komut (0.9.98, kullanıcı kararı 2026-12-16): konuşma yalnız yerel Whisper (whisper.cpp) ile çözülür; ses buluta/yapay zekâya gitmez ve diske kalıcı yazılmaz (geçici wav iş bitince silinir). Model/motor pakete gömülmez, Ayarlar'dan indirilir (SHA256 doğrulanır). Mikrofon izni yalnız kendi ses sayfasına. 1. aşama yalnız OKUMA (gezinme + soru/cevap); kayıt yazan komut yok. Cevap balonu sayı gösterebilir (yalnız kullanıcı sorunca, ~9 sn).
- Sesle kayıt (0.9.99, kullanıcı kararı 2026-12-17): yalnız kilo, ilaç alındı, harcama ve fazla mesai; kural tabanlı eşleme, her kayıttan önce Kaydet/Düzelt/İptal onay kartı, 10 sn Geri al; mevcut ekleme fonksiyonları kullanılır (yeni veri yolu yok). Bordro, şirket verisi ve eşleşmeyen alanlar sesle yazılmaz ("ekranı açayım"). Değer yalnız söylenenden alınır.
- 2026-12-17 kullanıcı kararı: 'YZ varsayılan kapalı' kuralı kalktı (YZ ajanları kaldırıldı).
- 2026-12-20 (kullanıcı kararı): Kural 10'dan **aile bütçesi çıkarıldı**: eşle bulut üzerinden paylaşılabilir. Bordro, şirket verisi ve sağlık yine buluta/eşe gitmez. Eşin telefon özetine araç ve ev giderleri de girer (ad, tutar, vade, geciken; plaka/adres/poliçe girmez), 0.9.122.
- 2026-12-21 (kullanıcı kararı): Bordro maaş gelir kaydı (`br<ay>` kimlikli) eşin aile özetinde kalır, ama yalnız "Maaş" adı, net tutar ve tarih gider. Kesinti, brüt, SGK/vergi, şirket, sicil, bordro kalemleri, ay adı/not/kasa ayrıntısı gitmez (0.9.125, `orv-aile.js` hareket; test `orv-es-ozet-test.js`).
- 2026-12-24 (kullanıcı kararı): **Kendi telefonu için bulut yasağı kalktı.** Bordro, sağlık ve şirket verisi dahil `durum.json` içeriği kullanıcının kendi hesabına (`orvane_tam`, RLS: yalnız sahibi) gider; uçtan uca şifreleme yok. Yukarıdaki "Bordro yalnız bu bilgisayarda", "Şirket kayıtları telefona gönderilmez" ve "Bordro klasörü gitmez" satırları kendi telefonu için geçersizdir, **eş için aynen geçerlidir**. Parola, API anahtarı, token/oturum, şifre kasası, fotoğraf ve belge dosyaları gitmez (0.9.127, `tam-yayin.js`; RLS testi `tools/rls-test.js`). Çıkışta telefondaki tam veri silinir; Android yedeğine girmez (`allowBackup:false`).
