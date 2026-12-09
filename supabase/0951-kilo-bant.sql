-- Orvane 0.9.51 · Kilo ve Bant · eşin telefonu.
-- Eşin telefonu orvane_aile_olay'a beş yeni olay türü yazar: kilo_yaz, kilo_sil, kilo_hedef, bant_hedef, bant_yaz.
-- Bu SQL çalıştırılmadan telefon güncellemesi (OTA) gönderilmemeli: tür kısıtı eşin bütün olay partisini reddeder.
-- Tür listesi mobil/src/lib/senk.ts ES_TUR ve masaüstü OAI.ES_TUR ile aynıdır (0.9.24, 0.9.26, 0.9.29 ve 0.9.44 türleri dahil). Tekrar çalıştırmak güvenlidir.
-- Çağlar'ın telefonunun kilo/bant olayları orvane_olay tablosuna gider; orada tür kısıtı yok.
-- Tablo, satır ve RLS politikaları değişmez; yalnız tür kısıtı yenilenir. Veri silinmez.

alter table public.orvane_aile_olay drop constraint if exists orvane_aile_olay_tur_check;
alter table public.orvane_aile_olay add constraint orvane_aile_olay_tur_check check (tur in (
  'es_harcama', 'es_gelir', 'es_cep_iste', 'es_ilac_kaydet', 'es_ilac_sil', 'es_ilac_al',
  'etkinlik', 'etkinlik_sil', 'ozel_gun', 'ozel_gun_sil',
  'menu_yaz', 'market_ekle', 'market_tik', 'market_temizle', 'oneri_ekle', 'oneri_karar', 'ev_ekle', 'ev_tik', 'ev_temizle', 'spor', 'es_seker',
  'altin_kaydet', 'fe_taksit', 'fe_odendi',
  'es_cep_tutar', 'es_cep_duzelt', 'es_cep_sil', 'es_cep_geri', 'es_cep_bakiye', 'es_cep_aktar',
  'birikim_ekle',
  'kilo_yaz', 'kilo_sil', 'kilo_hedef', 'bant_hedef', 'bant_yaz'
));
