// Ortak PARA tutarı ayrıştırıcı (0.9.152; gram, adet, pay, oran, kur alanlarında kullanılmaz): "12.500" = 12500, "12.500,50" = 12500.5, "12,5" = 12.5, "1.75" = 1.75, "1,234.50" = 1234.5.
// Sayı aynen döner; boş → null; okunamayan → NaN. binlik=true: noktalar her zaman binlik ayracıdır (yazarken yeniden okunan alanlar).
// Yalnız okur: kayıtlı değerler değiştirilmez.
window.tutarCoz=window.OrvHesap.tutarCoz;
