const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { startServer, stopServer } = require('./backend/server');

let backendServer;
let mainWindow;
let quitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    title: 'Wholesale Billing',
    width: 1280,
    height: 820,
    minWidth: 980,
    minHeight: 700,
    show: false,
    backgroundColor: '#f1f2f4',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      additionalArguments: [`--billing-api-url=http://127.0.0.1:${backendServer.address().port}/api`],
    },
  });

  mainWindow.removeMenu();
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const currentUrl = mainWindow.webContents.getURL();
    if (url.split('#')[0] !== currentUrl.split('#')[0]) event.preventDefault();
  });

  if (!app.isPackaged && process.env.ELECTRON_START_URL) {
    return mainWindow.loadURL(process.env.ELECTRON_START_URL);
  }
  return mainWindow.loadFile(path.join(__dirname, 'frontend', 'dist', 'index.html'));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.setAppUserModelId('com.wholesalebilling.app');
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      // Load optional machine-specific configuration without including secrets in the installer.
      require('dotenv').config({ path: path.join(app.getPath('userData'), '.env'), quiet: true });
      backendServer = await startServer({ port: 0 });
      await createWindow();
    } catch (error) {
      const logPath = path.join(app.getPath('userData'), 'startup-error.log');
      fs.mkdirSync(path.dirname(logPath), { recursive: true });
      fs.writeFileSync(logPath, `${new Date().toISOString()}\n${error.stack || error}\n`);
      dialog.showErrorBox('Wholesale Billing could not start',
        'Please check that MongoDB is running on this laptop, then open Wholesale Billing again.\n\n' +
        `Error details: ${logPath}`);
      app.quit();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && backendServer) createWindow();
  });

  app.on('before-quit', event => {
    if (quitting || !backendServer) return;
    event.preventDefault();
    quitting = true;
    stopServer(backendServer).finally(() => app.quit());
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
