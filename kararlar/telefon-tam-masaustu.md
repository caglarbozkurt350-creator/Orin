# Telefonda tam masaüstü: envanter (0.9.127)

Ortak yol: her sekme `durum.json` içeriğini (`S, E, D, OT...`) okur; telefonda bu veri `orvane_tam` tablosundan gelir. `renderer/` kodu aynıdır, `mobil/masaustu/kopru.js` `window.api` yerine geçer.

| Sekme | Bilgisayara özgü kanal | Telefonda |
|---|---|---|
| Anasayfa, Sağlık, İlaç, Kilo, Satın Alma, Menü & Market, Ev İşleri, Araç, Ev | yok (yalnız durum) | tam görünür |
| Bütçe, Birikim, Tasarruf, Sigortalar, FuzulEv, Emeklilik | yok (döküm ve PDF hariç) | tam görünür |
| Bordro | `bordro:oku` (dosya seçme) | tam görünür; içe aktarma bilgisayarda |
| Yatırım, Altın Hesabım | `piyasa:*` (ağ) | bilgisayarın son aldığı fiyatlarla görünür; telefondan yenilenmez |
| Günlük, Özet, Projeler, İzinler | yok | tam görünür |
| Görseller | `images:list`, yerel dosyalar | adlar görünür, resim yerine "Dosya bilgisayarda" |
| Belgeler (menüde yalnız Gece dilinde çıkar, masaüstündeki gibi) | `belge:*`, klasör açma | ağaç ve adlar görünür; dosya açılmaz (telefonun kendi Belgeler ekranındaki "Masaüstünde aç iste" yerinde) |
| Bildirimler, Güncellemeler | `surum:*`, `gelistirme:*` | bilgisayardan gelen son hal; kurma/geri dönme yok |
| Eşitleme, Ayarlar | `bulut:*`, `data:*` | görünür; ayar değişmez |
| Zamanlanmış işler | zamanlayıcı | liste görünür; işi yalnız bilgisayar çalıştırır |
| Şifre Kasası | `kasa:*` | telefonun kendi `/kasa` ekranı açılır (ev ağı) |

Telefonda teknik olarak olmayanlar: masaüstü widget'ları, tepsi, pencere düğmeleri, yerel klasör açma, sesli komut (yerel Whisper), PDF/Excel dışa aktarma. Karşılık: telefonun kendi bildirimleri ve PDF ekranları.

Gönderilmeyen eski alanlar (ekranlar okumaz, veri silinmez): `Q, DR, V, S.team, teamSel, jarvis, toplanti, isler, ada, news, orvPb, bulut`.

## Fotoğraf ve belge dosyaları (ölçüm 2026-12-24)

Görseller 172 dosya, 807,6 MB (168 resim, 4 video); Belgeler 2 dosya ve profil fotoğrafları 2 dosya, ikisi de ~0 MB.
Öneri: özgün dosyalar buluta yüklenmesin. Resimlerin küçük önizlemesi (uzun kenar 480 px, tahminen 30-60 KB; 168 resim için ~5-10 MB, ölçülmedi) yüklensin, özgünü istenince ev ağından açılsın. Belgeler küçük olduğu için istenirse doğrudan gidebilir. Supabase ücretsiz planı 1 GB dosya, 500 MB veritabanı ve aylık 5 GB indirme veriyor (supabase.com/pricing, 2026-12-24): özgünlerin tamamı alanın ~%80'ini doldurur, önizlemeler ~%1'ini. Tam veri metni birkaç yüz KB olduğundan veritabanında sorun değildir. Karar kullanıcıda.
