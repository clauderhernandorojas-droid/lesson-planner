const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let httpServer = null;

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

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: 'Lesson Planner',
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
          autoHideMenuBar: true
        }
      };
    }
    shell.openExternal(url);
    return { action: 'deny' };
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
