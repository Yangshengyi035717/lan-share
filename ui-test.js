'use strict';

/**
 * UI 端到端自测：用 Chrome DevTools 协议操作打包后的应用页面
 * 用法：先启动 dist\win-unpacked\局域网互传.exe --remote-debugging-port=9222
 *      再执行 node ui-test.js
 */

const fs = require('fs');
const path = require('path');

const DEBUG = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9222);
let idc = 0;

async function getPageTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(DEBUG + '/json/list')).json();
      const page = list.find(t => t.type === 'page' && /127\.0\.0\.1/.test(t.url))
                || list.find(t => t.type === 'page');
      if (page) return page;
    } catch (e) { /* 还没起来 */ }
    await sleep(500);
  }
  throw new Error('找不到页面调试目标，应用没起来？');
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.addEventListener('open', () => resolve(ws));
    ws.addEventListener('error', e => reject(new Error('WS 连接失败')));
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
  if (r.exceptionDetails) throw new Error('页面异常：' + JSON.stringify(r.exceptionDetails).slice(0, 300));
  return r.result.value;
}

async function shot(ws, file) {
  const r = await send(ws, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
  console.log('截图      :', file, fs.statSync(file).size + ' 字节');
}

async function main() {
  const page = await getPageTarget();
  console.log('页面      :', page.url);

  const ws = await connect(page.webSocketDebuggerUrl);
  await send(ws, 'Page.enable', {});
  await send(ws, 'Runtime.enable', {});

  /* 1. 页签结构 */
  const tabs = await evalJS(ws, `(() => ({
      tabs: [...document.querySelectorAll('.tab')].map(t => t.dataset.tab),
      panes: [...document.querySelectorAll('.pane')].map(p => p.id + ':' + getComputedStyle(p).display)
    }))()`);
  console.log('初始页签  :', JSON.stringify(tabs));

  /* 2. 切到文字页签 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="text"]').click(); 'ok'`);
  await sleep(300);
  const afterSwitch = await evalJS(ws, `(() => ({
      files: getComputedStyle(document.getElementById('pane-files')).display,
      text: getComputedStyle(document.getElementById('pane-text')).display,
      activeTab: document.querySelector('.tab.active').dataset.tab
    }))()`);
  console.log('切换后    :', JSON.stringify(afterSwitch));

  /* 3. 通过界面发送一条消息 */
  await evalJS(ws, `(() => {
      const ta = document.getElementById('msg');
      ta.value = '本机发送的测试消息 https://example.com/x';
      ta.dispatchEvent(new Event('input'));
      document.getElementById('send').click();
      return 'sent';
    })()`);
  await sleep(1200);
  let counts = await evalJS(ws, `(() => {
      const msgs = document.querySelectorAll('.msg');
      return { count: msgs.length, last: msgs.length ? msgs[msgs.length-1].querySelector('.bubble').innerText : '' };
    })()`);
  console.log('发送后    :', JSON.stringify(counts));

  /* 4. 模拟另一台设备发消息，验证无需刷新就出现 */
  await evalJS(ws, `fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '来自另一台设备的实时消息', from: '另一台设备' })
    }).then(r => r.text())`);
  await sleep(1200);
  counts = await evalJS(ws, `(() => {
      const msgs = [...document.querySelectorAll('.msg')];
      return { count: msgs.length, last: msgs.length ? msgs[msgs.length-1].querySelector('.bubble').innerText : '' };
    })()`);
  console.log('推送到达  :', JSON.stringify(counts));

  await shot(ws, path.join(__dirname, 'ui-text.png'));

  /* 5. 回到文件页签截图 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="files"]').click(); 'ok'`);
  await sleep(400);
  const filePaneText = await evalJS(ws, `getComputedStyle(document.getElementById('pane-files')).display`);
  console.log('文件页签  :', filePaneText);
  await shot(ws, path.join(__dirname, 'ui-files.png'));

  /* 6. 多条消息滚动测试 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="text"]').click(); 'ok'`);
  await sleep(200);
  await evalJS(ws, `Promise.all(Array.from({length: 12}, (_, i) =>
      fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '填充消息 #' + (i + 1) + ' 用于验证滚动位置', from: '另一台设备' })
      })
    )).then(rs => rs.length)`);
  await sleep(1500);

  const scrollInfo = await evalJS(ws, `(() => {
      const c = document.getElementById('chat');
      return {
        count: c.querySelectorAll('.msg').length,
        scrollTop: Math.round(c.scrollTop),
        scrollHeight: c.scrollHeight,
        clientHeight: c.clientHeight,
        atBottom: Math.abs(c.scrollHeight - c.scrollTop - c.clientHeight) < 4
      };
    })()`);
  console.log('滚动状态  :', JSON.stringify(scrollInfo));

  const topReach = await evalJS(ws, `(() => {
      const c = document.getElementById('chat');
      c.scrollTop = 0;
      const r = c.querySelector('.msg').getBoundingClientRect();
      return Math.round(r.top - c.getBoundingClientRect().top);
    })()`);
  console.log('顶部可达  :', topReach + 'px（>0 说明没被裁掉）');

  await evalJS(ws, `(() => { const c = document.getElementById('chat'); c.scrollTop = c.scrollHeight; return 1; })()`);
  await shot(ws, path.join(__dirname, 'ui-overflow.png'));

  /* 收尾：清掉测试消息 */
  await evalJS(ws, `fetch('/api/messages', { method: 'DELETE' }).then(r => r.status)`);
  console.log('清理消息  : done');

  ws.close();
}

main().catch(err => {
  console.error('UI 测试失败：', err.message);
  process.exit(1);
});
