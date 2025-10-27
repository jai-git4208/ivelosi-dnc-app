const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const BluetoothHandler = require('./src/main/bluetooth');
const NetworkHandler = require('./src/main/network');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#0A0E27',
    icon: path.join(__dirname, 'public/icon.png')
  });

  mainWindow.loadFile(path.join(__dirname, 'public/index.html'));

  // Initialize DNC Protocol handlers
  const bluetoothHandler = new BluetoothHandler(mainWindow);
  const networkHandler = new NetworkHandler(mainWindow);

  // IPC Handlers
  ipcMain.handle('initialize-dnc', async () => {
    console.log('Initializing DNC Protocol on desktop...');
    await bluetoothHandler.startScanning();
    await networkHandler.startP2P();
    return { success: true };
  });

  ipcMain.handle('send-message', async (event, { recipientNid, content }) => {
    return await networkHandler.sendMessage(recipientNid, content);
  });

  ipcMain.handle('get-network-status', async () => {
    return networkHandler.getNetworkStatus();
  });

  ipcMain.handle('shutdown-dnc', async () => {
    await bluetoothHandler.stopScanning();
    await networkHandler.stopP2P();
    return { success: true };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
