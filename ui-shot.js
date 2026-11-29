'use strict';

/** 截图脚本：灌入演示数据，按桌面/手机两种宽度截图 */
const fs = require('fs');
const path = require('path');

const DEBUG = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9222);
let idc = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getPageTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(DEBUG + '/json/list')).json();
      const page = list.find(t => t.type === 'page' && /127\.0\.0\.1/.test(t.url)) || list.find(t => t.type === 'page');
      if (page) return page;
    } catch (e) { /* 未启动 */ }
    await sleep(500);
  }
  throw new Error('找不到页面调试目标');
}
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.addEventListener('open', () => resolve(ws));
    ws.addEventListener('error', () => reject(new Error('WS 连接失败')));
  });
}
function send(ws, method, params) {
  return new Promise((resolve, reject) => {
    const id = ++idc;
    const onMsg = ev => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id !== id) return;
      ws.removeEventListener('message', onMsg);
      if (msg.error) reject(new Error(method + ' 失败：' + JSON.stringify(msg.error)));
      else resolve(msg.result);
    };
    ws.addEventListener('message', onMsg);
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evalJS(ws, expression) {
  const r = await send(ws, 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('页面异常：' + JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result.value;
}
async function shot(ws, file) {
  const r = await send(ws, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
  console.log('截图      :', path.basename(file), fs.statSync(file).size + ' 字节');
}

async function main() {
  const page = await getPageTarget();
  const ws = await connect(page.webSocketDebuggerUrl);
  await send(ws, 'Page.enable', {});
  await send(ws, 'Runtime.enable', {});

  /* 清空历史消息 */
  await evalJS(ws, `fetch('/api/messages', { method: 'DELETE' }).then(r => r.status)`);
  await sleep(300);

  /* 造两个文件 */
  const seed = await evalJS(ws, `(async () => {
    const up = (name, from, size) => fetch('/api/upload?name=' + encodeURIComponent(name) + '&from=' + encodeURIComponent(from), {
      method: 'POST', body: new Blob([new Uint8Array(size)], { type: 'application/octet-stream' })
    }).then(r => r.json());
    await up('季度报表.xlsx', '本机 762F', 480 * 1024);
    await up('产品原型截图.png', 'iPhone 8F2', 1024 * 1024);
    return 'ok';
  })()`);
  console.log('灌数据    :', seed);

  /* 消息序列：对方先说话，我方回，再发文件 */
  await evalJS(ws, `(async () => {
    const post = b => fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    await post({ text: '我把这版的原型图放这儿了，你看看侧边栏的逻辑对不对', from: 'iPhone 8F2' });
    await post({ text: '看到了，整体没问题。第二个入口我改成了「文件」页签，发文件的记录也会进聊天流。', from: deviceName });
    await post({ text: '那挺好的 👍 链接：https://github.com/Yangshengyi035717/lan-share', from: 'iPhone 8F2' });
    await post({ type: 'file', name: '季度报表.xlsx', from: deviceName });
    await post({ type: 'file', name: '产品原型截图.png', from: 'iPhone 8F2' });
    await post({ text: '收到，报表我先看，晚点把结论同步过来。', from: 'iPhone 8F2' });
    return 'ok';
  })()`);
  await sleep(1200);

  /* 确保从聊天页开始截图（上一次操作可能停在文件页） */
  await evalJS(ws, `document.querySelector('.tab[data-tab="text"]').click(); 'ok'`);
  await sleep(300);

  /* 桌面视图 */
  await send(ws, 'Emulation.setDeviceMetricsOverride', { width: 1180, height: 800, deviceScaleFactor: 1, mobile: false });
  await sleep(500);
  await shot(ws, path.join(__dirname, 'ui-chat-desktop.png'));

  /* 手机视图 */
  await send(ws, 'Emulation.setDeviceMetricsOverride', { width: 414, height: 860, deviceScaleFactor: 2, mobile: true });
  await sleep(500);
  await shot(ws, path.join(__dirname, 'ui-chat-mobile.png'));

  /* 文件页签（桌面宽度，避免只剩手机布局） */
  await send(ws, 'Emulation.setDeviceMetricsOverride', { width: 1180, height: 800, deviceScaleFactor: 1, mobile: false });
  await evalJS(ws, `document.querySelector('.tab[data-tab="files"]').click(); 'ok'`);
  await sleep(400);
  await shot(ws, path.join(__dirname, 'ui-files.png'));

  const stats = await evalJS(ws, `(() => ({
    msgs: document.querySelectorAll('.msg').length,
    files: document.querySelectorAll('.file').length,
    scroll: (() => { const c = document.getElementById('chat'); return { top: Math.round(c.scrollTop), h: c.scrollHeight, ch: c.clientHeight }; })()
  }))()`);
  console.log('状态      :', JSON.stringify(stats));

  await send(ws, 'Emulation.clearDeviceMetricsOverride', {});
  ws.close();
}

main().catch(err => { console.error('截图失败：', err.message); process.exit(1); });
