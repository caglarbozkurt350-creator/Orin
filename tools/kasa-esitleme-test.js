// 0.9.149 · Kasa eşitleme hatırlatıcısı: bekleyen değişiklik sayımı. Uydurma kasa, yalnız geçici klasör; sonunda silinir.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), crypto = require('crypto');
const kasa = require('../kasa'), lan = require('../kasa-lan');
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'orvk-es-')), dosya = path.join(d, 'kasa.orvk');
let hata = 0; const t = (ad, ok) => { if (!ok) { hata++; console.log('  ✗ ' + ad); } };
(async () => {
  const P = 'Deneme-Parola-12345';
  const K = kasa.olustur({ dosya: () => dosya, yedekDizin: () => path.join(d, 'y') });
  await K.kur(P, kasa._argon() ? { ad: 'argon2id', m: 1024, t: 1, p: 1 } : undefined);
  t('yeni kasada bekleyen yok', K.durum().esBekle === 0 && K.durum().ayar.esSor === true);
  const a = K.kaydetKayit({ site: 'Deneme', kullanici: 'u', parola: 'x1' }).id; K.kaydetKayit({ id: a, site: 'Deneme', kullanici: 'u2', parola: '' });
  t('ekle + düzenle aynı kayıt: 1 bekleyen', K.durum().esBekle === 1);
  const gelen = K.esDisa()[0]; K.esIce([{ id: crypto.randomUUID(), m: Object.assign({}, gelen.m, { site: 'Telefondan' }), s: gelen.s }]);
  t('eşitlemeyle gelen kayıt sayılmaz', K.durum().esBekle === 1);
  K.esErtele(); t('bugün sorma', K.durum().esErtelendi === true);
  K.esTamam(K.esBekleyen()); const d1 = K.durum();
  t('başarılı eşitleme sayacı ve ertelemeyi sıfırlar', d1.esBekle === 0 && !d1.esErtelendi && !!d1.esSon);
  K.sil(a); t('silme sayılır', K.durum().esBekle === 1); K.geriAl(a); t('geri alma aynı kayıt', K.durum().esBekle === 1);
  t('kasa dosyasında yalnız kayıt kimliği durur', JSON.stringify(JSON.parse(fs.readFileSync(dosya, 'utf8')).es.bek) === JSON.stringify([a]));
  K.kilitle(); t('kilitliyken sayı verilmez', K.durum().esBekle === 0);
  await K.ac(P); t('yeniden açınca bekleyen korunur', K.durum().esBekle === 1);
  // yerel ağ eşitlemesi (127.0.0.1) başarılı olunca bekleyen düşer
  const L = lan.olustur(K, { ip: () => '127.0.0.1' }), r = await L.baslat(), [, , ip, port, anahtar] = r.icerik.split(':');
  const k = Buffer.from(anahtar, 'base64'), kIst = Buffer.from(crypto.hkdfSync('sha256', k, Buffer.alloc(0), 'orvk-es-istek', 32));
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', kIst, iv); c.setAAD(Buffer.from('orvk-es-istek'));
  const ct = Buffer.concat([c.update(JSON.stringify({ kayitlar: [] })), c.final()]);
  await new Promise(ok => { const q = http.request({ host: ip, port: +port, path: '/es', method: 'POST' }, res => { res.resume(); res.on('end', ok); }); q.end(JSON.stringify({ n: Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64') })); });
  await new Promise(s => setTimeout(s, 100));
  t('telefonla eşitleme sonrası bekleyen 0', K.durum().esBekle === 0 && L.durum().sonuc && L.durum().sonuc.ok === true);
  L.dur(); K.kilitle();
  // eşitlemeyi sor kapatılınca "bekliyor" işareti hemen temizlenir (arayüz işlevi, sahte çağrıyla)
  const satir = fs.readFileSync(path.join(__dirname, '../renderer/js/orv-kasa.js'), 'utf8').split('\n').find(s => s.startsWith('KS.ayarYaz='));
  const pc = [], KS = {}; new Function('KS', 'KI', 'cagir', 'st', 'ciz', 'tst', satir)(KS, { pc: v => pc.push(v) }, () => Promise.resolve({ ayar: {} }), {}, () => {}, () => {});
  KS.ayarYaz('esSor', true); KS.ayarYaz('esSor', false); await new Promise(s => setTimeout(s, 10));
  t('eşitlemeyi sor kapanınca bekliyor işareti temizlenir', pc.length === 1 && pc[0] === false);
})().catch(e => { hata++; console.log('  ✗ ' + e.stack); }).finally(() => {
  fs.rmSync(d, { recursive: true, force: true });
  console.log(hata ? 'KASA EŞİTLEME HATA (' + hata + ')' : 'KASA EŞİTLEME TAMAM'); process.exit(hata ? 1 : 0);
});
