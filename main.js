// Image Shape & Layout Creator — Electron main process
// Design and developed by Mr.Busy — https://ai-1.art/
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

let win;
const SITE = 'https://ai-1.art/';
const ABOUT = 'Muhammad Sufian Amjad (Mr.Busy)';
const GH_REPO = 'mrbusy1/Image-Shape-Layout-Creator';
const GH_URL = 'https://github.com/' + GH_REPO;
const AUTOSAVE = () => path.join(app.getPath('userData'), 'autosave.islc');

function send(ch, ...a) { if (win && !win.isDestroyed()) win.webContents.send(ch, ...a); }

function buildMenu() {
  const isMac = process.platform === 'darwin';
  const tpl = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [
      { label: 'New Design', accelerator: 'CmdOrCtrl+N', click: () => send('menu', 'new') },
      { label: 'Open Project…', accelerator: 'CmdOrCtrl+O', click: () => send('menu', 'open') },
      { label: 'Save Project', accelerator: 'CmdOrCtrl+S', click: () => send('menu', 'save') },
      { label: 'Save Project As…', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('menu', 'saveas') },
      { type: 'separator' },
      { label: 'Import Images…', accelerator: 'CmdOrCtrl+I', click: () => send('menu', 'import') },
      { label: 'Export…', accelerator: 'CmdOrCtrl+E', click: () => send('menu', 'export') },
      { label: 'Print…', accelerator: 'CmdOrCtrl+P', click: () => send('menu', 'print') },
      { type: 'separator' },
      isMac ? { role: 'close' } : { role: 'quit' }
    ]},
    { label: 'Edit', submenu: [
      { label: 'Undo', accelerator: 'CmdOrCtrl+Z', click: () => send('menu', 'undo') },
      { label: 'Redo', accelerator: 'CmdOrCtrl+Y', click: () => send('menu', 'redo') },
      { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
    ]},
    { label: 'View', submenu: [
      { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', click: () => send('menu', 'zoomin') },
      { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: () => send('menu', 'zoomout') },
      { label: 'Fit to Screen', accelerator: 'CmdOrCtrl+0', click: () => send('menu', 'zoomfit') },
      { label: 'Preview', accelerator: 'F5', click: () => send('menu', 'preview') },
      { type: 'separator' },
      { role: 'togglefullscreen' }, { role: 'reload' }, { role: 'toggleDevTools' }
    ]},
    { label: 'Help', submenu: [
      { label: 'Keyboard Shortcuts', accelerator: 'F1', click: () => send('menu', 'help') },
      { label: 'Star on GitHub', click: () => shell.openExternal(GH_URL) },
      { label: 'Visit mrbusy.me', click: () => shell.openExternal('https://mrbusy.me/') },
      { label: 'Visit ai-1.art', click: () => shell.openExternal(SITE) },
      { type: 'separator' },
      { label: 'License & Contributions', click: () => shell.openExternal(GH_URL + '/blob/master/LICENSE') },
      { label: 'About', click: () => dialog.showMessageBox(win, {
          type: 'info', title: 'About', message: 'Image Shape & Layout Creator ' + app.getVersion(),
          detail: 'Offline image shape, photo grid and layout designer.\nAll images stay on this computer.\n\nDesign and developed by ' + ABOUT + '\n' + GH_URL + '\nhttps://mrbusy.me/\n' + SITE + '\n\nCopyright © 2026 ' + ABOUT + '. All rights reserved.\nCopying, cloning or redistributing this software is not permitted — see the LICENSE file.\nContributions are by request only: hello@mrbusy.me' }) }
    ]}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1024, minHeight: 640,
    backgroundColor: '#0f1117', title: 'Image Shape & Layout Creator',
    icon: path.join(__dirname, 'src', 'assets', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  // Never navigate away inside the app; open links in the user's browser.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  const fileArg = process.argv.find(a => a.endsWith('.islc'));
  if (fileArg) win.webContents.once('did-finish-load', () => openPath(fileArg));
}

function openPath(p) {
  try { send('project-opened', { path: p, data: fs.readFileSync(p, 'utf8') }); } catch (e) { dialog.showErrorBox('Open failed', String(e)); }
}

ipcMain.handle('save-project', async (e, { data, path: p, saveAs }) => {
  if (!p || saveAs) {
    const r = await dialog.showSaveDialog(win, { title: 'Save Project', defaultPath: p || 'my-design.islc', filters: [{ name: 'ISLC Project', extensions: ['islc'] }] });
    if (r.canceled) return null; p = r.filePath;
  }
  fs.writeFileSync(p, data, 'utf8'); return p;
});
ipcMain.handle('open-project', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Open Project', properties: ['openFile'], filters: [{ name: 'ISLC Project', extensions: ['islc', 'json'] }] });
  if (r.canceled || !r.filePaths[0]) return null;
  return { path: r.filePaths[0], data: fs.readFileSync(r.filePaths[0], 'utf8') };
});
ipcMain.handle('save-image', async (e, { name, buffer, ext }) => {
  const r = await dialog.showSaveDialog(win, { title: 'Export Image', defaultPath: name, filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled) return null;
  fs.writeFileSync(r.filePath, Buffer.from(buffer)); return r.filePath;
});
ipcMain.handle('save-images-folder', async (e, files) => {
  const r = await dialog.showOpenDialog(win, { title: 'Choose export folder', properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  files.forEach(f => fs.writeFileSync(path.join(r.filePaths[0], f.name), Buffer.from(f.buffer)));
  return r.filePaths[0];
});
ipcMain.handle('autosave-write', (e, data) => { try { fs.writeFileSync(AUTOSAVE(), data, 'utf8'); return true; } catch { return false; } });
ipcMain.handle('autosave-read', () => { try { return fs.readFileSync(AUTOSAVE(), 'utf8'); } catch { return null; } });
ipcMain.handle('autosave-clear', () => { try { fs.unlinkSync(AUTOSAVE()); } catch {} return true; });
ipcMain.handle('open-external', (e, url) => { if (/^(https?:|mailto:)/.test(url)) shell.openExternal(url); });

// Star count is fetched here, not in the renderer, so the page CSP can stay 'self'-only.
// Offline or rate-limited simply means no number is shown; the app never depends on it.
let ghStarsCache = { at: 0, stars: null };
ipcMain.handle('gh-stars', () => {
  if (ghStarsCache.stars != null && Date.now() - ghStarsCache.at < 600000) return ghStarsCache.stars;
  return new Promise(resolve => {
    const done = v => { if (typeof v === 'number' && v >= 0) ghStarsCache = { at: Date.now(), stars: v }; resolve(ghStarsCache.stars == null ? null : ghStarsCache.stars); };
    const req = https.get('https://api.github.com/repos/' + GH_REPO,
      { headers: { 'User-Agent': 'ISLC-Desktop', 'Accept': 'application/vnd.github+json' }, timeout: 6000 }, res => {
      let body = ''; res.setEncoding('utf8');
      res.on('data', c => { body += c; if (body.length > 2e6) req.destroy(); });
      res.on('end', () => {
        if (res.statusCode !== 200) return done(null);
        try { done(JSON.parse(body).stargazers_count); } catch { done(null); }
      });
      res.on('error', () => done(null));
    });
    req.on('error', () => done(null));
    req.on('timeout', () => { req.destroy(); done(null); });
  });
});
ipcMain.handle('print', () => new Promise(res => win.webContents.print({ printBackground: true }, ok => res(ok))));
ipcMain.handle('confirm', async (e, msg) => (await dialog.showMessageBox(win, { type: 'question', buttons: ['Yes', 'No'], defaultId: 0, cancelId: 1, message: msg })).response === 0);

app.whenReady().then(() => { buildMenu(); createWindow(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
