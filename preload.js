const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  register: (data) => ipcRenderer.invoke('auth:register', data),
  login: (data) => ipcRenderer.invoke('auth:login', data),
  getCurrentUser: () => ipcRenderer.invoke('session:get-user'),
  addPassword: (data) => ipcRenderer.invoke('vault:add', data),
  getVault: () => ipcRenderer.invoke('vault:get'),
  logout: () => ipcRenderer.invoke('auth:logout'),
  deletePassword: (id) => ipcRenderer.invoke('vault:delete', id),
  updatePassword: (data) => ipcRenderer.invoke('vault:update-password', data),
});
