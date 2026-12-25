// Ana pencere gezinme denetimi (uydurma adresler, veri yok).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const kaynak = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const m = kaynak.match(/^function gezinme\([\s\S]*?^\}/m); assert.ok(m, 'gezinme() yok');
assert.ok(kaynak.includes("win.webContents.on('will-navigate', (e, url) => gezinme("), 'pencereye bağlı değil');
const sb = {}; vm.createContext(sb); vm.runInContext(m[0], sb);
const sayfa = 'file:///C:/uydurma/renderer/index.html';
const dene = url => { let engel = false, acilan = null; sb.gezinme({ preventDefault: () => { engel = true; } }, url, sayfa, u => { acilan = u; }); return [engel, acilan]; };
assert.deepStrictEqual(dene(sayfa), [false, null]);
for (const u of ['file:///C:/uydurma/baska.html', 'file://sunucu/paylasim/x.html', 'ms-settings:x', 'data:text/html,x', 'javascript:1']) assert.deepStrictEqual(dene(u), [true, null], u);
for (const u of ['https://ornek.invalid/', 'http://ornek.invalid/']) assert.deepStrictEqual(dene(u), [true, u]);
console.log('Gezinme denetimi: tamam');
