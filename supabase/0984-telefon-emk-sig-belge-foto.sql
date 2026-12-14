-- Orvane 0.9.84 · Telefon: Emeklilik, Sigorta, Belgeler, profil fotoğrafı.
-- SQL ÇALIŞTIRMAYA GEREK YOK. Yeni olaylar (foto_ese, belge_ac_iste) yalnız Çağlar'ın telefonundan orvane_olay tablosuna yazılır;
-- o tabloda tür kısıtı yoktur (yalnız kaynak kısıtı). Özet alanları (emk, sig, belge, foto) orvane_durum.veri jsonb içindedir.
-- Eşin telefonu bu türleri göndermez (mobil ES_TUR'da yok) ve eşin özetine bu alanlar girmez; orvane_aile_olay kısıtı değişmedi.
-- Bu dosya yalnız kayıt içindir: veriye, tabloya ve politikaya dokunmaz.
select 1;
