// Ortak PARA tutarı ayrıştırıcı (0.9.152; gram, adet, pay, oran, kur alanlarında kullanılmaz): "12.500" = 12500, "12.500,50" = 12500.5, "12,5" = 12.5, "1.75" = 1.75, "1,234.50" = 1234.5.
// Sayı aynen döner; boş → null; okunamayan → NaN. binlik=true: noktalar her zaman binlik ayracıdır (yazarken yeniden okunan alanlar).
// Yalnız okur: kayıtlı değerler değiştirilmez.
window.tutarCoz=function(x,binlik){
 if(typeof x=='number')return isFinite(x)?x:NaN;
 var s=String(x==null?'':x).replace(/\s|₺|TL$/gi,'');if(!s)return null;
 var v=s.lastIndexOf(','),n=s.lastIndexOf('.');
 if(v>n)s=s.replace(/\./g,'').replace(',','.');
 else if(v>=0)s=s.replace(/,/g,'');
 else if(binlik||/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
 return /^-?(\d+(\.\d*)?|\.\d+)$/.test(s)?+s:NaN};
