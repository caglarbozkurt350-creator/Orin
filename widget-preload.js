// Orvane widget · dar köprü: yalnız sekme listesi, gezinme, mikrofon düğmesi ve fare geçirgenliği. Kişisel veri yok.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('wapi', {
  veri: () => ipcRenderer.invoke('widget:veri'),
  git: id => ipcRenderer.send('widget:git', String(id || '')),
  ignore: v => ipcRenderer.send('widget:ignore', !!v),
  ses: () => ipcRenderer.send('widget:ses'),
  kart: (e, id) => ipcRenderer.send('widget:kart', String(e || ''), String(id || '')),
  sesDinle: fn => ipcRenderer.on('ses:durum', (e, d) => fn(d)),
  temaDinle: fn => ipcRenderer.on('widget:tema', (e, d) => fn(d)),
  sagtik: () => ipcRenderer.send('widget:sagtik'),
  hazir: () => ipcRenderer.send('widget:hazir'),
  ayarDinle: fn => ipcRenderer.on('widget:ayar', (e, a) => fn(a))
});
