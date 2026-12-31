// © 2026 Bryan Hernández Chaves · DALACELL STORE
const { contextBridge, ipcRenderer, webFrame } = require('electron');
if (location.protocol === 'file:') {
  contextBridge.exposeInMainWorld('COMPU', {
    datos: () => ipcRenderer.invoke('compu:datos'), revisar: () => ipcRenderer.invoke('compu:revisar'), avisar: () => ipcRenderer.invoke('compu:avisar'), correo: () => ipcRenderer.invoke('compu:correo'),
    clave: (v) => ipcRenderer.invoke('compu:clave', String(v == null ? '' : v)), copiar: () => ipcRenderer.invoke('compu:copiar'), pregunta: () => ipcRenderer.invoke('pregunta:datos'), responder: (v) => ipcRenderer.send('pregunta:fin', v)
  });
} else {
  contextBridge.exposeInMainWorld('DALACELL_ESCRITORIO', { programa: true, version: () => ipcRenderer.invoke('dalacell:version'), pregunta: (t, d) => ipcRenderer.sendSync('dalacell:prompt', String(t == null ? '' : t), String(d == null ? '' : d)) });
  // Electron no trae prompt(): el programa lo usa para pedir nombres (proveedor, celular…)
  webFrame.executeJavaScript('window.prompt=function(t,d){return DALACELL_ESCRITORIO.pregunta(t,d)};0');
}
