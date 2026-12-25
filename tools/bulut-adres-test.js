// Eşitleme adresi yalnız https://*.supabase.co olur; adres değişince oturum silinir. Geçici klasörde, uydurma veriyle çalışır.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), Module = require('module');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-adres-'));
const yukle = Module._load;
Module._load = function (ad, ...a) {
  if (ad === 'electron') return { app: { getPath: () => dir }, safeStorage: { isEncryptionAvailable: () => true, encryptString: s => Buffer.from(s), decryptString: b => b.toString() } };
  return yukle.call(this, ad, ...a);
};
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
  console.log('Eşitleme adresi denetimi: tamam');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
