const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  send: (ch, ...a) => ipcRenderer.send(ch, ...a),
  onState: cb => ipcRenderer.on('state', (_e, s) => cb(s)),
  getProfile: () => ipcRenderer.invoke('get-profile'),
  saveProfile: p => ipcRenderer.send('save-profile', p),
});
