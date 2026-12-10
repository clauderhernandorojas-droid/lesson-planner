const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let httpServer = null;

function getUiPrefsPath() {
  return path.join(app.getPath('userData'), 'ui-prefs.json');
}

function readSavedZoomFactor() {
  try {
    const prefsPath = getUiPrefsPath();
    if (!fs.existsSync(prefsPath)) return 1.0;
    const data = JSON.parse(fs.readFileSync(prefsPath, 'utf-8'));
    const z = Number(data?.zoomFactor);
    if (Number.isFinite(z) && z >= 0.5 && z <= 2.0) {
      return Math.round(z * 100) / 100;
    }
  } catch (e) {}
  return 1.0;
}

function saveZoomFactor(factor) {
  try {
    const clamped = Math.round(Math.min(2.0, Math.max(0.5, Number(factor) || 1.0)) * 100) / 100;
    const prefsPath = getUiPrefsPath();
    fs.mkdirSync(path.dirname(prefsPath), { recursive: true });
    let prefs = {};
    if (fs.existsSync(prefsPath)) {
      try { prefs = JSON.parse(fs.readFileSync(prefsPath, 'utf-8')) || {}; } catch (e) {}
    }
    prefs.zoomFactor = clamped;
    fs.writeFileSync(prefsPath, JSON.stringify(prefs, null, 2), 'utf-8');
  } catch (e) {}
}

function appendStartupLog(level, message) {
  try {
    const logDir = app.getPath('userData');
    fs.mkdirSync(logDir, { recursive: true });
    const logFile = path.join(logDir, 'startup.log');
    const line = `[${new Date().toISOString()}] [${level}] ${message}\n`;
    fs.appendFileSync(logFile, line, 'utf-8');
  } catch (e) {}
}

function reportFatalStartupError(err) {
  const detail = err && err.stack ? err.stack : String(err || 'Error desconocido');
  console.error('[Electron] Error iniciando Lesson Planner:', detail);
  appendStartupLog('ERROR', detail);
  try {
    dialog.showErrorBox(
      'Lesson Planner — Error al iniciar',
      `No se pudo iniciar la aplicación:\n\n${err?.message || String(err)}\n\nRevisa startup.log en:\n${path.join(app.getPath('userData'), 'startup.log')}`
    );
  } catch (e) {}
}

process.on('uncaughtException', (err) => {
  appendStartupLog('UNCAUGHT', err?.stack || String(err));
});

process.on('unhandledRejection', (reason) => {
  appendStartupLog('UNHANDLED_REJECTION', reason?.stack || String(reason));
});

function preparePersistentPaths() {
  const isPackaged = app.isPackaged;
  const projectRoot = path.join(__dirname, '..');

  if (isPackaged) {
    const userDataDir = app.getPath('userData');
    fs.mkdirSync(userDataDir, { recursive: true });

    const userDbPath = path.join(userDataDir, 'elt_engine.db');
    const userOutputDir = path.join(userDataDir, 'output');
    const userEnvPath = path.join(userDataDir, '.env');

    // Copiar la BD semilla inicial solo si no existe en userData (protege datos/alumnos al actualizar)
    if (!fs.existsSync(userDbPath)) {
      const seedCandidates = [
        path.join(process.resourcesPath, 'seed', 'elt_engine.db'),
        path.join(projectRoot, 'data', 'elt_engine.db')
      ];
      const seedDbPath = seedCandidates.find(p => fs.existsSync(p));
      if (seedDbPath) {
        fs.copyFileSync(seedDbPath, userDbPath);
        console.log(`[Electron] BD semilla copiada a: ${userDbPath}`);
      }
    }

    fs.mkdirSync(userOutputDir, { recursive: true });

    process.env.DB_PATH = process.env.DB_PATH || userDbPath;
    process.env.OUTPUT_DIR = process.env.OUTPUT_DIR || userOutputDir;
    process.env.ENV_PATH = process.env.ENV_PATH || userEnvPath;
  } else {
    const devEnvPath = path.join(projectRoot, '.env');
    if (!process.env.ENV_PATH && fs.existsSync(devEnvPath)) {
      process.env.ENV_PATH = devEnvPath;
    }
  }

  // Cargar .env antes de iniciar Express y servicios
  if (process.env.ENV_PATH && fs.existsSync(process.env.ENV_PATH)) {
    require('dotenv').config({ path: process.env.ENV_PATH });
  } else {
    require('dotenv').config();
  }
}

async function createMainWindow() {
  preparePersistentPaths();

  const { startServer } = require('../server');
  const started = await startServer(0, '127.0.0.1');
  httpServer = started.server;
  const appUrl = `http://127.0.0.1:${started.port}`;
  appendStartupLog('INFO', `Server started on ${appUrl} (DB_PATH=${process.env.DB_PATH || 'default'})`);

  const windowIconPath = process.platform === 'win32'
    ? path.join(__dirname, '../build/icon.ico')
    : path.join(__dirname, '../build/icon.png');

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: 'Lesson Planner',
    icon: windowIconPath,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Abrir enlaces externos (Drive, etc.) en el navegador del sistema y previews locales en ventana limpia
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 1280,
          height: 820,
          icon: windowIconPath,
          autoHideMenuBar: true
        }
      };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Aplicar zoom guardado y habilitar atajos Ctrl/Cmd + (+/-/0) con persistencia en ui-prefs.json
  let currentZoom = readSavedZoomFactor();
  const applyZoom = (nextFactor, persist = false) => {
    const clamped = Math.round(Math.min(2.0, Math.max(0.5, nextFactor)) * 100) / 100;
    currentZoom = clamped;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.setZoomFactor(clamped);
    }
    if (persist) saveZoomFactor(clamped);
  };

  mainWindow.webContents.on('did-finish-load', () => {
    applyZoom(currentZoom, false);
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || !(input.control || input.meta) || input.alt) return;
    if (input.key === '+' || input.key === '=' || input.code === 'Equal' || input.code === 'NumpadAdd') {
      event.preventDefault();
      applyZoom(currentZoom + 0.1, true);
    } else if (input.key === '-' || input.key === '_' || input.code === 'Minus' || input.code === 'NumpadSubtract') {
      event.preventDefault();
      applyZoom(currentZoom - 0.1, true);
    } else if (input.key === '0' || input.code === 'Digit0' || input.code === 'Numpad0') {
      event.preventDefault();
      applyZoom(1.0, true);
    }
  });

  mainWindow.loadURL(appUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function shutdownServer() {
  if (httpServer) {
    try {
      httpServer.close();
    } catch (err) {
      console.error('[Electron] Error cerrando servidor Express:', err);
    }
    httpServer = null;
  }
}

app.whenReady().then(async () => {
  try {
    appendStartupLog('INFO', `App ready (isPackaged=${app.isPackaged})`);
    await createMainWindow();
  } catch (err) {
    reportFatalStartupError(err);
    shutdownServer();
    app.quit();
  }

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      try {
        await createMainWindow();
      } catch (err) {
        reportFatalStartupError(err);
      }
    }
  });
});

app.on('before-quit', () => {
  shutdownServer();
});

app.on('window-all-closed', () => {
  shutdownServer();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
