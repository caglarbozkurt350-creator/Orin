-- Orvane 0.9.26 · Altın Hesabım ve FuzulEv iki eşin ortak kaydı.
-- Eşin telefonu orvane_aile_olay'a üç yeni olay türü yazar: altin_kaydet, fe_taksit, fe_odendi.
-- Bu SQL çalıştırılmadan telefon güncellemesi (OTA) gönderilmemeli: tür kısıtı eşin bütün olay partisini reddeder.
-- Tür listesi mobil/src/lib/senk.ts ES_TUR ve masaüstü OAI.ES_TUR ile aynıdır (0.9.24 türleri dahil). Tekrar çalıştırmak güvenlidir.
-- Tablo, satır ve RLS politikaları değişmez; yalnız tür kısıtı yenilenir. Veri silinmez.

alter table public.orvane_aile_olay drop constraint if exists orvane_aile_olay_tur_check;
alter table public.orvane_aile_olay add constraint orvane_aile_olay_tur_check check (tur in (
  'es_harcama', 'es_gelir', 'es_cep_iste', 'es_ilac_kaydet', 'es_ilac_sil', 'es_ilac_al',
  'etkinlik', 'etkinlik_sil', 'ozel_gun', 'ozel_gun_sil',
  'menu_yaz', 'market_ekle', 'market_tik', 'market_temizle', 'oneri_ekle', 'oneri_karar', 'ev_ekle', 'ev_tik', 'ev_temizle', 'spor', 'es_seker',
  'altin_kaydet', 'fe_taksit', 'fe_odendi'
));
