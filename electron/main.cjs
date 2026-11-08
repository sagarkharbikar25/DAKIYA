const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

let mainWindow = null;
const PORT = process.env.PORT || '4747';
const HOST = '127.0.0.1';

// Enforce single instance lock
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
  process.exit(0);
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

function pollServer(url, maxAttempts, intervalMs, callback) {
  let attempts = 0;
  const check = () => {
    attempts++;
    const req = http.get(url, (res) => {
      if (res.statusCode === 200 || res.statusCode === 304) {
        callback();
      } else if (attempts < maxAttempts) {
        setTimeout(check, intervalMs);
      } else {
        callback(); // proceed anyway
      }
    });

    req.on('error', () => {
      if (attempts < maxAttempts) {
        setTimeout(check, intervalMs);
      } else {
        callback(); // proceed anyway
      }
    });

    req.setTimeout(intervalMs, () => {
      req.destroy();
    });
  };

  check();
}

function startServer() {
  // Set persistent data location in %APPDATA%/Dakiya/data when packaged
  if (app.isPackaged) {
    const userDataDir = path.join(app.getPath('userData'), 'data');
    if (!fs.existsSync(userDataDir)) {
      fs.mkdirSync(userDataDir, { recursive: true });
    }
    process.env.DAKIYA_DATA_DIR = userDataDir;
    process.env.CLIENT_DIST_PATH = path.join(__dirname, '..', 'client', 'dist');
  } else {
    process.env.DAKIYA_DATA_DIR = path.join(__dirname, '..', 'data');
    process.env.CLIENT_DIST_PATH = path.join(__dirname, '..', 'client', 'dist');
  }

  process.env.PORT = PORT;
  process.env.NODE_ENV = 'production';

  try {
    const serverEntry = path.join(__dirname, '..', 'server', 'dist', 'index.js');
    require(serverEntry);
    console.log('[Dakiya Electron] Embedded Express server initialized.');
  } catch (err) {
    console.error('[Dakiya Electron] Failed to start server:', err);
  }
}

function createMainWindow() {
  const iconPath = path.join(__dirname, 'icon.png');

  mainWindow = new BrowserWindow({
    width: 1300,
    height: 840,
    minWidth: 1040,
    minHeight: 700,
    title: 'Dakiya — Postal Outreach Engine',
    backgroundColor: '#16140A',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  const appUrl = `http://${HOST}:${PORT}`;

  mainWindow.loadURL(appUrl);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Handle external links (Google OAuth, external urls) by opening in user's default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(`http://${HOST}:${PORT}`) || url.startsWith(`http://localhost:${PORT}`)) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  startServer();
  // Poll until local server is serving the session endpoint, then open window
  pollServer(`http://${HOST}:${PORT}/api/session`, 25, 200, () => {
    createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
