const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  getCurrent: (city) => ipcRenderer.invoke('weather:getCurrent', city)
})
