// Telefonla açma · kasa.js tarafı. Yalnız os.tmpdir() altında geçici klasör; sahte cihaz koruması; sonunda silinir.
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const kasa = require('../kasa.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orvk-tel-test-'));
const HIZLI = { ad: 'argon2id', m: 1024, t: 1, p: 1 }, P1 = 'IZ-anaparola-uzun-1', P2 = 'IZ-anaparola-uzun-2';
const makine = ad => ({ var: () => true, sifrele: b => ad + ':' + Buffer.from(b.map(x => x ^ 0x5a)).toString('hex'), coz: m => { const [a, h] = String(m).split(':'); if (a !== ad) throw new Error('x'); return Buffer.from(Buffer.from(h, 'hex').map(x => x ^ 0x5a)); } });
let saat = Date.parse('2026-12-26T12:00:00Z'), no = 0;
const yeni = (f, c) => kasa.olustur({ dosya: () => f, cihaz: c || makine('A'), simdi: () => saat, zamanla: () => {} });
const yedek = () => path.join(tmp, 'yedek', 'kasa-elle-' + (++no) + '.orvk');
const oku = f => fs.readFileSync(f, 'utf8');
const sifirlar = () => ({ kTel: crypto.randomBytes(32), p: crypto.randomBytes(32), eid: crypto.randomBytes(16), ad: 'IZ-tel', adresler: ['192.168.1.2'], telKasaVar: true });

(async () => {
  try {
    const f = path.join(tmp, 'kasa.orvk'), K = yeni(f);
    await K.kur(P1, HIZLI); K.kaydetKayit({ site: 'IZ-site', kullanici: 'IZ-kul', parola: 'IZ-parola' });
    K.kilitle(); await K.ac(P1);
    assert(!oku(f).includes('sonParola'), 'eşsiz kasaya alan eklenmez');
    assert.deepStrictEqual(K.telDurum(), { esli: false });

    // yedek alınamazsa dosya değişmez
    const o = sifirlar(), once = oku(f);
    assert.throws(() => K.telEkle(o, null), /Yedek/); assert.strictEqual(oku(f), once);
    // yazma hatasında dosya ve bellek aynı kalır
    fs.mkdirSync(f + '.yaz'); assert.throws(() => K.telEkle(o, yedek())); fs.rmdirSync(f + '.yaz');
    assert.strictEqual(oku(f), once); assert.strictEqual(K.telDurum().esli, false);

    const y = yedek(), r = K.telEkle(o, y);
    assert.strictEqual(oku(y), once, 'yedek yazmadan önceki dosya');
    assert.strictEqual(r.kPc.length, 32); assert(K.telKPc().equals(r.kPc));
    assert(K.telSirlar().p.equals(o.p));
    for (const gizli of [o.kTel, o.p, r.kPc]) for (const b of ['base64', 'hex']) assert(!oku(f).includes(gizli.toString(b)));
    assert.strictEqual(K.telDurum().sureDoldu, false);

    K.kilitle(); const sabit = oku(f);
    assert.throws(() => K.telAc(crypto.randomBytes(32)), /eşli değil/); assert.strictEqual(oku(f), sabit);
    assert.throws(() => yeni(f, makine('B')).telAc(o.kTel), /eşleştirdiğin/);
    assert.strictEqual(K.telAc(o.kTel).ok, true); assert.strictEqual(K.liste().length, 1); K.kilitle();

    saat += 7 * 864e5 + 1;
    assert.throws(() => K.telAc(o.kTel), /parolayla/); assert.strictEqual(K.telDurum().sureDoldu, true);
    K.telRed(); K.telRed(); assert.strictEqual(K.telRed().kapali, true);
    assert.throws(() => K.telKurtarHazirla(o.kTel), /kapatıldı/);
    await K.ac(P1); assert.strictEqual(K.telDurum().red, 0); assert.strictEqual(K.telDurum().sureDoldu, false); K.kilitle();

    // kurtarma: süre aşımı, iptal, yedeksiz → dosya aynı
    saat += 8 * 864e5; const k0 = oku(f);
    K.telKurtarHazirla(o.kTel); saat += 121000; await assert.rejects(K.telYeniParola(P2, yedek()), /Süre doldu/);
    K.telKurtarHazirla(o.kTel); K.telIptal(); await assert.rejects(K.telYeniParola(P2, yedek()), /Süre doldu/);
    K.telKurtarHazirla(o.kTel); await assert.rejects(K.telYeniParola(P2, null), /Yedek/);
    assert.strictEqual(oku(f), k0);
    const eski = JSON.parse(k0), y2 = yedek();
    assert.strictEqual((await K.telYeniParola(P2, y2)).ok, true); assert.strictEqual(oku(y2), k0);
    const son = JSON.parse(oku(f));
    assert.deepStrictEqual(son.sar.telefon, eski.sar.telefon); assert.deepStrictEqual(son.sar.kurtarma, eski.sar.kurtarma);
    K.kilitle(); assert((await K.ac(P1)).hata); assert.strictEqual((await K.ac(P2)).ok, true);

    assert((await K.telKaldir(P1)).hata); assert.strictEqual((await K.telKaldir(P2)).ok, true);
    K.kilitle(); assert.throws(() => K.telAc(o.kTel), /eşli değil/);

    // eski biçim kasa dönüştürülmeden açılır ve eşleştirilir
    const f2 = path.join(tmp, 'eski.orvk'); fs.copyFileSync(path.join(__dirname, 'fixtures', 'kasa-0.9.54.orvk'), f2);
    const K2 = yeni(f2); assert.strictEqual(K2.telDurum().esli, false);
    await K2.kurtarmaIleAc(oku(path.join(__dirname, 'fixtures', 'kasa-0.9.54.orvk.kurtarma')).trim(), P1);
    const o2 = sifirlar(); K2.telEkle(o2, yedek()); K2.kilitle(); assert.strictEqual(K2.telAc(o2.kTel).ok, true); assert.strictEqual(K2.liste().length, 2);
    console.log('kasa-telefon-test: tamam');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exit(1); });
