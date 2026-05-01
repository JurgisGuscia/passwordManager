const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const bcrypt = require('bcrypt');
const usersFilePath = path.join(__dirname, './data/users.csv');
const authService = require('./services/authentification').default;
const { registerUser, loginUser } = require('./services/authentification');
const { readUserVault, writeUserVault } = require('./services/fileManager');
const session = require('./services/sessionService');

function createWindow() {
  const win = new BrowserWindow({
    width: 500,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile('index.html');
  //win.webContents.openDevTools();
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
});

ipcMain.handle('auth:register', async (event, data) => {
  console.log('Main received register data:', data);
  return await registerUser(data);
});

ipcMain.handle('auth:login', async (event, data) => {
  const result = await loginUser(data);
  if (result.success) {
    session.setCurrentUser(result.user);
    const passwords = await readUserVault(result.user.id);
    session.setVault(passwords);
    return {
      ...result,
      passwords,
    };
  }

  return result;
});

ipcMain.handle('session:get-user', () => {
  return session.getCurrentUser();
});

ipcMain.handle('vault:add', async (event, data) => {
  session.requireCurrentUser();

  const entry = {
    id: Date.now().toString(),
    title: data.title,
    password: data.password,
    url: data.url,
    notes: data.notes,
  };

  session.addPassword(entry);

  return {
    success: true,
    entry,
  };
});

ipcMain.handle('vault:get', () => {
  session.requireCurrentUser();
  return session.getVault();
});

ipcMain.handle('auth:logout', async () => {
  const user = session.requireCurrentUser();
  const vault = session.getVault();
  await writeUserVault(user.id, vault);
  session.clearCurrentUser();
  session.setVault([]);
  return { success: true };
});

ipcMain.handle('vault:delete', async (event, id) => {
  session.requireCurrentUser();
  const vault = session.getVault();
  const updatedVault = vault.filter((entry) => String(entry.id) !== String(id));
  session.setVault(updatedVault);
  return {
    success: true,
    passwords: updatedVault,
  };
});

ipcMain.handle('vault:update-password', async (event, data) => {
  session.requireCurrentUser();

  const vault = session.getVault();

  const entry = vault.find((item) => String(item.id) === String(data.id));

  if (!entry) {
    return { success: false, message: 'Password entry not found.' };
  }

  entry.password = data.password;

  session.setVault(vault);

  return {
    success: true,
    passwords: vault,
  };
});
