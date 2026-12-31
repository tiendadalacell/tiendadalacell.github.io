// Pedidos DALACELL (Windows) — puente entre la página y el programa.
// © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('DalacellApp', {
  recordar: (id, cuando, titulo, texto) => ipcRenderer.send('recordar', String(id), String(cuando), String(titulo || ''), String(texto || '')),
  cancelar: (id) => ipcRenderer.send('cancelar', String(id)),
  aviso: (t) => ipcRenderer.send('aviso', String(t || ''))
});
if (/espera\.html$/.test(location.pathname)) contextBridge.exposeInMainWorld('COMPU', {
  datos: () => ipcRenderer.invoke('compu:datos'), revisar: () => ipcRenderer.invoke('compu:revisar'), avisar: () => ipcRenderer.invoke('compu:avisar'),
  correo: () => ipcRenderer.invoke('compu:correo'), copiar: () => ipcRenderer.invoke('compu:copiar')
});
