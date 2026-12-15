# Arayüz (masaüstü)

- 0.8.0 tasarımı: cam paneller, Inter, 6 tema rengi (Turuncu, Nane, Okyanus, Lavanta, Gül, Altın); tema yalnız vurgu rengini değiştirir.
- (Kaldırıldı, 2026-12-15) "Hiçbir eski özellik silinmez" kuralı iptal: gereksiz özellik kanıtla önerilir, kullanıcı onaylayınca kaldırılır. Kullanıcı verisi silinmez.
- Sol menü sırası: Anasayfa · Ailem · İş Günleri (altında Görseller, İzinler en sonda) · Bordro · Merkez · Ekip (altında Görevler, Onaylar; onay rozeti Ekip simgesinde) · Zamanlanmış işler.
- Ailem sekmelerinde çalışan adı yok: Bütçe, Aylık Bütçe, Altın Hesabım, FuzulEv, Sağlık, İlaç Planı, Menü & Market, Satın Alma, Ev İşleri.
- Animasyonlar "Hareketi azalt" ayarına uyar.
- Değişim gösterimi: ▲ / ▼; yeşil lehine, kırmızı aleyhine (kesintide artış kırmızı).
- 0.9.21: 4 sıvı cam paleti (Lime Soda, Ultraviolet, Solar Flare, Glacier) eklendi. Sıvı palet zemini değiştirir, paneller koyu cam kalır. Varsayılan Lime Soda (bir kez). Yazı tipi Plus Jakarta Sans; soluk yazılar açık ve kalın, rakamlar sabit genişlikte. Açık zeminli tam liquid glass sonraki aşama: ekran ekran, her biri testli.
- 0.9.22: Açık sıvı cam (deneysel, varsayılan kapalı): şimdilik yalnız Anasayfa; html.orv-acik yalnız ayar açık ve Anasayfa'dayken gelir. Renkler tools/acik-uret.js ile kuraldan üretilir; yeni sayfa açığa çevrilince araca o sayfanın CSS'i eklenir ve kontrast testi (≥4,5) o sayfayı da kapsar. Lime acc #0a845f, Solar acc #d4460f (beyaz yazı okunurluğu).
- 0.9.23: Ekip (Ekip, Hiyerarşi, Görevler, Onaylar) ve yapay zekâ çalışan altyapısı programdan tamamen kaldırıldı (Çağlar'ın isteği). Ailem sayfaları çalışansız; kartlar konuyla adlanır. Zamanlanmış işler programın kendi kontrolleri olarak kalır. Telefon özeti uyum için boş `ekip` gönderir; telefondaki Ekip sekmeleri telefon güncellemesinde kalkar.
- 0.9.23: Sol menü sabit dar (fare üzerine gelince açılmaz); alt başlıklar simgenin yanında yelpazede çıkar. Açık sıvı cam tüm sayfalarda; üretici kuralları :where() ile kaynakla aynı özgüllükte yazar.
- 0.9.24: Sol menünün altındaki Ç (profil) satırı kaldırıldı. Telefonda ekip kalıntıları (Ekip, Görevler, çalışan sayfaları, görsel ve fotoğraflar, görev/onay bildirimleri) tamamen kaldırıldı; Bildirim › Gözden kaçanlar artık azalan ilaç stoku ve eşitleme hatasını gösterir.
- Haberler (Şirket haberleri, Google Haberler çekme): kullanıcı onayıyla kaldırıldı, 2026-12-15 (0.9.94).
- 2026-12-16: Kural 9 daraltıldı: yalnız tamamen yeni ekran Claude Design'dan geçer; var olan ekrandaki küçük değişiklikler doğrudan kodlanır (kullanıcı onayı).
- Tema tekleştirme: Gece teması, Lime/Ultraviolet/Solar/Glacier sıvı cam paletleri, eski cam (cam.js/cam.css), motion.js, `togTheme` ve eski tema seçicileri kullanıcı onayıyla kaldırıldı, 2026-12-15 (0.9.95). Tek tema modülü orv-tema.js (6 Mac teması). Kayıtlı `S.tema.ad` 'gece' ise açılışta 'mac-koyu'ya eşlenir; alan silinmez. Mac Açık, orv-acik.js/css'e dayandığı için onlar durur.
