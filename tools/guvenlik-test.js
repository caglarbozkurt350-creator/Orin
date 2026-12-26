// Güncelleme imzası, ana süreç denetimleri, adresler. Yalnız geçici klasör, geçici anahtar, uydurma veri.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), crypto = require('crypto'), assert = require('assert');
const KOK = path.join(__dirname, '..'), imza = require('../imza'), G = require('../guvenlik'), ADRES = require('../adresler'), surum = require('../surum'), IMZALA = require('./imzala');
const oku = f => fs.readFileSync(path.join(KOK, f), 'utf8');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-guv-'));
const yaz = (ad, v) => { const f = path.join(T, ad); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v || 'x'); return f; };
const atar = async (f, ad) => { let h = null; try { await f(); } catch (e) { h = e; } assert.ok(h, ad + ': hata bekleniyordu'); };

(async () => {
  // ---- İmza ----
  const k = IMZALA.uret(path.join(T, 'anahtar')), ozel = fs.readFileSync(k.dosya, 'utf8');
  const baska = crypto.generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' });
  const icerik = Buffer.from('uydurma kurulum'), sha = crypto.createHash('sha512').update(icerik).digest('base64');
  const iyi = imza.imzala('2.0.0', sha, ozel);
  imza.dogrula(iyi, '2.0.0', sha, k.acik);
  await atar(() => imza.dogrula(iyi, '2.0.1', sha, k.acik), 'başka sürüme taşınan imza');
  await atar(() => imza.dogrula(Object.assign({}, iyi, { v: '2.0.1' }), '2.0.1', sha, k.acik), 'sürümü değiştirilen imza');
  await atar(() => imza.dogrula(iyi, '2.0.0', sha + 'x', k.acik), 'başka dosya');
  await atar(() => imza.dogrula(imza.imzala('2.0.0', sha, baska), '2.0.0', sha, k.acik), 'başka anahtar');
  await atar(() => imza.dogrula(null, '2.0.0', sha, k.acik), 'imzasız');
  assert.strictEqual(IMZALA.disarida(path.join(T, 'anahtar')), true); assert.strictEqual(IMZALA.disarida(KOK), false);
  const dist = path.join(T, 'dist'); yaz('dist/Orvane-Kurulum-2.0.0.exe', icerik);
  await IMZALA.imzalaDist('2.0.0', dist, k.dosya, k.acik);
  imza.dogrula(JSON.parse(fs.readFileSync(path.join(dist, imza.DOSYA), 'utf8')), '2.0.0', sha, k.acik);

  // ---- surum.js yolu (sahte ağ) ----
  const asilFetch = global.fetch; let imzaKaydi = null, indirilen = 0;
  global.fetch = async url => {
    if (url.endsWith('latest.yml')) return { ok: true, text: async () => 'path: Orvane-Kurulum-2.0.0.exe\nsha512: ' + sha + '\n' };
    if (url.endsWith(imza.DOSYA)) return imzaKaydi ? { ok: true, json: async () => imzaKaydi } : { ok: false, status: 404 };
    indirilen++; return { ok: true, body: new ReadableStream({ start(c) { c.enqueue(new Uint8Array(icerik)); c.close(); } }), headers: { get: () => String(icerik.length) } };
  };
  try {
    const d = path.join(T, 'inen'), test = { anahtar: k.acik };
    await atar(() => surum.indir('2.0.0', d, null, test), 'imzasız sürüm');
    imzaKaydi = imza.imzala('2.0.0', sha, baska); await atar(() => surum.indir('2.0.0', d, null, test), 'yanlış imza');
    imzaKaydi = imza.imzala('1.9.0', sha, ozel); await atar(() => surum.indir('2.0.0', d, null, test), 'eski sürümün imzası');
    assert.strictEqual(indirilen, 0, 'imza doğrulanmadan indirildi');
    imzaKaydi = iyi; const exe = await surum.indir('2.0.0', d, null, test); await surum.yenidenDenetle(exe);
    fs.writeFileSync(exe, 'degistirildi'); await atar(() => surum.yenidenDenetle(exe), 'onaydan sonra değişen dosya');
    imzaKaydi = null; assert.ok(await surum.indir('2.0.0', d, null, { anahtar: '' }), 'anahtar yokken eski davranış');
  } finally { global.fetch = asilFetch; }

  // ---- electron-updater yolu (sahte güncelleyici) ----
  const dosya = yaz('up/kurulum.exe', icerik);
  const kur = (cur, kayit) => {
    const L = {}, olay = [], u = { on: (a, f) => { L[a] = f; }, indirme: 0, downloadUpdate: async () => { u.indirme++; } };
    const B = imza.bagla(u, { anahtar: k.acik, cur, izinli: () => true, getir: async () => { if (!kayit) throw new Error('imza yok'); return kayit; }, indiriliyor: () => olay.push('in'), durduruldu: () => olay.push('dur'), hazir: () => olay.push('hazir'), hata: () => olay.push('hata') });
    return { u, L, B, olay };
  };
  const bilgi = v => ({ version: v, sha512: sha, files: [{ sha512: sha }], downloadedFile: dosya });
  let x = kur('1.0.0', iyi);
  assert.deepStrictEqual([x.u.autoDownload, x.u.autoInstallOnAppQuit, x.u.allowDowngrade], [false, false, false]);
  await x.L['update-available'](bilgi('2.0.0')); await x.L['update-downloaded'](bilgi('2.0.0'));
  assert.deepStrictEqual(x.olay, ['in', 'hazir']); assert.strictEqual(await x.B.hazirDogrula(), '2.0.0');
  fs.writeFileSync(dosya, 'degistirildi'); await atar(() => x.B.hazirDogrula(), 'indikten sonra değişen dosya'); fs.writeFileSync(dosya, icerik);
  for (const [cur, kayit, v] of [['1.0.0', null, '2.0.0'], ['1.0.0', imza.imzala('2.0.0', sha, baska), '2.0.0'], ['3.0.0', iyi, '2.0.0'], ['2.0.0', iyi, '2.0.0']]) {
    x = kur(cur, kayit); await x.L['update-available'](bilgi(v));
    assert.deepStrictEqual([x.u.indirme, x.olay], [0, ['hata']]); await atar(() => x.B.hazirDogrula(), 'kurulmaz');
  }
  x = kur('1.0.0', iyi); await x.L['update-available'](Object.assign(bilgi('2.0.0'), { files: [{ sha512: sha }, { sha512: 'baska' }] })); assert.strictEqual(x.u.indirme, 0);
  const main = oku('main.js');
  assert.ok(/update:install[^\n]*kurOnayi\(v\)[^\n]*IMZALI\.hazirDogrula\(\)[^\n]*quitAndInstall/.test(main), 'onaydan sonra yeniden denetim yok');
  assert.ok(/await kurOnayi\(v\)[^\n]*surum\.yenidenDenetle\(exe\)/.test(main), 'geri dönüşte onaydan sonra denetim yok');

  // ---- Deneme modu (--smoke/--seed): ret paketli olup olmamaya bağlı değil ----
  assert.ok(/const DENEME = SMOKE \|\| SEED\b/.test(main), 'deneme modu tanımı yok');
  for (const [kanal, ret] of [['surum:don', 'throw new Error\\(DENEME_RET\\)'], ['update:check', 'return \\{'], ['update:install', 'return \\{'], ['update:resume', 'return \\{'], ['fs:open', 'return DENEME_RET']]) {
    assert.ok(new RegExp("ipcMain\\.handle\\('" + kanal + "', (wrap\\()?(async )?\\([^)]*\\) => \\{\\s*if \\(DENEME\\) " + ret).test(main), kanal + ': ilk satırda deneme reddi yok');
  }
  assert.ok(main.includes('if (!DENEME) try { updater = require('), 'deneme modunda güncelleyici yükleniyor');
  assert.ok(main.includes('shell: DENEME ? null :'), 'kasa dışarı açma deneme modunda kapalı değil');
  for (const s of main.split('\n')) if (/shell\.(openExternal|openPath|showItemInFolder|trashItem)\(/.test(s)) assert.ok(/DENEME/.test(s) || /G\.acilabilir/.test(s), 'korumasız dış açma: ' + s.trim().slice(0, 80));
  assert.ok(/listesinde yok[\s\S]*?surum\.indir\(/.test(main), 'geri dönüşte liste denetimi yok');
  assert.ok(/async function indir\([^)]*\) \{\s*if \(DENEME\) throw/.test(oku('surum.js')), 'surum.indir deneme reddi yok');
  for (const a of ['--smoke', '--seed']) {
    const r = require('child_process').spawnSync(process.execPath, ['-e', "require(process.argv[1]).indir('2.0.0',process.argv[2]).catch(e=>process.stdout.write(e.message))", path.join(KOK, 'surum.js'), path.join(T, 'deneme'), a], { encoding: 'utf8' });
    assert.strictEqual(r.stdout, 'Deneme modunda kapalı', a);
  }

  // ---- Adresler tek kaynaktan ----
  const pj = JSON.parse(oku('package.json')); assert.deepStrictEqual([pj.build.publish.owner, pj.build.publish.repo], [ADRES.SAHIP, ADRES.DEPO]);
  assert.ok(oku('mobil/src/veri/adresler.ts').includes("'" + ADRES.APK_BILGI + "'"));
  for (const f of ['main.js', 'surum.js', 'imza.js', 'tools/yayin.js', 'tools/arsivle.js', 'mobil/src/lib/guncelle.ts']) assert.ok(!/githubusercontent\.com|github\.com\//.test(oku(f)), 'elle yazılı adres: ' + f);

  // ---- Dosya açma / klasör onayı ----
  const kok = path.join(T, 'izinli'), resim = yaz('izinli/a.png'), exe = yaz('izinli/a.exe'), dis = yaz('disari/b.png');
  assert.ok(G.acilabilir(resim, [kok])); assert.ok(G.acilabilir(kok, [kok]));
  for (const p of [exe, dis, path.join(kok, '..', 'disari', 'b.png'), '\\\\sunucu\\paylas\\a.png', '//sunucu/paylas/a.png', 'a.png', null, path.join(kok, 'yok.png')]) assert.ok(!G.acilabilir(p, [kok]), String(p));
  const depoF = path.join(T, 'ud', 'klasorler.json'), D = G.klasorDeposu(depoF, () => [kok, '']);
  assert.ok(D.onayli(kok) && !D.onayli(path.join(T, 'disari')));
  D.ekle(path.join(T, 'disari')); assert.ok(G.klasorDeposu(depoF, () => []).onayli(path.join(T, 'disari')));
  assert.ok(G.notAdi('Not (2).txt')); for (const f of ['..\\a.txt', '../a.txt', 'a.exe', 'C:a.txt', '', null]) assert.ok(!G.notAdi(f), String(f));

  // ---- IPC göndereni, izinler, pencere ayarları ----
  const sayfa = require('url').pathToFileURL(path.join(KOK, 'renderer', 'index.html')).href;
  assert.ok(G.kendiSayfa(sayfa + '#x', KOK));
  for (const u of ['https://ornek.invalid/', 'data:text/html,x', require('url').pathToFileURL(path.join(T, 'a.html')).href, '']) assert.ok(!G.kendiSayfa(u, KOK), u);
  assert.ok(G.izinVer('notifications', sayfa, KOK) && G.izinVer('clipboard-sanitized-write', sayfa, KOK));
  for (const i of ['geolocation', 'openExternal', 'fileSystem', 'clipboard-read', 'midi', 'hid', 'serial', 'usb']) assert.ok(!G.izinVer(i, sayfa, KOK), i);
  assert.ok(!G.izinVer('notifications', 'https://ornek.invalid/', KOK));
  for (const f of ['main.js', 'arka-plan.js', 'ses-motor.js', 'yazili-giris.js']) assert.ok(!oku(f).includes('sandbox: false'), f);
  assert.ok(main.includes("app.on('web-contents-created'"));

  // ---- Ses motoru ----
  const ses = require('../ses-motor'), m = yaz('motor/whisper-cli.exe', 'exe'), dll = yaz('motor/ggml.dll', 'dll'), h = s => crypto.createHash('sha256').update(s).digest('hex');
  const liste = { 'whisper-cli.exe': h('exe'), 'ggml.dll': h('dll') };
  await ses.motorDogrula(m, liste);
  fs.writeFileSync(dll, 'degisti'); await atar(() => ses.motorDogrula(m, liste), 'değişen dll'); fs.writeFileSync(dll, 'dll');
  yaz('motor/yabanci.dll'); await atar(() => ses.motorDogrula(m, liste), 'fazladan dll');
  await atar(() => ses.motorDogrula(m), 'sabit özetle uyuşmayan exe');

  // ---- Telefon olayı kimlikleri ----
  const tel = oku('renderer/js/orv-tel-yaz.js'), kb = tel.match(/var KIMLIK=[\s\S]*?(?=\/\/ Bütçeye dokunan)/); assert.ok(kb);
  const sb = { TEL: {} }; vm.createContext(sb); vm.runInContext(kb[0], sb);
  assert.ok(sb.TEL.kimlikTemiz([{ y: ['S', 'orvA', 'ilacAl', '2026-01-01|i1'], ekle: { id: 'a-1', not: "Kasım'da <deneme>" } }]));
  for (const p of [[{ y: ['S', "x')"] }], [{ y: ['S'], ekle: { id: "x');alert(1);//" } }], [{ y: ['S'], ekle: [{ kod: '"><img>' }] }]]) assert.ok(!sb.TEL.kimlikTemiz(p), JSON.stringify(p));

  // ---- Proje başlangıcı boş; kayıtlı liste aynen ----
  const d = {}; vm.createContext(d); vm.runInContext(oku('renderer/js/data.js'), d);
  assert.strictEqual(Object.keys(d.PR0).length, 0); assert.strictEqual(d.sampleE, undefined);
  const yukle = oku('renderer/js/app.js').match(/PR=st\.PR\|\|JSON\.parse\(JSON\.stringify\(PR0\)\)/); assert.ok(yukle);
  d.st = { PR: { SY99: [['99.00.00.01', 'Deneme']] } }; const once = JSON.stringify(d.st);
  vm.runInContext(yukle[0], d); assert.strictEqual(JSON.stringify(d.PR), JSON.stringify(d.st.PR)); assert.strictEqual(JSON.stringify(d.st), once);

  // ---- İzlenen görsel klasörü: yalnız ana süreçte onaylı klasör ----
  {
    const izli = path.join(T, 'gorsel-onayli'); yaz('gorsel-onayli/a.jpg'); yaz('gorsel-diger/b.jpg');
    const diger = path.join(T, 'gorsel-diger');
    const M = require('../belge-izlenen').kur({ ayarYolu: path.join(T, 'izlenen.json'), varsayilan: () => ({}), izinli: d => d === izli });
    assert.strictEqual(M.dosyaYolu('gorsel', 'a.jpg', izli), path.join(izli, 'a.jpg'));
    assert.strictEqual(M.dosyaYolu('gorsel', 'b.jpg', diger), null);
    assert.strictEqual(M.klasor('gorsel', diger), '');
    const g = M.liste({ gorsel: diger }).turler.find(x => x.tur === 'gorsel'); assert.strictEqual(g.durum, 'secilmedi');
    assert.strictEqual(M.isaretle('gorsel', ['b.jpg'], false, diger), false);
    assert.ok(/izinli:\s*d => klasorler\(\)\.onayli\(d\)/.test(oku('main.js')));
  }

  fs.rmSync(T, { recursive: true, force: true });
  console.log('Güvenlik testleri: tamam');
})().catch(e => { try { fs.rmSync(T, { recursive: true, force: true }); } catch (x) {} console.error(e); process.exit(1); });
