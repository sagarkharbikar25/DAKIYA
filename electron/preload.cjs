// Preload script for Dakiya Electron desktop app
// Runs in context isolation mode for maximum security
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isDesktop: true,
  platform: process.platform,
});

