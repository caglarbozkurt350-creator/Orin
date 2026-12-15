# Orvane · Alınan Kararlar (dizin)

Genel kurallar burada; ayrıntı `kararlar/` altında konu başına. Bu dosyalar kayıttır; alt sekmeler okumaz (en önemli kurallar `CLAUDE.md`'de, işe özel olanlar brief'te).
Son güncelleme: 2026-11-27 · Sürüm 0.9.11

## Genel kurallar

1. Kullanıcıyla her zaman Türkçe konuş.
2. (Kaldırıldı, 2026-12-15) Eski "hiçbir özellik silinmez" kuralı iptal. Gereksiz özellik ve kod kanıtla önerilir, kullanıcı onaylayınca kaldırılır. Kullanıcı verisi silinmez.
3. `durum.json`'a dışarıdan yazmadan önce Orvane kapalı mı bak ve Yedekler'e yedek al.
4. PR birleştirme, derleme ve yayın yalnız ana sekmede: ana sekme denetler (testler, sürüm notu) ve yapar; alt sekmeler birleştirmez, yayınlamaz. Önemli olanlar kullanıcıya sorulur (gerçek veri, yeni APK, onaylı sürüm, özellik silme).
5. Ana sekme kod yazmaz; işler alt sekmelerde yapılır, raporlar "Orvane · Raporlar"da toplanır.
6. Bordro verisi ve şirket hesabı kayıtları buluta/telefona gitmez (şifre kasası ayrı: bkz. kararlar/sifre-kasasi.md 0.9.59). 2026-12-16: aile bütçesi ve sağlık verisi de buluta gitmez; eş senkronu ve kilo/bant bulut eşitlemesi kaldırılacak (kullanıcı kararı).
7. Yapay zekâ çalışanları varsayılan KAPALI (manuel mod).
8. İçinde bulunulan aya, istenmedikçe banka dökümü eklenmez.
9. Kayıt dışı gelir olmaz; gelir bellidir (Bordro Net + SGK; avans ve BES sınır dışı gelir). Bildirimde fazla görünen bakiye hesap hatasıdır. Kasım 2026'dan itibaren ay kalanı devreder.

## Konu dosyaları

- [calisma-duzeni](kararlar/calisma-duzeni.md) — ana/alt sekme düzeni, dallar, sürüm notu
- [yayin](kararlar/yayin.md) — sürüm yayını, onaylı sürümler, APK/EAS
- [veri-guvenlik](kararlar/veri-guvenlik.md) — durum.json, yedek, gizli klasörler, eşitleme
- [yapay-zeka](kararlar/yapay-zeka.md) — çalışanlar, onay zinciri, fiyat kaynakları
- [arayuz](kararlar/arayuz.md) — masaüstü tasarım, menü sırası, temalar
- [butce](kararlar/butce.md) — Aile Bütçesi, bakiye bildir, maaş, banka dökümü, Altın Hesabım
- [saglik](kararlar/saglik.md) — ilaç, şeker
- [aile-profili](kararlar/aile-profili.md) — eşin telefonu, görünürlük
- [telefon](kararlar/telefon.md) — telefon sekmeleri, PDF, bildirim
- [is-gunleri-izin](kararlar/is-gunleri-izin.md) — izin kuralları
- [sifre-kasasi](kararlar/sifre-kasasi.md) — şifre kasası (yalnız bu bilgisayar, kasa.orvk, CSV içe/dışa aktarma)
