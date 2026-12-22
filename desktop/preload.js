// The only two things the game can do with the app: hear that an update is ready, and ask for it to be applied.
const {contextBridge, ipcRenderer} = require('electron'); let cb = null, early = false;
ipcRenderer.on('update-ready', () => { if (cb) cb(); else early = true; });
contextBridge.exposeInMainWorld('desktop', {onUpdate: f => { cb = f; if (early) f(); }, update: () => ipcRenderer.send('update-now')});
