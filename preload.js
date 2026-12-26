// Orvane · arayüz ile ana süreç arasındaki güvenli köprü
const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('api', {
  info: () => ipcRenderer.sendSync('app:info'),
  load: () => ipcRenderer.sendSync('state:load'),
  loadUyari: () => ipcRenderer.sendSync('state:uyari'),
  save: v => ipcRenderer.invoke('state:save', v),
  saveSync: v => ipcRenderer.sendSync('state:saveSync', v),
  notes: {
    list: dir => ipcRenderer.invoke('notes:list', dir),
    save: o => ipcRenderer.invoke('notes:save', o),
    del: o => ipcRenderer.invoke('notes:delete', o)
  },
  izlenen: {
    liste: o => ipcRenderer.invoke('izlenen:liste', o), sec: o => ipcRenderer.invoke('izlenen:sec', o),
    varsayilan: o => ipcRenderer.invoke('izlenen:varsayilan', o), isaretle: o => ipcRenderer.invoke('izlenen:isaretle', o),
    oku: o => ipcRenderer.invoke('izlenen:oku', o), kopyala: o => ipcRenderer.invoke('izlenen:kopyala', o), ac: o => ipcRenderer.invoke('izlenen:ac', o)
  },
  belge: {
    liste: () => ipcRenderer.invoke('belge:liste'),
    ekle: o => ipcRenderer.invoke('belge:ekle', o),
    kopyala: o => ipcRenderer.invoke('belge:kopyala', o),
    tasi: o => ipcRenderer.invoke('belge:tasi', o),
    kaldir: o => ipcRenderer.invoke('belge:kaldir', o),
    klasorEkle: o => ipcRenderer.invoke('belge:klasorEkle', o),
    klasorAd: o => ipcRenderer.invoke('belge:klasorAd', o),
    ac: o => ipcRenderer.invoke('belge:ac', o),
    adDegis: o => ipcRenderer.invoke('belge:adDegis', o),
    veri: o => ipcRenderer.invoke('belge:veri', o),
    sec: () => ipcRenderer.invoke('belge:sec'),
    klasorAc: o => ipcRenderer.invoke('belge:klasorAc', o),
    faturaOku: o => ipcRenderer.invoke('fatura:oku', o),
    geriYukle: o => ipcRenderer.invoke('belge:geriYukle', o),
    icerik: o => ipcRenderer.invoke('belge:icerik', o),
    goster: o => ipcRenderer.invoke('belge:goster', o),
    yol: f => { try { return webUtils.getPathForFile(f) || ''; } catch (e) { return ''; } }
  },
  foto: {
    sec: kim => ipcRenderer.invoke('foto:sec', kim),
    kaydet: o => ipcRenderer.invoke('foto:kaydet', o),
    oku: ad => ipcRenderer.invoke('foto:oku', ad),
    sil: ad => ipcRenderer.invoke('foto:sil', ad)
  },
  images: dir => ipcRenderer.invoke('images:list', dir),
  data: {
    info: () => ipcRenderer.invoke('data:info'),
    move: (dir, mode) => ipcRenderer.invoke('data:move', { dir, mode }),
    backup: () => ipcRenderer.invoke('data:backup'),
    adopt: () => ipcRenderer.invoke('data:adopt'),
    dismiss: () => ipcRenderer.invoke('data:dismiss')
  },
  exp: { xlsx: o => ipcRenderer.invoke('exp:xlsx', o), pdf: o => ipcRenderer.invoke('exp:pdf', o), pdfKlasor: o => ipcRenderer.invoke('exp:pdfKlasor', o) },
  update: { check: () => ipcRenderer.invoke('update:check'), install: () => ipcRenderer.invoke('update:install'), resume: () => ipcRenderer.invoke('update:resume'), on: fn => ipcRenderer.on('upd', (e, s) => fn(s)) },
  surum: { liste: () => ipcRenderer.invoke('surum:liste'), don: v => ipcRenderer.invoke('surum:don', v), on: fn => ipcRenderer.on('surum:ilerle', (e, s) => fn(s)) },
  pickFolder: cur => ipcRenderer.invoke('fs:pickFolder', cur),
  openPath: p => ipcRenderer.invoke('fs:open', p),
  external: url => ipcRenderer.invoke('shell:external', url),
  win: (cmd, arg) => ipcRenderer.send('win:cmd', cmd, arg),
  iceaktar: { liste: () => ipcRenderer.invoke('iceaktar:liste'), tamam: (ad) => ipcRenderer.invoke('iceaktar:tamam', ad) },
  dokum: { sec: (yol) => ipcRenderer.invoke('dokum:sec', yol), veri: (o) => ipcRenderer.invoke('dokum:veri', o), yedek: () => ipcRenderer.invoke('dokum:yedek') },
  bordro: { oku: () => ipcRenderer.invoke('bordro:oku'), sec: (yol) => ipcRenderer.invoke('bordro:sec', yol), gorsel: (yol) => ipcRenderer.invoke('bordro:gorsel', yol), gorselVeri: (o) => ipcRenderer.invoke('bordro:gorselVeri', o) },
  surumNotlar: () => ipcRenderer.invoke('surum:notlar'),
  gelistirme: { oneriler: () => ipcRenderer.invoke('gelistirme:oneriler'), gonder: o => ipcRenderer.invoke('gelistirme:gonder', o), kuyruk: () => ipcRenderer.invoke('gelistirme:kuyruk') },
  // 0.9.53 · Şifre kasası: dar köprü. Liste yalnız başlık bilgisi taşır; parola yalnız "göster/kopyala" ile tek kayıt için main süreçte çözülür.
  kasa: {
    dogrula: x => ipcRenderer.invoke('kasa:dogrula', x), siteAc: id => ipcRenderer.invoke('kasa:siteAc', id), programSec: () => ipcRenderer.invoke('kasa:programSec'), ipucu: o => ipcRenderer.invoke('kasa:ipucu', o), esBaslat: () => ipcRenderer.invoke('kasa:esBaslat'), esErtele: () => ipcRenderer.invoke('kasa:esErtele'), esDur: () => ipcRenderer.invoke('kasa:esDur'), esDurum: () => ipcRenderer.invoke('kasa:esDurum'),
    durum: () => ipcRenderer.invoke('kasa:durum'), kur: p => ipcRenderer.invoke('kasa:kur', p), ac: p => ipcRenderer.invoke('kasa:ac', p),
    kilitle: () => ipcRenderer.invoke('kasa:kilitle'), etkin: () => ipcRenderer.invoke('kasa:etkin'), sayfa: v => ipcRenderer.invoke('kasa:sayfa', v),
    liste: () => ipcRenderer.invoke('kasa:liste'), kayit: id => ipcRenderer.invoke('kasa:kayit', id), goster: id => ipcRenderer.invoke('kasa:goster', id),
    gecmis: o => ipcRenderer.invoke('kasa:gecmis', o), kaydet: o => ipcRenderer.invoke('kasa:kaydet', o), sil: id => ipcRenderer.invoke('kasa:sil', id),
    geriAl: id => ipcRenderer.invoke('kasa:geriAl', id), uret: o => ipcRenderer.invoke('kasa:uret', o), kopyala: o => ipcRenderer.invoke('kasa:kopyala', o),
    panoYaz: s => ipcRenderer.invoke('kasa:panoYaz', s), ayar: a => ipcRenderer.invoke('kasa:ayar', a), parolaDegistir: o => ipcRenderer.invoke('kasa:parolaDegistir', o),
    csvSec: o => ipcRenderer.invoke('kasa:csvSec', o), csvUygula: o => ipcRenderer.invoke('kasa:csvUygula', o), csvSil: () => ipcRenderer.invoke('kasa:csvSil'),
    csvVazgec: () => ipcRenderer.invoke('kasa:csvVazgec'), klasorSec: () => ipcRenderer.invoke('kasa:klasorSec'), disaAktar: o => ipcRenderer.invoke('kasa:disaAktar', o),
    kurtarmaAc: o => ipcRenderer.invoke('kasa:kurtarmaAc', o), kurtarmaYenile: p => ipcRenderer.invoke('kasa:kurtarmaYenile', p), cihazBag: o => ipcRenderer.invoke('kasa:cihazBag', o),
    koruZorla: v => ipcRenderer.invoke('kasa:koruZorla', v), disaDurum: () => ipcRenderer.invoke('kasa:disaDurum'), disaSil: () => ipcRenderer.invoke('kasa:disaSil'),
    yedekle: () => ipcRenderer.invoke('kasa:yedekle'), kasaSil: o => ipcRenderer.invoke('kasa:kasaSil', o), geriYukle: () => ipcRenderer.invoke('kasa:geriYukle'),
    kilitlendi: fn => ipcRenderer.on('kasa:kilitlendi', () => fn())
  },
  smoke: { boyut: (w, h) => ipcRenderer.invoke('smoke:boyut', { w, h }) },
  piyasa: { tcmb: zorla => ipcRenderer.invoke('piyasa:tcmb', zorla), gecmis: () => ipcRenderer.invoke('piyasa:gecmis'), altin: zorla => ipcRenderer.invoke('piyasa:altin', zorla), alimGucu: o => ipcRenderer.invoke('piyasa:alimgucu', o), yilbasi: zorla => ipcRenderer.invoke('piyasa:yilbasi', zorla), hisseBul: q => ipcRenderer.invoke('piyasa:hissebul', q), hisseler: o => ipcRenderer.invoke('piyasa:hisseler', o), otomatik: () => ipcRenderer.invoke('piyasa:otomatik') },
  ses: { durum: () => ipcRenderer.invoke('ses:durum'), indir: m => ipcRenderer.invoke('ses:indir', m), iptal: () => ipcRenderer.invoke('ses:iptal'), sil: m => ipcRenderer.invoke('ses:sil', m), sec: m => ipcRenderer.invoke('ses:sec', m), degistir: () => ipcRenderer.invoke('ses:degistir'), kart: (e, id) => ipcRenderer.invoke('ses:kart', e, id),
    ilerleme: fn => ipcRenderer.on('ses:ilerleme', (e, d) => fn(d)), olay: fn => ipcRenderer.on('ses:durum', (e, d) => fn(d)) }, // 0.9.98: sesli komut (ses-motor.js)
  arkaPlan: { oku: () => ipcRenderer.invoke('arkaplan:oku'), ayarla: o => ipcRenderer.invoke('arkaplan:ayarla', o) }, // 0.9.97: tepsi + widget ayarları (arka-plan.js)
  pencere: { bas: mod => ipcRenderer.send('pencere:bas', { mod }), bit: () => ipcRenderer.send('pencere:bit') },
  bulut: {
    status: () => ipcRenderer.invoke('bulut:status'),
    tamDurum: () => ipcRenderer.invoke('bulut:tamDurum'),
    tamOlay: () => ipcRenderer.invoke('bulut:tamOlay'),
    tamOlayBitti: o => ipcRenderer.invoke('bulut:tamOlayBitti', o),
    telYedek: () => ipcRenderer.invoke('bulut:telYedek'),
    config: c => ipcRenderer.invoke('bulut:config', c),
    login: o => ipcRenderer.invoke('bulut:login', o),
    signup: o => ipcRenderer.invoke('bulut:signup', o),
    logout: () => ipcRenderer.invoke('bulut:logout'),
    pull: s => ipcRenderer.invoke('bulut:pull', s),
    push: v => ipcRenderer.invoke('bulut:push', v),
    aileYayin: o => ipcRenderer.invoke('bulut:aileYayin', o),
    ailePull: s => ipcRenderer.invoke('bulut:ailePull', s)
  }
});
