// Aile paylaşımı kapatma: buluta boş özet + boş üye listesi gider, hata olursa yeniden denenir. Yalnız uydurma veri, dosyaya yazmaz.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
(async () => {
  const gonderilen = [], kutu = { value: '' };
  let patla = true;
  const B = { aile: { eposta: 'uydurma@ornek.invalid', sira: 0, yayin: 'x', hata: '' } };
  const sb = { window: {}, console, Promise, Object, JSON, String, Date, Math, P: { telefon: () => '' }, INFO: {},
    BLS: () => B, BL: { st: null }, save() {}, render() {}, toast() {}, esc: String, call: p => p,
    bulutOzet: () => ({}), bulutUygula() {}, bulutTick() {}, document: { getElementById: () => kutu },
    API: { bulut: { aileYayin: o => { gonderilen.push(o); return patla ? Promise.reject(new Error('İnternet bağlantısı yok')) : Promise.resolve(true); } } } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'renderer', 'js', 'orv-aile.js'), 'utf8'), sb);
  const bekle = () => new Promise(r => setTimeout(r, 10));
  sb.OAI.kaydetEposta(); await bekle();
  assert.strictEqual(B.aile.kapat, 1); assert.match(B.aile.hata, /yeniden denenecek/);
  patla = false; await sb.OAI.tick();
  assert.strictEqual(B.aile.kapat, 0); assert.strictEqual(B.aile.hata, '');
  assert.strictEqual(JSON.stringify(gonderilen[1]), '{"veri":{},"uyeler":[]}');
  await sb.OAI.tick(); assert.strictEqual(gonderilen.length, 2);
  console.log('Aile paylaşımı kapatma: tamam');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
