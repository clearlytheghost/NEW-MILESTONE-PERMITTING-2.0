const { contextBridge, ipcRenderer } = require('electron');

// The bridge exists only on the app's own screens, never on web pages.
if (location.protocol === 'file:') {
  contextBridge.exposeInMainWorld('hub', {
    call: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
    onProgress: (fn) => ipcRenderer.on('progress', (_event, line) => fn(line)),
  });
}
