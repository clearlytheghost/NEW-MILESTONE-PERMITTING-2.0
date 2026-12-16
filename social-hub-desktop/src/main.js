const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { Stack } = require('./stack');

const UI_FILE = path.join(__dirname, 'ui', 'index.html');
const resourcesDir = app.isPackaged
  ? path.join(process.resourcesPath, 'stack')
  : path.join(__dirname, '..', 'resources', 'stack');

let win;
let stack;
let config = {};
let busy = false;

const configFile = () => path.join(app.getPath('userData'), 'config.json');

function loadConfig() {
  try {
    config = JSON.parse(fs.readFileSync(configFile(), 'utf8'));
  } catch {
    config = {};
  }
}

function saveConfig() {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(configFile(), JSON.stringify(config, null, 2));
}

const appUrl = () => (config.mode === 'remote' ? config.remoteUrl : stack.url);

function showView(view, params = {}) {
  return win.loadFile(UI_FILE, { query: { view, ...params } });
}

function progress(line) {
  if (win && !win.isDestroyed()) win.webContents.send('progress', line);
}

function fail(title, detail, action) {
  return showView('error', { title, detail: (detail || '').slice(-1500), action: action || '' });
}

async function startLocal() {
  if (busy) return;
  busy = true;
  try {
    await showView('starting');
    progress('Looking for Docker…');
    if (!(await stack.findDocker())) {
      return await fail(
        'Docker Desktop is needed',
        'Social Hub runs the Postiz server on this computer with Docker Desktop (free). Install it, open it once, then press Try again.',
        'docker'
      );
    }
    if (!(await stack.daemonRunning())) {
      progress('Starting Docker…');
      if (!(await stack.startDaemon(progress))) {
        return await fail('Docker is not running', 'Open Docker Desktop, wait until it says it is running, then press Try again.');
      }
    }
    stack.prepareFiles();
    if (!(await stack.isReady())) {
      progress('Starting the Postiz server. The first run downloads about 3 GB and can take several minutes.');
      const res = await stack.up(progress);
      if (res.code !== 0) return await fail('The server could not start', res.out);
      if (!(await stack.waitUntilReady(progress))) {
        return await fail('The server is taking too long', await stack.logs());
      }
    }
    await win.loadURL(stack.url);
  } finally {
    busy = false;
  }
}

async function startRemote() {
  try {
    await win.loadURL(config.remoteUrl);
  } catch (err) {
    await fail('Could not reach your Postiz server', `${config.remoteUrl}\n${err.message}`);
  }
}

function start() {
  if (config.mode === 'local') return startLocal();
  if (config.mode === 'remote') return startRemote();
  return showView('setup');
}

async function serverAction(label, fn) {
  if (config.mode !== 'local' || busy) return;
  busy = true;
  try {
    await showView('starting');
    progress(label);
    if (!(await stack.findDocker()) || !(await stack.daemonRunning())) {
      return await fail('Docker is not running', 'Open Docker Desktop, then press Try again.');
    }
    stack.prepareFiles();
    const res = await fn();
    if (res && res.code !== 0) return await fail(`${label} failed`, res.out);
  } finally {
    busy = false;
  }
  return true;
}

function buildMenu() {
  const local = config.mode === 'local';
  const template = [
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    {
      label: 'Social Hub',
      submenu: [
        { label: 'Home', accelerator: 'CmdOrCtrl+Shift+H', click: () => start() },
        { label: 'Channel API Keys…', enabled: local, click: () => showView('keys') },
        { label: 'Connect Claude and Other Agents…', click: () => showView('agents', { url: config.mode ? appUrl() : '', mode: config.mode || '' }) },
        { type: 'separator' },
        { label: 'Change Where Postiz Runs…', click: () => showView('setup') },
        ...(process.platform === 'darwin' ? [] : [{ type: 'separator' }, { role: 'quit' }]),
      ],
    },
    {
      label: 'Server',
      submenu: [
        {
          label: 'Restart Server',
          enabled: local,
          click: async () => {
            if (await serverAction('Restarting the server…', async () => {
              await stack.stop(progress);
              return stack.up(progress);
            })) start();
          },
        },
        {
          label: 'Update Postiz to Latest Version',
          enabled: local,
          click: async () => {
            if (await serverAction('Downloading the latest Postiz…', async () => {
              const pulled = await stack.pull(progress);
              return pulled.code !== 0 ? pulled : stack.up(progress);
            })) start();
          },
        },
        {
          label: 'Stop Server and Quit',
          enabled: local,
          click: async () => {
            if (await serverAction('Stopping the server…', () => stack.stop(progress))) app.quit();
          },
        },
        { type: 'separator' },
        { label: 'View Server Log', enabled: local, click: () => showView('logs') },
        { label: 'Open Data Folder', click: () => shell.openPath(app.getPath('userData')) },
      ],
    },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { label: 'Back', accelerator: 'Alt+Left', click: () => win.webContents.navigationHistory.goBack() },
        { label: 'Forward', accelerator: 'Alt+Right', click: () => win.webContents.navigationHistory.goForward() },
        { role: 'reload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { role: 'togglefullscreen' },
      ],
    },
    { role: 'windowMenu' },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1000,
    minHeight: 640,
    title: 'Social Hub',
    backgroundColor: '#0e1016',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  // Sign-in popups from the social networks open inside the app so they share
  // its saved session; they never get the preload bridge.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!/^https?:/i.test(url)) return { action: 'deny' };
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        width: 720,
        height: 820,
        parent: win,
        webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
      },
    };
  });
  win.on('page-title-updated', (event) => event.preventDefault());
}

// Only the app's own screens (file://) may call into the main process.
function fromOwnUi(event) {
  return event.senderFrame && event.senderFrame.url.startsWith('file://');
}

function handle(channel, fn) {
  ipcMain.handle(channel, (event, ...args) => {
    if (!fromOwnUi(event)) throw new Error('not allowed');
    return fn(...args);
  });
}

function registerIpc() {
  handle('get-state', () => ({ mode: config.mode || null, remoteUrl: config.remoteUrl || '', localUrl: stack.url }));
  handle('choose-local', () => {
    config.mode = 'local';
    saveConfig();
    buildMenu();
    startLocal();
  });
  handle('choose-remote', async (rawUrl) => {
    let url;
    try {
      url = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    } catch {
      return { error: 'That does not look like a web address.' };
    }
    config.mode = 'remote';
    config.remoteUrl = url.origin;
    saveConfig();
    buildMenu();
    startRemote();
    return {};
  });
  handle('retry', () => start());
  handle('open-app', (route) => win.loadURL(appUrl() + (typeof route === 'string' && route.startsWith('/') ? route : '')));
  handle('open-external', (target) => {
    const links = {
      docker: 'https://www.docker.com/products/docker-desktop/',
      'postiz-docs': 'https://docs.postiz.com/providers',
    };
    if (links[target]) shell.openExternal(links[target]);
  });
  handle('get-channels', () => ({
    groups: JSON.parse(fs.readFileSync(path.join(resourcesDir, 'channels.json'), 'utf8')),
    values: stack.readChannels(),
    callbackBase: `${stack.url}/integrations/social/`,
  }));
  handle('save-channels', async (values) => {
    stack.prepareFiles();
    stack.writeChannels(values);
    if (await serverAction('Applying your keys…', () => stack.up(progress))) start();
  });
  handle('get-logs', () => stack.logs());
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  app.whenReady().then(() => {
    loadConfig();
    stack = new Stack({ dataDir: app.getPath('userData'), resourcesDir });
    registerIpc();
    buildMenu();
    createWindow();
    start();
  });
  // The server keeps running after the window closes so scheduled posts still
  // go out. "Stop Server and Quit" in the Server menu shuts it down.
  app.on('window-all-closed', () => app.quit());
}
