const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const projectRoot = path.join(__dirname, '..');

function getLocalLibraryRoot() {
  return process.env.OUTPUT_DIR
    ? path.join(path.resolve(process.env.OUTPUT_DIR), 'library', 'general_english')
    : path.join(projectRoot, 'library', 'general_english');
}

/**
 * Sanitiza un título o código de hito para construir nombres de archivo seguros y limpios.
 */
function sanitizeFilenamePart(str, fallback = 'Lesson') {
  const cleaned = String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
  return cleaned || fallback;
}

/**
 * Construye el nombre de archivo estandarizado: <CODIGO_HITO>_<TITULO_SANITIZADO>.html
 */
function buildLibraryFilename(milestoneId, lessonTitle) {
  const code = sanitizeFilenamePart(milestoneId || 'ELT', 'ELT');
  const title = sanitizeFilenamePart(lessonTitle || 'Lesson', 'Lesson').slice(0, 70);
  return `${code}_${title}.html`;
}

function buildHomeworkLibraryFilename(milestoneId, lessonTitle) {
  const code = sanitizeFilenamePart(milestoneId || 'ELT', 'ELT');
  const title = sanitizeFilenamePart(lessonTitle || 'Lesson', 'Lesson').slice(0, 70);
  return `${code}_${title}_homework.html`;
}

/**
 * Asegura la existencia de las carpetas locales library/general_english/60min y 90min.
 */
function ensureLocalLibraryFolders() {
  const rootDir = getLocalLibraryRoot();
  const dir60 = path.join(rootDir, '60min');
  const dir90 = path.join(rootDir, '90min');
  fs.mkdirSync(dir60, { recursive: true });
  fs.mkdirSync(dir90, { recursive: true });
  return { dir60, dir90 };
}

/**
 * Guarda automáticamente una copia exacta del HTML compilado en disco local:
 * library/general_english/60min/<CODIGO>_<TITULO>.html  o  .../90min/<CODIGO>_<TITULO>.html
 * Conserva el HTML original byte-a-byte (incluyendo todas las URLs https://... intactas).
 */
function saveGeneralEnglishLocalBackup({ milestoneId, lessonTitle, duration, presentationPath, homeworkPath = null }) {
  ensureLocalLibraryFolders();
  const durationFolder = Number(duration) === 90 ? '90min' : '60min';
  const filename = buildLibraryFilename(milestoneId, lessonTitle);
  const targetDir = path.join(getLocalLibraryRoot(), durationFolder);
  const absolutePath = path.join(targetDir, filename);
  const relativePath = path.posix.join('library', 'general_english', durationFolder, filename);

  const rawHtml = fs.readFileSync(presentationPath, 'utf-8');
  fs.writeFileSync(absolutePath, rawHtml, 'utf-8');

  let homework = null;
  if (homeworkPath && fs.existsSync(homeworkPath)) {
    const hwFilename = buildHomeworkLibraryFilename(milestoneId, lessonTitle);
    const hwAbsolutePath = path.join(targetDir, hwFilename);
    const hwRelativePath = path.posix.join('library', 'general_english', durationFolder, hwFilename);
    const rawHwHtml = fs.readFileSync(homeworkPath, 'utf-8');
    fs.writeFileSync(hwAbsolutePath, rawHwHtml, 'utf-8');
    homework = {
      saved: true,
      filename: hwFilename,
      durationFolder,
      absolutePath: hwAbsolutePath,
      relativePath: hwRelativePath
    };
  }

  return {
    saved: true,
    filename,
    durationFolder,
    absolutePath,
    relativePath,
    homework
  };
}

// ============================================================
// GOOGLE DRIVE API v3 (NATIVO CON FETCH + CRYPTO JWT — CERO DEPS)
// ============================================================

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleDriveAccessToken() {
  // Opción 1: Access token directo en .env
  if (process.env.GDRIVE_ACCESS_TOKEN && process.env.GDRIVE_ACCESS_TOKEN.trim()) {
    return process.env.GDRIVE_ACCESS_TOKEN.trim();
  }

  // Opción 2: OAuth2 Refresh Token
  const clientId = (process.env.GDRIVE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GDRIVE_CLIENT_SECRET || '').trim();
  const refreshToken = (process.env.GDRIVE_REFRESH_TOKEN || '').trim();
  if (clientId && clientSecret && refreshToken) {
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    });
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`OAuth refresh token error (${res.status}): ${txt.slice(0, 180)}`);
    }
    const data = await res.json();
    if (!data.access_token) throw new Error('Google OAuth no devolvió access_token.');
    return data.access_token;
  }

  // Opción 3: Service Account JSON (ruta de archivo o JSON inline en .env)
  const saSource = (process.env.GDRIVE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim();
  if (saSource) {
    let saObj;
    if (saSource.startsWith('{')) {
      saObj = JSON.parse(saSource);
    } else {
      const resolvedPath = path.isAbsolute(saSource) ? saSource : path.join(projectRoot, saSource);
      saObj = JSON.parse(fs.readFileSync(resolvedPath, 'utf-8'));
    }
    if (!saObj.client_email || !saObj.private_key) {
      throw new Error('Service Account JSON inválido (falta client_email o private_key).');
    }

    const now = Math.floor(Date.now() / 1000);
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const payload = base64UrlEncode(JSON.stringify({
      iss: saObj.client_email,
      scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600
    }));
    const unsigned = `${header}.${payload}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(unsigned);
    signer.end();
    const signature = base64UrlEncode(signer.sign(saObj.private_key));
    const assertion = `${unsigned}.${signature}`;

    const body = new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion
    });
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Service Account token error (${res.status}): ${txt.slice(0, 180)}`);
    }
    const data = await res.json();
    if (!data.access_token) throw new Error('Google OAuth (SA) no devolvió access_token.');
    return data.access_token;
  }

  return null;
}

function escapeDriveQuery(val) {
  return String(val || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function findOrCreateDriveFolder(token, folderName, parentId = null) {
  const safeName = escapeDriveQuery(folderName);
  let q = `mimeType = 'application/vnd.google-apps.folder' and name = '${safeName}' and trashed = false`;
  if (parentId) {
    q += ` and '${escapeDriveQuery(parentId)}' in parents`;
  }

  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!searchRes.ok) {
    const txt = await searchRes.text();
    throw new Error(`Drive folder search error (${searchRes.status}): ${txt.slice(0, 160)}`);
  }
  const searchData = await searchRes.json();
  if (Array.isArray(searchData.files) && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // Crear carpeta
  const metadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    ...(parentId ? { parents: [parentId] } : {})
  };
  const createRes = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name&supportsAllDrives=true', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });
  if (!createRes.ok) {
    const txt = await createRes.text();
    throw new Error(`Drive folder create error (${createRes.status}): ${txt.slice(0, 160)}`);
  }
  const created = await createRes.json();
  return created.id;
}

async function findExistingDriveFile(token, filename, parentId) {
  const safeName = escapeDriveQuery(filename);
  const q = `name = '${safeName}' and '${escapeDriveQuery(parentId)}' in parents and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,webViewLink)&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return (Array.isArray(data.files) && data.files.length > 0) ? data.files[0] : null;
}

/**
 * Sincroniza el archivo HTML en Google Drive bajo:
 * Lesson Planner Library / General English / 60min (o 90min) / <archivo>.html
 * Si ya existe un archivo con el mismo nombre en esa carpeta, lo actualiza en lugar de duplicarlo.
 * Nunca lanza excepciones que bloqueen el guardado local.
 */
async function syncGeneralEnglishToDrive({ filename, durationFolder, absolutePath }) {
  const drivePath = `Lesson Planner Library / General English / ${durationFolder} / ${filename}`;
  try {
    const token = await getGoogleDriveAccessToken();
    if (!token) {
      return {
        synced: false,
        status: 'not_configured',
        drivePath,
        message: 'Google Drive no configurado en .env (respaldo local completado sin errores).'
      };
    }

    const customRootId = (process.env.GDRIVE_LIBRARY_FOLDER_ID || '').trim();
    const rootFolderId = customRootId || await findOrCreateDriveFolder(token, 'Lesson Planner Library', null);
    const generalFolderId = await findOrCreateDriveFolder(token, 'General English', rootFolderId);
    const durationFolderId = await findOrCreateDriveFolder(token, durationFolder, generalFolderId);

    const htmlContent = fs.readFileSync(absolutePath, 'utf-8');
    const existing = await findExistingDriveFile(token, filename, durationFolderId);

    if (existing && existing.id) {
      // Actualizar contenido del archivo existente sin duplicar
      const updateUrl = `https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=media&fields=id,name,webViewLink&supportsAllDrives=true`;
      const updateRes = await fetch(updateUrl, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'text/html; charset=UTF-8'
        },
        body: htmlContent
      });
      if (!updateRes.ok) {
        const txt = await updateRes.text();
        throw new Error(`Drive file update error (${updateRes.status}): ${txt.slice(0, 180)}`);
      }
      const updated = await updateRes.json();
      return {
        synced: true,
        status: 'updated',
        fileId: updated.id,
        webViewLink: updated.webViewLink || existing.webViewLink || null,
        drivePath,
        message: `Actualizado en Google Drive (${drivePath})`
      };
    }

    // Subir archivo nuevo (multipart)
    const boundary = `elt_drive_${crypto.randomBytes(6).toString('hex')}`;
    const metadataJson = JSON.stringify({
      name: filename,
      mimeType: 'text/html',
      parents: [durationFolderId]
    });
    const multipartBody =
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${metadataJson}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: text/html; charset=UTF-8\r\n\r\n` +
      `${htmlContent}\r\n` +
      `--${boundary}--`;

    const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink&supportsAllDrives=true', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body: multipartBody
    });
    if (!uploadRes.ok) {
      const txt = await uploadRes.text();
      throw new Error(`Drive file upload error (${uploadRes.status}): ${txt.slice(0, 180)}`);
    }
    const uploaded = await uploadRes.json();
    return {
      synced: true,
      status: 'uploaded',
      fileId: uploaded.id,
      webViewLink: uploaded.webViewLink || null,
      drivePath,
      message: `Subido a Google Drive (${drivePath})`
    };
  } catch (err) {
    console.warn(`[Drive Backup] Error sincronizando "${filename}": ${err.message}`);
    return {
      synced: false,
      status: 'error',
      drivePath,
      message: `Error temporal en Google Drive (respaldo local intacto): ${err.message}`
    };
  }
}

/**
 * Orquestador dual (Local + Google Drive) para lecciones de General English (lesson_focus === 'general').
 */
async function backupGeneralEnglishLesson({ milestoneId, lessonTitle, duration, presentationPath, homeworkPath = null }) {
  const local = saveGeneralEnglishLocalBackup({
    milestoneId,
    lessonTitle,
    duration,
    presentationPath,
    homeworkPath
  });

  const drive = await syncGeneralEnglishToDrive({
    filename: local.filename,
    durationFolder: local.durationFolder,
    absolutePath: local.absolutePath
  });

  let homeworkDrive = null;
  if (local.homework && local.homework.saved) {
    homeworkDrive = await syncGeneralEnglishToDrive({
      filename: local.homework.filename,
      durationFolder: local.homework.durationFolder,
      absolutePath: local.homework.absolutePath
    });
  }

  return { local, drive, homeworkDrive };
}

module.exports = {
  get localLibraryRoot() {
    return getLocalLibraryRoot();
  },
  getLocalLibraryRoot,
  ensureLocalLibraryFolders,
  buildLibraryFilename,
  buildHomeworkLibraryFilename,
  saveGeneralEnglishLocalBackup,
  syncGeneralEnglishToDrive,
  backupGeneralEnglishLesson
};
