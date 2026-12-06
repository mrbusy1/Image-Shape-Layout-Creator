const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  saveProject: (o) => ipcRenderer.invoke('save-project', o),
  openProject: () => ipcRenderer.invoke('open-project'),
  saveImage: (o) => ipcRenderer.invoke('save-image', o),
  saveImagesToFolder: (files) => ipcRenderer.invoke('save-images-folder', files),
  autosaveWrite: (d) => ipcRenderer.invoke('autosave-write', d),
  autosaveRead: () => ipcRenderer.invoke('autosave-read'),
  autosaveClear: () => ipcRenderer.invoke('autosave-clear'),
  openExternal: (u) => ipcRenderer.invoke('open-external', u),
  ghStars: () => ipcRenderer.invoke('gh-stars'),
  print: () => ipcRenderer.invoke('print'),
  confirm: (m) => ipcRenderer.invoke('confirm', m),
  onMenu: (cb) => ipcRenderer.on('menu', (e, a) => cb(a)),
  onProjectOpened: (cb) => ipcRenderer.on('project-opened', (e, a) => cb(a))
});
