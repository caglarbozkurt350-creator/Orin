# Orvane

Bu kurallar her oturumda kendiliğinden yüklenir. Alt sekmeler `kararlar/` klasörünü okumaz; işe özel kurallar ana sekmenin brief'inde gelir.

## Temel kurallar

1. Kullanıcıyla Türkçe konuş.
2. Kullanılmayan, ölü ya da çift özellik ve kod kaldırılabilir; önce kanıtla önerilir, kullanıcı onaylar (kaldırma sırasında sürüm notuna yazılır). Kullanıcı verisi bu kapsamda değildir: kural 3 geçerli.
3. Kullanıcının girdiği veriler değiştirilmez, silinmez. Veri doğrudur; hata hesapta ve kuralda aranır. Yalnız programın ürettiği kayıtlar (otomatik maaş, kayıt dışı, devir) düzeltilebilir; eski değer nota yazılır.
4. `durum.json`'a yazmadan önce Orvane kapalı olmalı ve `Veriler\Yedekler`'e yedek alınmalı.
5. PR birleştirme, yayın, kurulum ve telefon OTA yalnız ana sekmede. Alt sekme PR açar; birleştirmez, yayınlamaz.
6. Bütçe: aylık gelir ≤ Bordro Net Ödenen + SGK ödeneği. Gelir eklenmeden gelir artmaz. Bakiye bildirimi gelire eklenmez; aradaki fark kayıt dışı harcamadır.
7. Hiçbir denemede gerçek dışı veri kullanılmaz: uydurma/örnek kayıt programa, `durum.json`'a, telefona, buluta ve kullanıcıya gösterilen ekran/tasarıma girmez. Otomatik testler yalnız geçici, ayrı veri klasöründe çalışır ve iz bırakmaz. Masaüstü `npm run smoke`, telefon `cd mobil && npx tsc --noEmit`.
8. Her değişikliğe kısa Türkçe sürüm notu: `surum-notlari/<sürüm>.md`.
9. Tamamen yeni ekran önce Claude Design'da tasarlanır; ana sekme onaylamadan kodlanmaz. Var olan ekrandaki küçük değişiklik (düğme, alan, metin, tema ayarı) tasarımsız doğrudan kodlanır.
10. Kullanıcının **kendi telefonu** için bulut eşitlemesi serbesttir: bordro, sağlık, şirket verisi dahil (kendi hesabı + RLS, uçtan uca şifreleme yok; kullanıcı kararı 2026-12-24). Eşe bordro, şirket ve sağlık verisi yine gitmez. Parola, API anahtarı, token/oturum ve şifre kasası hiçbir zaman gitmez. Aile bütçesi bu kuralın dışındadır: eşle bulut üzerinden paylaşılabilir (kullanıcı kararı 2026-12-20).

## Çalışma düzeni

- Ana sekme yalnız kısa öneri ve soru sorar; işleri alt sekmelere verir, denetler, birleştirir, yayınlar.
- `KARARLAR.md` ve `kararlar/*.md` kayıt içindir. Yalnız ana sekme, büyük güncellemelerde (yeni sürüm hattı, mimari değişiklik) okur.
- Yeni karar ilgili `kararlar/` dosyasına eklenir; her işe dokunan büyük bir kuralsa buraya da eklenir.
