# Smoke kararsızlığı (yayın akışı)

- Kök neden: `orv-altin-yerlesim-test.js` pencereyi 1024/1280/1440 px yapıp sabit 350 ms bekliyordu; yavaş CI'da boyut oturmadan ölçüm yapılıyor ("pencere 1024 px oldu"), yeniden denemede geçiyordu.
- Düzeltme: `smoke:boyut` pencere gerçekten istenen boyuta gelene dek bekler (en çok 8 sn); test de `innerWidth` hedefe gelene dek koşul bekler. Test kapatılmadı, silinmedi.
- Hata çıktısı: "SMOKE HATA (N test düştü)" ve her düşen test `✗` ile adıyla yazılır.
- Yeni `smoke-test.yml`: yayın yapmadan yalnız smoke'u windows-latest'te çalıştırır (`claude/smoke-**` dalına push ve elle).
