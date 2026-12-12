// Kaynak görselden (assets/kaynak-ikon.jpg) kırpılmış uygulama simgeleri üretir
const { app, nativeImage } = require('electron');
const path = require('path'), fs = require('fs');
app.whenReady().then(() => {
  const A = path.join(__dirname, '..', 'assets');
  const src = nativeImage.createFromPath(path.join(A, 'kaynak-ikon.jpg'));
  const { width } = src.getSize(), s = width / 1024;
  const crop = src.crop({ x: Math.round(196 * s), y: Math.round(196 * s), width: Math.round(632 * s), height: Math.round(632 * s) });
  fs.writeFileSync(path.join(A, 'icon.png'), crop.resize({ width: 512, height: 512, quality: 'best' }).toPNG());
  fs.writeFileSync(path.join(A, 'logo.png'), crop.resize({ width: 64, height: 64, quality: 'best' }).toPNG());
  // Windows görev çubuğu / Başlat için çok boyutlu ICO (PNG gömülü, bağımlılıksız)
  const boyutlar = [16, 24, 32, 48, 64, 128, 256];
  const pngler = boyutlar.map(n => crop.resize({ width: n, height: n, quality: 'best' }).toPNG());
  const baslik = Buffer.alloc(6 + 16 * boyutlar.length);
  baslik.writeUInt16LE(1, 2); baslik.writeUInt16LE(boyutlar.length, 4);
  let ofs = baslik.length;
  boyutlar.forEach((n, i) => {
    const o = 6 + 16 * i;
    baslik[o] = n === 256 ? 0 : n; baslik[o + 1] = n === 256 ? 0 : n;
    baslik.writeUInt16LE(1, o + 4); baslik.writeUInt16LE(32, o + 6);
    baslik.writeUInt32LE(pngler[i].length, o + 8); baslik.writeUInt32LE(ofs, o + 12);
    ofs += pngler[i].length;
  });
  fs.writeFileSync(path.join(A, 'icon.ico'), Buffer.concat([baslik, ...pngler]));
  console.log('ikon tamam', src.getSize());
  app.quit();
});
