'use strict';

const { app, BrowserWindow, Menu, shell, clipboard, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const { start } = require('./server');

const APP_TITLE = '局域网互传';

let mainWindow = null;
let session = null; // { server, port, uploadDir, ips }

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

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.loadURL('http://127.0.0.1:' + session.port + '/');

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
  const uploadDir = resolveUploadDir();
  session = await start(uploadDir, path.join(__dirname, 'index.html'), 8080);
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
      const { dialog } = require('electron');
      dialog.showErrorBox('启动失败', String(err && err.stack || err));
      app.quit();
    });
}

app.on('window-all-closed', () => {
  app.quit();
});
