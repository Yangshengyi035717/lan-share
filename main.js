'use strict';

const { app, BrowserWindow, Menu, shell, clipboard, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const { start } = require('./server');

const APP_TITLE = '局域网互传';

let mainWindow = null;
let splashWindow = null;
let bootStartedAt = 0;
let session = null; // { server, port, uploadDir, ips }

/* 启动画面至少展示这么久，避免一闪而过；可用环境变量覆盖（调试/测试用） */
const SPLASH_MIN_MS = Number(process.env.LANSHARE_SPLASH_MS || 1100);

/* ---------------- 文件存放目录 ---------------- */
function resolveUploadDir() {
  const candidates = [];

  // 便携版：exe 所在目录（PORTABLE_EXECUTABLE_DIR 由 electron-builder 注入）
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    candidates.push(path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'upload'));
  }

  // 安装版：优先 exe 同级（可写就用，Program Files 下通常不可写）
  if (app.isPackaged) {
    try {
      candidates.push(path.join(path.dirname(app.getPath('exe')), 'upload'));
    } catch (e) { /* noop */ }
  }

  // 兜底：用户数据目录
  candidates.push(path.join(app.getPath('userData'), 'upload'));

  for (const dir of candidates) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.R_OK | fs.constants.W_OK);
      return dir;
    } catch (e) { /* 试下一个 */ }
  }
  return candidates[candidates.length - 1];
}

/* ---------------- 地址文案 ---------------- */
function primaryIP() {
  return (session && session.ips && session.ips[0]) || '127.0.0.1';
}

function lanUrl() {
  return 'http://' + primaryIP() + ':' + (session ? session.port : '');
}

function windowTitle() {
  return APP_TITLE + '  ·  ' + lanUrl();
}

/* ---------------- 缩放快捷键 ---------------- */
function changeZoom(action) {
  const win = mainWindow;
  if (!win || win.isDestroyed() || !win.webContents) return;
  const wc = win.webContents;
  const current = wc.getZoomLevel();
  let next = current;
  if (action === 'in') next = Math.min(8.8, current + 0.5);
  else if (action === 'out') next = Math.max(-3, current - 0.5);
  else if (action === 'reset') next = 0;
  else return;
  wc.setZoomLevel(next);
}

/*
 * Electron 只给菜单 role 注册 Ctrl+= / Ctrl+- / Ctrl+0，
 * 而 Ctrl++ 实际是 Ctrl+Shift+=，打包后不会触发浏览器式缩放。
 * 这里统一拦截主键盘与小键盘的加号，保证桌面端和网页端行为一致。
 */
function setupZoomShortcuts(win) {
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.alt) return;

    const primary = process.platform === 'darwin' ? input.meta : input.control;
    if (!primary) return;

    const key = String(input.key || '');
    const code = String(input.code || '');
    let action = null;

    if (key === '+' || key === '=' || code === 'NumpadAdd') action = 'in';
    else if (key === '-' || code === 'NumpadSubtract') action = 'out';
    else if (key === '0' || code === 'Digit0' || code === 'Numpad0') action = 'reset';

    if (!action) return;
    event.preventDefault();
    changeZoom(action);
  });
}

/* ---------------- 菜单 ---------------- */
function buildMenu() {
  const template = [
    {
      label: APP_TITLE,
      submenu: [
        {
          label: '复制局域网访问地址',
          click: () => {
            const url = lanUrl();
            clipboard.writeText(url);
            if (Notification.isSupported()) {
              new Notification({ title: '已复制局域网地址', body: url, silent: true }).show();
            }
          }
        },
        {
          label: '在浏览器中打开',
          click: () => shell.openExternal('http://127.0.0.1:' + session.port)
        },
        { type: 'separator' },
        {
          label: '打开文件存放文件夹',
          click: () => shell.openPath(session.uploadDir)
        },
        { label: '重新加载页面', role: 'reload' },
        { type: 'separator' },
        { label: '退出', role: 'quit' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { role: 'resetZoom', label: '实际大小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* ---------------- 启动画面 ---------------- */
function createSplash() {
  splashWindow = new BrowserWindow({
    width: 360,
    height: 400,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
  splashWindow.once('ready-to-show', () => {
    if (splashWindow) splashWindow.show();
  });
  splashWindow.on('closed', () => { splashWindow = null; });
}

function fadeOutSplash() {
  const win = splashWindow;
  if (!win) return;
  let opacity = 1;
  const timer = setInterval(() => {
    opacity -= 0.09;
    if (!splashWindow || splashWindow.isDestroyed()) {
      clearInterval(timer);
      return;
    }
    if (opacity <= 0) {
      clearInterval(timer);
      try { splashWindow.destroy(); } catch (e) { /* noop */ }
      return;
    }
    try { splashWindow.setOpacity(opacity); } catch (e) { /* noop */ }
  }, 22);
}

function destroySplash() {
  if (splashWindow && !splashWindow.isDestroyed()) {
    try { splashWindow.destroy(); } catch (e) { /* noop */ }
  }
  splashWindow = null;
}

/* 主窗口淡入 */
function fadeInWindow(win) {
  try {
    win.setOpacity(0);
    win.show();
    let opacity = 0;
    const timer = setInterval(() => {
      if (win.isDestroyed()) { clearInterval(timer); return; }
      opacity += 0.08;
      if (opacity >= 1) { opacity = 1; clearInterval(timer); }
      try { win.setOpacity(opacity); } catch (e) { clearInterval(timer); }
    }, 20);
  } catch (e) {
    win.show();
  }
}

/* ---------------- 窗口 ---------------- */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 940,
    minWidth: 400,
    minHeight: 560,
    title: windowTitle(),
    backgroundColor: '#f4f5f7',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  const win = mainWindow;
  /* 兜底：页面迟迟不就绪也不能一直卡在启动画面 */
  const showFallback = setTimeout(() => {
    if (win && !win.isDestroyed() && !win.isVisible()) {
      fadeOutSplash();
      fadeInWindow(win);
    }
  }, 12000);
  win.once('ready-to-show', () => {
    clearTimeout(showFallback);
    if (!win || win.isDestroyed()) return;
    const remaining = Math.max(0, SPLASH_MIN_MS - (Date.now() - bootStartedAt));
    setTimeout(() => {
      if (!win || win.isDestroyed()) return;
      fadeOutSplash();
      fadeInWindow(win);
    }, remaining);
  });
  mainWindow.loadURL('http://127.0.0.1:' + session.port + '/');
  setupZoomShortcuts(mainWindow);

  // 预览类链接交给系统默认应用/浏览器打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // 禁止页面跳到外部地址
  mainWindow.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('http://127.0.0.1:' + session.port)) e.preventDefault();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/* ---------------- 启动 ---------------- */
async function boot() {
  bootStartedAt = Date.now();
  createSplash();
  const uploadDir = resolveUploadDir();
  session = await start(uploadDir, path.join(__dirname, 'renderer', 'index.html'), 8080);
  createWindow();
  buildMenu();

  if (Notification.isSupported()) {
    new Notification({
      title: APP_TITLE + ' 已启动',
      body: '局域网访问：' + lanUrl(),
      silent: true
    }).show();
  }
}

/* 单实例，避免端口冲突 */
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady()
    .then(boot)
    .catch(err => {
      // 起不来时给出可见提示，避免静默失败
      destroySplash();
      const { dialog } = require('electron');
      dialog.showErrorBox('启动失败', String(err && err.stack || err));
      app.quit();
    });
}

app.on('window-all-closed', () => {
  app.quit();
});
