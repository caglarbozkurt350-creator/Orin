// Orvane yazılı giriş penceresi köprüsü: yalnız komut metni gönderme, kart eylemi, kapatma ve açılış verisi. Dosya/ağ yok.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('yapi', {
  gonder: m => ipcRenderer.invoke('yazili:gonder', String(m == null ? '' : m)),
  kart: (e, id) => ipcRenderer.invoke('yazili:kart', String(e || ''), String(id || '')),
  kapat: () => ipcRenderer.send('yazili:kapat'),
  acilinca: fn => ipcRenderer.on('yazili:ac', (e, d) => fn(d)),
  kapaninca: fn => ipcRenderer.on('yazili:kapat', () => fn())
});
