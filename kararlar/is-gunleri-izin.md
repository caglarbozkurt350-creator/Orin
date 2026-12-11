# İş Günleri / İzinler

- İzin kuralları: hafta sonu, resmî tatil, dolu gün atlanır; refakat hakkı sınırı; raporun 4.+ günleri ayrı işaretlenir.
- Telefondan girilen iş kaydı/izin masaüstüne aynı kurallarla işlenir.
- 0.9.52 · Cumartesi bağlama: Cumartesi işveren iznidir (yarım gün; çalışılmaz, yıllık izinden düşmez, eksik gün sayılmaz). İstisna yalnız yıllık izin: izin bloğu hafta sonuna bitişikse (Cuma yıllık izin ya da Cuma tam gün resmî tatil ve öncesi yıllık izin; Pazartesi yıllık izin ya da Pazartesi tatil ve sonrası izin). Arife yarım iş günüdür, bağlamayı keser; arifenin kendisi yıllık izin girildiyse bağlar o hafta sonunun Cumartesisi de yıllık izinden 1 gün düşer. Örnek: 31.12.2026 Perşembe izin + 1.1.2027 Cuma tatil → 2 gün. Aynı Cumartesi bir kez düşer; kalan izin 0 ise düşülmez; Pazar ve resmî tatil hiç düşmez.
- Düşüm hesapla gösterilir ("Cumartesi (bağlama)"); izin kayıtları değişmez. Kalan = hak + devreden − Ayarlar›Kullanılan (değişmedi; "Kullanılan" işverenden alınan rakamdır, Cumartesiler içindedir, kayıtlar ayrıca düşülmez). Kayıtlardan hesaplanan kullanım kartta bilgi olarak durur; fark varsa "Kayıtlara göre X gün, girilen Y". Önizleme ve köprü planları kuralla hesaplanır.
- Hesap: masaüstü `renderer/js/orv-izin-cumartesi.js`, telefon önizlemesi `mobil/src/lib/izinCumartesi.ts` (aynı kural; telefon tatil listesi data.js HO ile birlikte güncellenir).
