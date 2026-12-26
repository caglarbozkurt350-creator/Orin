// Veri koruma testleri: main.js sahte Electron ile, yalnız geçici klasörde yüklenir (pencere açılmaz, gerçek veriye dokunulmaz).
// Kullanım: node tools/veri-koruma-test.js [A1 A2 ...]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), Module = require('module'), vm = require('vm');
const KOK = path.join(__dirname, '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-koruma-'));
process.env.APPDATA = process.env.LOCALAPPDATA = process.env.USERPROFILE = process.env.HOME = TMP;
process.argv.push('--smoke');

const bos = () => new Proxy(function () {}, { get: (t, k) => k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : bos(), apply: () => bos(), construct: () => bos() });
const kanal = {}, pencereler = []; let kullanici = path.join(TMP, 'u');
class Pencere {
  constructor() { const id = 100 + pencereler.length; this.one = 0; this.webContents = new Proxy({ id }, { get: (t, k) => k === 'id' ? id : bos() }); pencereler.push(this); return new Proxy(this, { get: (t, k) => k in t ? t[k] : bos() }); }
  isDestroyed() { return false; } isMinimized() { return false; } isVisible() { return true; } focus() { this.one++; } show() {} restore() {}
  static getAllWindows() { return pencereler; }
  static fromWebContents(s) { return pencereler.find(w => w.webContents.id === (s && s.id)) || pencereler[0] || null; }
}
const app = new Proxy({
  getPath: a => a === 'userData' ? kullanici : TMP, setPath: (a, p) => { if (a === 'userData') { kullanici = p; fs.mkdirSync(p, { recursive: true }); } },
  whenReady: () => new Promise(() => {}), requestSingleInstanceLock: () => true, getVersion: () => '0.0.0', isPackaged: false
}, { get: (t, k) => k in t ? t[k] : bos() });
const ipcMain = { handle: (c, f) => { kanal[c] = f; }, on: (c, f) => { kanal[c] = f; }, once: () => {}, removeHandler: () => {} };
const electron = new Proxy({ app, ipcMain, BrowserWindow: Pencere }, { get: (t, k) => k in t ? t[k] : bos() });
const yukle = Module._load;
Module._load = function (ad) { if (ad === 'electron') return electron; if (ad === 'electron-updater') return { autoUpdater: bos() }; return yukle.apply(this, arguments); };

require(path.join(KOK, 'main.js'));
const DATA = kullanici, LOC = path.join(DATA, 'konum.json'), def = path.join(DATA, 'durum.json');
const yaz = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o)); };
const oku = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const olay = id => ({ sender: { id } });
const yukleDurum = id => { const e = olay(id); kanal['state:load'](e); return e.returnValue; };
const kaydet = (id, v) => { const e = olay(id); kanal['state:saveSync'](e, v); return e.returnValue; };
let no = 0, hata = 0;
const t = (ad, ok, ek) => { if (!ok) hata++; console.log((ok ? 'geçti  ' : 'KALDI  ') + ad + (ok || !ek ? '' : ' · ' + ek)); };
const dizin = () => { const d = path.join(TMP, 'veri' + (++no)); fs.mkdirSync(d, { recursive: true }); return d; };
const konumAyarla = d => { if (d) yaz(LOC, { dir: d }); else { try { fs.unlinkSync(LOC); } catch (e) {} } };
// konum.json silinince program bilinen seçime sadık kalır; testler varsayılana data:move ile döner
const varsayilanaDon = () => { kanal['data:move'](olay(999), { dir: DATA, mode: 'use' }); try { fs.unlinkSync(def); } catch (e) {} };
const yedekler = d => { try { return fs.readdirSync(path.join(d, 'Yedekler')).map(f => oku(path.join(d, 'Yedekler', f))); } catch (e) { return []; } };

const TEST = {
  A1() {
    varsayilanaDon(); const hedef = dizin(); yaz(def, { m: 'eski' }); yaz(path.join(hedef, 'durum.json'), { m: 'oradaki' });
    yukleDurum(1); const r = kanal['data:move'](olay(1), { dir: hedef, mode: 'use' });
    const k = kaydet(1, { m: 'eski' }); // location.reload() öncesi beforeunload kaydı
    t('A1 "Oradakini kullan": yenileme öncesi kayıt seçilen dosyayı ezmez', r.ok && k.ok === false && oku(path.join(hedef, 'durum.json')).m === 'oradaki', JSON.stringify(oku(path.join(hedef, 'durum.json'))));
    const y = yukleDurum(1);
    t('A1 yenileme sonrası seçilen veri yüklenir ve kayıt açılır', y && y.m === 'oradaki' && kaydet(1, { m: 'yeni' }).ok === true && oku(path.join(hedef, 'durum.json')).m === 'yeni');
    varsayilanaDon(); yaz(def, { m: 'mevcut' }); const bosDir = dizin(); yukleDurum(1);
    kanal['data:move'](olay(1), { dir: bosDir });
    t('A1 boş klasöre taşıma: yenileme olmaz, kayıt açık kalır', kaydet(1, { m: 'devam' }).ok === true && oku(path.join(bosDir, 'durum.json')).m === 'devam');
  },
  A2() {
    const secili = dizin(); konumAyarla(secili); yaz(path.join(secili, 'durum.json'), { m: 'secili-eski' }); yaz(def, { m: 'daha-yeni' });
    yukleDurum(2); const r = kanal['data:adopt'](olay(2));
    const k = kaydet(2, { m: 'secili-eski' });
    t('A2 "Yeniyi kullan": yenileme öncesi kayıt alınan veriyi ezmez', r.ok && k.ok === false && oku(path.join(secili, 'durum.json')).m === 'daha-yeni', JSON.stringify(oku(path.join(secili, 'durum.json'))));
    const y = yukleDurum(2);
    t('A2 yenileme sonrası yeni veri yüklenir ve kayıt açılır', y && y.m === 'daha-yeni' && kaydet(2, y).ok === true);
  },
  A3() {
    const sonra = path.join(TMP, 'sonradan' + (++no)); konumAyarla(sonra);
    const y = yukleDurum(3);
    t('A3 klasör yokken boş açılır, kayıt reddedilir', y === null && kaydet(3, { bos: 1 }).ok === false);
    yaz(path.join(sonra, 'durum.json'), { m: 'gercek' }); // disk / OneDrive sonradan bağlandı
    const k = kaydet(3, { bos: 1 });
    t('A3 klasör sonradan gelince boş durum gerçek dosyayı ezmez', k.ok === false && oku(path.join(sonra, 'durum.json')).m === 'gercek', JSON.stringify(oku(path.join(sonra, 'durum.json'))));
    const i = kanal['data:info'](olay(3));
    t('A3 kullanıcıya açık uyarı verilir', /boş açıldı/.test(k.err || '') && i.warn && i.warn.kind === 'latedir', JSON.stringify([k.err, i.warn]));
    const y2 = yukleDurum(3), w = kanal['data:info'](olay(3)).warn;
    t('A3 yeniden yükleyince gerçek veri gelir, uyarı kalkar, kayıt açılır', y2 && y2.m === 'gercek' && !w && kaydet(3, y2).ok === true);
  },
  A4() {
    varsayilanaDon(); const hedef = dizin(), bugun = new Date().toISOString().slice(0, 10), eskiYedek = path.join(DATA, 'durum.yedek-' + bugun + '.json');
    yaz(eskiYedek, { m: 'ilk-yedek' }); yaz(def, { m: 'benim' }); yaz(path.join(hedef, 'durum.json'), { m: 'hedefteki' });
    yukleDurum(4); const r = kanal['data:move'](olay(4), { dir: hedef, mode: 'overwrite' });
    t('A4 "Benimkiyle değiştir": hedefteki veri Yedekler\'e kopyalanır', r.ok && oku(path.join(hedef, 'durum.json')).m === 'benim' && yedekler(hedef).some(o => o && o.m === 'hedefteki'), JSON.stringify(yedekler(hedef)));
    const adlar = fs.readdirSync(DATA).filter(f => /^durum\.yedek-/.test(f)).map(f => oku(path.join(DATA, f)).m);
    t('A4 aynı günün önceki .yedek dosyası ezilmez', oku(eskiYedek).m === 'ilk-yedek' && adlar.includes('benim'), JSON.stringify(adlar));
    const secili = dizin(); konumAyarla(secili); yaz(path.join(secili, 'durum.json'), { m: 'ezilecek' }); yaz(def, { m: 'alinan' });
    kanal['data:adopt'](olay(4));
    t('A4 "Yeniyi kullan": ezilen dosya Yedekler\'e kopyalanır', yedekler(secili).some(o => o && o.m === 'ezilecek'));
    varsayilanaDon(); const h2 = dizin(); fs.writeFileSync(path.join(DATA, 'kasa.orvk'), 'kasa-bir'); fs.writeFileSync(path.join(DATA, 'kasa.yedek-' + bugun + '.orvk'), 'kasa-eski');
    yaz(def, { m: 'x' }); kanal['data:move'](olay(4), { dir: h2 });
    t('A4 kasa .yedek dosyası da ezilmez', fs.readFileSync(path.join(DATA, 'kasa.yedek-' + bugun + '.orvk'), 'utf8') === 'kasa-eski');
  },
  A5() {
    pencereler.length = 0; pencereler.push(new Pencere()); // komutu gönderen pencere
    const gonderen = olay(pencereler[0].webContents.id);
    kanal['win:cmd'](gonderen, 'new'); // ana pencere kurulur
    const once = pencereler.length;
    kanal['win:cmd'](gonderen, 'new'); kanal['win:cmd'](gonderen, 'new');
    t('A5 "Yeni pencere" ikinci kopya açmaz, var olanı öne getirir', pencereler.length === once && pencereler.some(w => w.one > 0), 'pencere sayısı ' + once + ' → ' + pencereler.length);
  },
  A6() {
    const oku_ = f => fs.readFileSync(path.join(KOK, 'renderer', 'js', f), 'utf8');
    const but = oku_('orv-butce.js'), kural = oku_('orv-butce-kural.js');
    const satir = but.split('\n').filter(s => /^GG\.(KD=|prog=|kd=|kdHer=)/.test(s)).join('\n');
    const dengele = kural.slice(kural.indexOf('BKR.dengele=function'), kural.indexOf('// ---------- 3)'));
    const c = vm.createContext({});
    vm.runInContext('var GG={},BKR={},K=[],ST={get kayit(){return K},set kayit(v){K=v}},fnS=function(){return ST},ayK=function(x){return String(x).slice(0,7)},r2=function(x){return Math.round(x*100)/100};' +
      'var fnKaydet=function(o){var k={id:"p"+K.length,tur:o.tur,kim:o.kim,tutar:+o.tutar,kalem:o.kalem,tarih:o.tarih,not:o.not,kaynak:o.kaynak||"masaustu"};K.push(k);return k};' +
      'GG.kayitlar=function(){return K};' + satir + '\n' + dengele, c);
    const q = s => vm.runInContext(s, c), KD = 'Kayıt dışı harcama';
    const el = kaynak => ({ id: 'el', tur: 'gider', tutar: 500, kalem: KD, tarih: '2026-03-10', kaynak });
    c.el = el;
    t('A6 elle / telefondan girilen "Kayıt dışı harcama" kullanıcı kaydıdır', q('!GG.kdHer(el("masaustu"))&&!GG.kdHer(el("telefon"))'));
    t('A6 program kayıtları işaretinden tanınır', q('GG.kdHer({tur:"gider",kalem:"Market",kaynak:"bakiye"})&&GG.kdHer({tur:"gider",kalem:GG.KD,kd:"aile"})&&GG.kdHer({tur:"gider",kalem:GG.KD,kaynak:"banka"})'));
    t('A6 toplamda elle girilen de Kayıt dışı sayılır (toplam değişmez)', q('GG.kd(el("masaustu"))'));
    q('K=[el("masaustu"),{id:"pr",tur:"gider",tutar:300,kalem:GG.KD,tarih:"2026-03-31",kaynak:"bakiye",kd:"aile"}]');
    const kalan = q('BKR.dengele("2026-03",-600)');
    t('A6 dengele elle girileni küçültmez/silmez, yalnız program kaydını düşer', q('K.length===1&&K[0].id==="el"&&K[0].tutar===500') && kalan === -300, q('JSON.stringify(K)') + ' kalan ' + kalan);
    q('K=[el("masaustu")]'); q('BKR.dengele("2026-03",200)');
    t('A6 dengele eksik farkı yeni program kaydına yazar', q('K.length===2&&K[0].tutar===500&&K[1].tutar===200&&K[1].kaynak==="bakiye"'), q('JSON.stringify(K)'));
  },
  A7() {
    const d = dizin(); konumAyarla(d); yaz(def, { m: 'taşınacak' });
    yukleDurum(7); const rn = fs.renameSync;
    fs.renameSync = (a, b) => { if (path.resolve(a) === path.resolve(def)) { const e = new Error('EPERM test'); e.code = 'EPERM'; throw e; } return rn(a, b); };
    let r; try { r = kanal['data:adopt'](olay(7)); } finally { fs.renameSync = rn; }
    const k = kaydet(7, { m: 'kilit-testi' });
    t('A7 taşıma yarıda kalsa (yeniden adlandırma hatası) kayıt kilidi yine devreye girer', r && r.ok === false && k.ok === false && oku(path.join(d, 'durum.json')).m === 'taşınacak', JSON.stringify(r) + ' kayıt ' + JSON.stringify(k));
  }
};
try {
  const sec = process.argv.slice(2).filter(a => TEST[a]);
  (sec.length ? sec : Object.keys(TEST)).forEach(k => { try { TEST[k](); } catch (e) { t(k + ' çalıştı', false, e.stack); } });
} finally { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} }
console.log(hata ? 'veri koruma: ' + hata + ' test kaldı' : 'veri koruma: tamam');
process.exit(hata ? 1 : 0);
