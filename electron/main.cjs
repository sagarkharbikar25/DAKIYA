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

const SPLASH_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Dakiya — Postal Outreach Engine</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background-color: #0F0E0B;
      color: #F5F2EB;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      user-select: none;
      overflow: hidden;
    }
    .falcon-icon {
      width: 76px;
      height: 76px;
      filter: drop-shadow(0 0 18px rgba(255, 191, 11, 0.45));
      animation: pulse 1.6s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 0.92; }
      50% { transform: scale(1.05); opacity: 1; }
    }
    .brand-title {
      margin-top: 20px;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 2px;
      color: #F5F2EB;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .brand-title span {
      color: #FFBF0B;
      font-size: 14px;
      font-family: monospace;
      letter-spacing: 3px;
    }
    .sub {
      margin-top: 6px;
      font-size: 10px;
      letter-spacing: 2px;
      color: #8A826B;
      font-family: monospace;
      text-transform: uppercase;
    }
    .status {
      margin-top: 30px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: #FFBF0B;
      font-family: monospace;
      letter-spacing: 1px;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #FFBF0B;
      box-shadow: 0 0 8px #FFBF0B;
      animation: blink 1s infinite alternate;
    }
    @keyframes blink { from { opacity: 0.3; } to { opacity: 1; } }
  </style>
</head>
<body>
  <div class="falcon-icon">
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 28L24 10L24 23L12 28Z" fill="#FFBF0B" />
      <path d="M36 28L24 10L24 23L36 28Z" fill="#D98E00" />
      <path d="M24 10L24 37L20 31L24 23Z" fill="#FFF2A3" opacity="0.9" />
      <path d="M24 10L24 37L28 31L24 23Z" fill="#9E6700" opacity="0.9" />
      <circle cx="24" cy="14" r="1.5" fill="#FFFFFF" />
    </svg>
  </div>
  <div class="brand-title">डाकिया <span>DAKIYA</span></div>
  <div class="sub">Postal Outreach Engine</div>
  <div class="status">
    <span class="dot"></span>
    <span>STARTING OFFLINE VAULT & DISPATCH ENGINE...</span>
  </div>
</body>
</html>
`;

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
  process.env.HOST = HOST;
  process.env.NODE_ENV = 'production';

  // Run in nextTick to allow Electron window to paint instantly
  setImmediate(() => {
    try {
      const serverEntry = path.join(__dirname, '..', 'server', 'dist', 'index.js');
      require(serverEntry);
      console.log('[Dakiya Electron] Embedded Express server initialized.');
    } catch (err) {
      console.error('[Dakiya Electron] Failed to start server:', err);
    }
  });
}

function createMainWindow() {
  const iconPath = path.join(__dirname, 'icon.png');

  mainWindow = new BrowserWindow({
    width: 1300,
    height: 840,
    minWidth: 1040,
    minHeight: 700,
    title: 'Dakiya — Postal Outreach Engine',
    backgroundColor: '#0F0E0B',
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

  // 1. Instantly load the splash screen from memory (0 ms network wait)
  mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(SPLASH_HTML)}`);

  // Show window immediately on ready-to-show (under 200ms)
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show();
    }
  });

  const appUrl = `http://${HOST}:${PORT}`;

  // Retry load on connection refused while server finishes binding
  mainWindow.webContents.on('did-fail-load', (_event, errorCode) => {
    if (errorCode === -102 /* ERR_CONNECTION_REFUSED */) {
      setTimeout(() => {
        if (mainWindow) mainWindow.loadURL(appUrl);
      }, 150);
    }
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

  // Poll local server, then seamlessly navigate from splash to dashboard
  pollServer(`http://${HOST}:${PORT}/api/session`, 40, 75, () => {
    if (mainWindow) {
      mainWindow.loadURL(appUrl);
    }
  });
}

app.whenReady().then(() => {
  createMainWindow();
  startServer();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
