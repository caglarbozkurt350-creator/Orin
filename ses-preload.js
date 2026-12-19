// Orvane ses kayıt sayfası köprüsü (gizli pencere): yalnız komut dinleme + kayıt/hata bildirimi. Veri yok.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('sapi', {
  dinle: fn => ipcRenderer.on('ses:kmd', (e, k) => fn(k)),
  wav: buf => ipcRenderer.send('ses:wav', buf),
  vad: k => ipcRenderer.send('ses:vad', String(k || '')),
  hata: m => ipcRenderer.send('ses:hata', String(m || ''))
});
