// Eşitleme adresi yalnız https://*.supabase.co olur; adres değişince oturum silinir. Geçici klasörde, uydurma veriyle çalışır.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), Module = require('module');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-adres-'));
const yukle = Module._load;
Module._load = function (ad, ...a) {
  if (ad === 'electron') return { app: { getPath: () => dir }, safeStorage: { isEncryptionAvailable: () => true, encryptString: s => Buffer.from(s), decryptString: b => b.toString() } };
  return yukle.call(this, ad, ...a);
};
(async () => {
try {
  const B = require('../bulut.js');
  const ses = path.join(dir, 'bulut-oturum.bin'), ac = () => fs.writeFileSync(ses, JSON.stringify({ eposta: 'uydurma@ornek.invalid' }));
  const ilk = B.status().url;
  ac();
  for (const u of ['http://uydurma.supabase.co', 'https://ornek.invalid', 'https://supabase.co.ornek.invalid', 'https://a.supabase.co@ornek.invalid', 'https://a.supabase.co:444', 'bozuk'])
    assert.throws(() => B.setCfg({ url: u, anahtar: 'x' }), /supabase\.co/, u);
  assert.strictEqual(B.status().url, ilk); assert.ok(fs.existsSync(ses));
  B.setCfg({ url: ilk + '/', anahtar: 'x' }); assert.ok(fs.existsSync(ses));
  B.setCfg({ url: 'https://uydurma-proje.supabase.co', anahtar: 'x' }); assert.ok(!fs.existsSync(ses));
  fs.writeFileSync(path.join(dir, 'bulut.json'), JSON.stringify({ url: 'http://ornek.invalid' }));
  assert.strictEqual(B.status().url, ilk);
  // Oturum yenileme: geçici sunucu hatası (500/429) oturumu silmez; yenileme anahtarı reddedilince (400/401/403) siler. Ağa çıkılmaz.
  const eski = () => fs.writeFileSync(ses, JSON.stringify({ eposta: 'uydurma@ornek.invalid', exp: 0, refresh: 'uydurma' }));
  let kod = 0; global.fetch = async () => ({ ok: false, status: kod, text: async () => '' });
  for (const k of [500, 429, 503]) { kod = k; eski(); await assert.rejects(B.pull(0)); assert.ok(fs.existsSync(ses), 'HTTP ' + k + ' oturumu sildi'); }
  for (const k of [400, 401, 403]) { kod = k; eski(); await assert.rejects(B.pull(0), /yeniden giriş/); assert.ok(!fs.existsSync(ses), 'HTTP ' + k + ' oturumu bıraktı'); }
  console.log('Eşitleme adresi ve oturum denetimi: tamam');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
})().catch(e => { console.error(e.message); process.exit(1); });
