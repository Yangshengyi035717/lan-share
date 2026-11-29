'use strict';

/**
 * 局域网互传后端：Express 实现
 * 可单独运行（node server.js），也可被 Electron 主进程引用（start(...)）
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PART_SUFFIX = '.part';

/* 过滤 / 排序虚拟网卡，优先返回真实局域网地址 */
const VIRTUAL_HINT = /(vmware|virtualbox|vbox|hyper-?v|vethernet|wsl|docker|br-|veth|loopback|tap|tun|vpn|zerotier|tailscale|radmin)/i;

function scoreIP(name, ip) {
  let score = 0;
  if (VIRTUAL_HINT.test(name)) score -= 100;   // 虚拟网卡（Hyper-V / WSL / VMware / 虚拟专用网）
  if (/^169\.254\./.test(ip)) score -= 200;    // APIPA：没拿到 DHCP 的无效地址
  if (/^192\.168\./.test(ip)) score += 30;
  else if (/^10\./.test(ip)) score += 20;
  else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) score += 15;
  return score;
}

function getLanIPs() {
  const list = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const info of ifaces[name] || []) {
      if (info.family !== 'IPv4' || info.internal) continue;
      list.push({ name, ip: info.address, score: scoreIP(name, info.address) });
    }
  }
  list.sort((a, b) => b.score - a.score);
  const real = list.filter(x => x.score > 0);   // 只保留真实物理网卡地址
  return (real.length ? real : list).map(x => x.ip);
}

function listFiles(uploadDir, meta) {
  let names = [];
  try {
    names = fs.readdirSync(uploadDir);
  } catch (e) {
    return [];
  }
  const list = [];
  for (const name of names) {
    if (name.endsWith(PART_SUFFIX)) continue;
    if (name.startsWith('.')) continue;   // .meta.json 之类的内部文件
    try {
      const stat = fs.statSync(path.join(uploadDir, name));
      if (!stat.isFile()) continue;
      list.push({
        name,
        size: stat.size,
        mtime: stat.mtimeMs,
        from: (meta && meta[name] && meta[name].from) || ''
      });
    } catch (e) {
      /* 忽略读取失败的文件 */
    }
  }
  list.sort((a, b) => b.mtime - a.mtime);
  return list;
}

function safeNameOf(raw) {
  const name = path.basename(String(raw || ''));
  if (!name || name === '.' || name === '..') return null;
  if (name.includes('\0')) return null;
  return name;
}

function createApp({ uploadDir, indexHtmlPath, getPort }) {
  const app = express();
  const clients = new Set();
  const messages = [];          // 消息流（文字 / 文件卡片），内存保留最近 200 条
  const MAX_MESSAGES = 200;
  let msgSeq = 0;
  const rendererDir = path.dirname(indexHtmlPath);

  /* 文件来源等元信息，落盘在 .meta.json，重启后头像/来源不丢 */
  const META_FILE = '.meta.json';
  let meta = {};
  try {
    meta = JSON.parse(fs.readFileSync(path.join(uploadDir, META_FILE), 'utf8')) || {};
  } catch (e) {
    meta = {};
  }
  function saveMeta() {
    try {
      fs.writeFileSync(path.join(uploadDir, META_FILE), JSON.stringify(meta));
    } catch (e) { /* 元信息写失败不影响传输 */ }
  }

  app.disable('x-powered-by');

  function broadcast(data) {
    const payload = 'data: ' + JSON.stringify(data) + '\n\n';
    for (const res of clients) {
      try {
        res.write(payload);
      } catch (e) {
        clients.delete(res);
      }
    }
  }

  function pushFileList() {
    broadcast({ type: 'files', files: listFiles(uploadDir, meta) });
  }

  /* 首页 */
  app.get('/', (req, res) => res.sendFile(indexHtmlPath));

  /* Vue 构建产物（JS / CSS / 字体） */
  app.use('/app', express.static(rendererDir, { maxAge: '1h', index: false }));

  /* 静态资源（3D 图标、页面素材） */
  app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '7d' }));

  /* 浏览器图标 */
  app.get('/favicon.ico', (req, res) => res.sendFile(path.join(__dirname, 'assets', 'icons', 'app.png')));

  /* 服务信息：局域网地址、端口、存放目录 */
  app.get('/api/info', (req, res) => {
    const port = typeof getPort === 'function' ? getPort() : 0;
    const ips = getLanIPs();
    res.json({
      port,
      ips,
      urls: ips.map(ip => 'http://' + ip + ':' + port),
      uploadDir
    });
  });

  app.get('/api/files', (req, res) => res.json(listFiles(uploadDir, meta)));

  /* 上传：流式写入，先写 .part 再改名，避免出现半截文件 */
  app.post('/api/upload', (req, res) => {
    const name = safeNameOf(req.query.name);
    if (!name) return res.status(400).json({ ok: false, error: '文件名不合法' });
    const from = String(req.query.from || '').slice(0, 40);

    const finalPath = path.join(uploadDir, name);
    const partPath = finalPath + PART_SUFFIX;
    const ws = fs.createWriteStream(partPath);
    let failed = false;

    const fail = err => {
      if (failed) return;
      failed = true;
      try { ws.destroy(); } catch (e) { /* noop */ }
      try { fs.unlinkSync(partPath); } catch (e) { /* noop */ }
      if (!res.headersSent) res.status(500).json({ ok: false, error: String(err && err.message || err) });
    };

    req.on('aborted', () => fail(new Error('上传中断')));
    req.on('error', fail);
    ws.on('error', fail);

    ws.on('finish', () => {
      if (failed) return;
      try {
        if (fs.existsSync(finalPath)) fs.unlinkSync(finalPath); // Windows 覆盖需先删
        fs.renameSync(partPath, finalPath);
        const size = fs.statSync(finalPath).size;
        meta[name] = { from, at: Date.now() };
        saveMeta();
        pushFileList();
        res.json({ ok: true, name, size });
      } catch (e) {
        fail(e);
      }
    });

    req.pipe(ws);
  });

  /* 下载 / 预览 */
  function serveFile(req, res, asAttachment) {
    const name = safeNameOf(req.query.name);
    if (!name || name.startsWith('.')) return res.status(400).send('文件名不合法');
    const filePath = path.join(uploadDir, name);
    if (!fs.existsSync(filePath)) return res.status(404).send('文件不存在');
    if (asAttachment) {
      res.download(filePath, name, err => {
        if (err && !res.headersSent) res.status(500).end();
      });
    } else {
      res.sendFile(filePath);
    }
  }

  app.get('/api/download', (req, res) => serveFile(req, res, true));
  app.get('/api/preview', (req, res) => {
    res.setHeader('Content-Disposition', "inline; filename*=UTF-8''" + encodeURIComponent(String(req.query.name || 'file')));
    res.setHeader('Cache-Control', 'no-cache');
    serveFile(req, res, false);
  });

  /* 删除 */
  app.delete('/api/file', (req, res) => {
    const name = safeNameOf(req.query.name);
    if (!name) return res.status(400).json({ ok: false, error: '文件名不合法' });
    const filePath = path.join(uploadDir, name);
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      delete meta[name];
      saveMeta();
    } catch (e) {
      return res.status(500).json({ ok: false, error: '删除失败：' + e.message });
    }
    pushFileList();
    res.json({ ok: true });
  });

  /* 消息流：文字 / 文件卡片 */
  app.get('/api/messages', (req, res) => res.json({ messages }));

  app.post('/api/messages', express.json({ limit: '1mb' }), (req, res) => {
    const body = req.body || {};
    const from = String(body.from || '设备').slice(0, 40);
    const kind = body.type === 'file' ? 'file' : 'text';

    let message;

    if (kind === 'file') {
      const name = safeNameOf(body.name);
      if (!name || name.startsWith('.')) return res.status(400).json({ ok: false, error: '文件名不合法' });
      const filePath = path.join(uploadDir, name);
      if (!fs.existsSync(filePath)) return res.status(404).json({ ok: false, error: '文件不存在，请先上传' });
      const size = fs.statSync(filePath).size;
      message = {
        id: ++msgSeq,
        type: 'file',
        text: name,
        file: { name, size },
        from,
        time: Date.now()
      };
    } else {
      const text = String(body.text || '').replace(/\r\n/g, '\n').trim();
      if (!text) return res.status(400).json({ ok: false, error: '内容为空' });
      if (text.length > 5000) return res.status(400).json({ ok: false, error: '单条最多 5000 字' });
      message = { id: ++msgSeq, type: 'text', text, from, time: Date.now() };
    }

    messages.push(message);
    if (messages.length > MAX_MESSAGES) messages.shift();

    broadcast({ type: 'message', message });
    res.json({ ok: true, message });
  });

  app.delete('/api/messages', (req, res) => {
    messages.length = 0;
    broadcast({ type: 'messages', messages: [] });
    res.json({ ok: true });
  });

  /* SSE 实时推送 */
  app.get('/api/events', (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write(': connected\n\n');
    res.write('data: ' + JSON.stringify({ type: 'files', files: listFiles(uploadDir, meta) }) + '\n\n');
    res.write('data: ' + JSON.stringify({ type: 'messages', messages }) + '\n\n');
    clients.add(res);

    const heartbeat = setInterval(() => {
      try { res.write(': ping\n\n'); } catch (e) { /* noop */ }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      clients.delete(res);
    });
  });

  return app;
}

/**
 * 启动服务，端口被占用时自动顺延
 * @returns {Promise<{server, port, uploadDir, ips}>}
 */
function start(uploadDir, indexHtmlPath, preferredPort = 8080) {
  fs.mkdirSync(uploadDir, { recursive: true });

  return new Promise((resolve, reject) => {
    const state = { port: 0 };
    const app = createApp({ uploadDir, indexHtmlPath, getPort: () => state.port });
    let port = preferredPort;
    const maxPort = preferredPort + 30;

    const attempt = () => {
      const server = app.listen(port, '0.0.0.0');

      server.once('listening', () => {
        state.port = server.address().port;
        resolve({ server, port: state.port, uploadDir, ips: getLanIPs() });
      });

      server.once('error', err => {
        if (err && err.code === 'EADDRINUSE' && port < maxPort) {
          port += 1;
          try { server.close(); } catch (e) { /* noop */ }
          return attempt();
        }
        reject(err);
      });
    };

    attempt();
  });
}

module.exports = { start, createApp, getLanIPs, listFiles };

/* 直接用 node server.js 运行时（非 Electron） */
if (require.main === module) {
  const dir = path.join(__dirname, 'upload');
  const port = Number(process.env.PORT) || 8080;
  start(dir, path.join(__dirname, 'renderer', 'index.html'), port)
    .then(info => {
      console.log('本机访问：http://127.0.0.1:' + info.port);
      for (const ip of info.ips) console.log('局域网：  http://' + ip + ':' + info.port);
      console.log('存放目录：' + info.uploadDir);
    })
    .catch(err => {
      console.error('启动失败：', err);
      process.exit(1);
    });
}
