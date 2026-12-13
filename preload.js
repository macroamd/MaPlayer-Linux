const { contextBridge, ipcRenderer } = require('electron');

// Con contextIsolation activado (buena práctica de seguridad), la página no
// puede hablar directamente con Electron/Node. Este archivo es el único
// puente permitido, y solo expone tres acciones muy concretas: minimizar,
// maximizar/restaurar y cerrar la ventana — nada de acceso a el sistema de
// archivos ni a Node.js en general.
contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window-minimize'),
  toggleMaximize: () => ipcRenderer.send('window-toggle-maximize'),
  close: () => ipcRenderer.send('window-close'),
  onMaximizedChange: (callback) => {
    ipcRenderer.on('window-maximized-changed', (_event, isMaximized) => callback(isMaximized));
  },
});
