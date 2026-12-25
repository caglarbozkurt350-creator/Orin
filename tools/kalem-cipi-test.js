// Gider kalemi çipinin onclick'i kalem metnini yalnız veri olarak taşır (uydurma metinler, veri yok).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const oku = f => fs.readFileSync(path.join(__dirname, '..', 'renderer', 'js', f), 'utf8');
const satir = ad => oku('app.js').split(/\r?\n/).find(l => l.startsWith('function ' + ad + '('));
const sb = {}; vm.createContext(sb); vm.runInContext(satir('esc') + '\n' + satir('jq'), sb);
assert.ok(oku('orv-butce-gorunum.js').includes(`onclick="GG.gnKalem(\\''+jq(k)+'\\')"`), 'çip jq(k) kullanmalı');
const coz = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const k of ['Market', "Ayşe'nin kalemi", "a\\');x=1;//", 'ters\\bölü', '&#39;);x=1;//', '"<b>']) {
  const c = { x: 0, gelen: null, GG: { gnKalem: v => { c.gelen = v; } } };
  vm.runInNewContext(coz("GG.gnKalem('" + sb.jq(k) + "')"), c);
  assert.strictEqual(c.gelen, k); assert.strictEqual(c.x, 0);
}
console.log('Kalem çipi: tamam');
