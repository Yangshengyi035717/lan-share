'use strict';

/**
 * UI 端到端自测（CDP）：验证 IM 版式的页签、实时消息、文件消息、未读、搜索、滚动
 * 用法：先启动 Electron 加 --remote-debugging-port=9222，再 node ui-test.js
 */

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
    } catch (e) { /* 还没起来 */ }
    await sleep(500);
  }
  throw new Error('找不到页面调试目标，应用没起来？');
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

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log((ok ? '✓' : '✗') + ' ' + name + (detail ? '  ' + detail : ''));
}

async function main() {
  const page = await getPageTarget();
  const ws = await connect(page.webSocketDebuggerUrl);
  await send(ws, 'Page.enable', {});
  await send(ws, 'Runtime.enable', {});

  /* 清空历史消息 */
  await evalJS(ws, `fetch('/api/messages', { method: 'DELETE' }).then(r => r.status)`);
  await sleep(300);

  /* 1. 结构：页签 + 面板 + 输入组件 */
  const struct = await evalJS(ws, `(() => ({
      tabs: [...document.querySelectorAll('.tab')].map(t => t.dataset.tab),
      panes: [...document.querySelectorAll('.pane')].map(p => p.id + ':' + getComputedStyle(p).display),
      hasPlus: !!document.getElementById('plus'),
      hasSearch: !!document.getElementById('q'),
      placeholder: document.getElementById('msg').placeholder
    }))()`);
  check('页签结构', JSON.stringify(struct.tabs) === '["text","files"]', JSON.stringify(struct));
  check('搜索/＋按钮', struct.hasPlus && struct.hasSearch);

  /* 2. 页签切换 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="files"]').click(); 'ok'`);
  await sleep(250);
  const paneState = await evalJS(ws, `(() => ({
      files: getComputedStyle(document.getElementById('pane-files')).display,
      text: getComputedStyle(document.getElementById('pane-text')).display,
      active: document.querySelector('.tab.active').dataset.tab
    }))()`);
  check('切到文件页签', paneState.files === 'flex' && paneState.text === 'none' && paneState.active === 'files', JSON.stringify(paneState));

  await evalJS(ws, `document.querySelector('.tab[data-tab="text"]').click(); 'ok'`);
  await sleep(250);
  const paneBack = await evalJS(ws, `(() => ({
      files: getComputedStyle(document.getElementById('pane-files')).display,
      text: getComputedStyle(document.getElementById('pane-text')).display
    }))()`);
  check('切回聊天页签', paneBack.text === 'flex' && paneBack.files === 'none', JSON.stringify(paneBack));

  /* 3. 界面发送文本 */
  await evalJS(ws, `(async () => {
      const ta = document.getElementById('msg');
      ta.value = '本机发送的测试消息 https://example.com/x';
      ta.dispatchEvent(new Event('input'));
      await new Promise(r => setTimeout(r, 120));
      document.getElementById('send').click();
      return 'ok';
    })()`);
  await sleep(1000);
  const sent = await evalJS(ws, `(() => {
      const msgs = [...document.querySelectorAll('.msg')];
      const last = msgs[msgs.length - 1];
      return { count: msgs.length, text: last && last.querySelector('.bubble').innerText,
               mine: last && last.classList.contains('mine'),
               link: !!(last && last.querySelector('.bubble a')) };
    })()`);
  check('界面发送 + 归属自己', sent.count === 1 && sent.mine && sent.text.includes('example.com'), JSON.stringify(sent));
  check('链接自动可点', sent.link === true);

  /* 4. 另一台设备推送文本，不刷新即出现 */
  await evalJS(ws, `fetch('/api/messages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '来自另一台设备的实时消息', from: '另一台设备' })
    }).then(r => r.text())`);
  await sleep(900);
  const pushed = await evalJS(ws, `(() => {
      const msgs = [...document.querySelectorAll('.msg')];
      const last = msgs[msgs.length - 1];
      return { count: msgs.length, text: last && last.querySelector('.bubble').innerText,
               mine: last && last.classList.contains('mine') };
    })()`);
  check('实时推送无需刷新', pushed.count === 2 && pushed.text.includes('实时消息') && !pushed.mine, JSON.stringify(pushed));

  /* 5. 文件消息（上传 + 一条 file 消息） */
  await evalJS(ws, `(async () => {
      await fetch('/api/upload?name=' + encodeURIComponent('ui-check.txt') + '&from=' + encodeURIComponent(deviceName), {
        method: 'POST', body: new Blob(['hello lan share'], { type: 'text/plain' })
      });
      await fetch('/api/messages', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'file', name: 'ui-check.txt', from: deviceName })
      });
      return 'ok';
    })()`);
  await sleep(900);
  const fileMsg = await evalJS(ws, `(() => {
      const b = document.querySelector('.msg .bubble.fileb');
      return b ? { name: b.querySelector('.fb-name').innerText, size: b.querySelector('.fb-size').innerText,
                   links: [...b.querySelectorAll('a')].map(a => a.getAttribute('href')) } : null;
    })()`);
  check('文件消息气泡', !!fileMsg && fileMsg.name === 'ui-check.txt' && fileMsg.links.length >= 1, JSON.stringify(fileMsg));

  /* 6. 未读角标：停在文件页签时收到消息 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="files"]').click(); 'ok'`);
  await sleep(200);
  await evalJS(ws, `fetch('/api/messages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '你不在聊天页时来的消息', from: '另一台设备' })
    }).then(r => r.text())`);
  await sleep(800);
  const badge = await evalJS(ws, `(() => {
      const b = document.getElementById('badge');
      return { show: b.classList.contains('show'), text: b.textContent };
    })()`);
  check('未读角标', badge.show && badge.text === '1', JSON.stringify(badge));

  await evalJS(ws, `document.querySelector('.tab[data-tab="text"]').click(); 'ok'`);
  await sleep(300);
  const badgeAfter = await evalJS(ws, `(() => {
      const b = document.getElementById('badge');
      return { show: b.classList.contains('show'), count: document.querySelectorAll('.msg').length };
    })()`);
  check('切回后清除角标', badgeAfter.show === false && badgeAfter.count === 4, JSON.stringify(badgeAfter));

  /* 7. 搜索过滤 */
  const search = await evalJS(ws, `(async () => {
      const q = document.getElementById('q');
      q.value = 'ui-check';
      q.dispatchEvent(new Event('input'));
      await new Promise(r => setTimeout(r, 220));
      const vis = sel => [...document.querySelectorAll(sel)].filter(e => e.style.display !== 'none');
      const r = { msgs: vis('.msg').length, files: vis('.file').length };
      q.value = '';
      q.dispatchEvent(new Event('input'));
      await new Promise(r => setTimeout(r, 220));
      return r;
    })()`);
  check('搜索过滤消息与文件', search.msgs === 1 && search.files === 1, JSON.stringify(search));

  /* 8. 夜间模式开关：切换后立即生效并记住偏好 */
  const themeBefore = await evalJS(ws, `(() => ({
      dark: document.documentElement.classList.contains('dark'),
      stored: localStorage.getItem('lan-share-theme')
    }))()`);
  await evalJS(ws, `document.getElementById('themeToggle').click(); 'ok'`);
  await sleep(250);
  const themeAfter = await evalJS(ws, `(() => ({
      dark: document.documentElement.classList.contains('dark'),
      stored: localStorage.getItem('lan-share-theme'),
      title: document.getElementById('themeToggle').getAttribute('title')
    }))()`);
  check(
    '夜间模式开关',
    themeAfter.dark === !themeBefore.dark && themeAfter.stored === (themeAfter.dark ? 'dark' : 'light'),
    JSON.stringify({ before: themeBefore, after: themeAfter })
  );
  await evalJS(ws, `document.getElementById('themeToggle').click(); 'ok'`);
  await sleep(200);

  /* 9. 赞赏我弹窗：两张收款码都要加载出来 */
  await evalJS(ws, `document.getElementById('donateBtn').click(); 'ok'`);
  await sleep(500);
  const donate = await evalJS(ws, `(() => {
      const dlg = document.querySelector('.donate-dialog');
      const imgs = [...document.querySelectorAll('.donate-dialog img')];
      return {
        open: !!dlg && getComputedStyle(dlg).display !== 'none',
        title: dlg && dlg.querySelector('.donate-head-text h2')?.innerText,
        images: imgs.map(i => ({ src: i.getAttribute('src'), w: i.naturalWidth, h: i.naturalHeight }))
      };
    })()`);
  check(
    '赞赏我弹窗与收款码',
    donate.open && donate.title === '赞赏我' && donate.images.length === 2
      && donate.images.every(i => i.w > 0 && i.h > 0),
    JSON.stringify(donate)
  );
  await shot(ws, path.join(__dirname, 'ui-donate.png'));
  await evalJS(ws, `document.querySelector('.donate-dialog .el-dialog__headerbtn').click(); 'ok'`);
  await sleep(300);

  await shot(ws, path.join(__dirname, 'ui-text.png'));

  /* 8. 文件页签 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="files"]').click(); 'ok'`);
  await sleep(400);
  const filesPane = await evalJS(ws, `(() => ({
      display: getComputedStyle(document.getElementById('pane-files')).display,
      count: document.querySelectorAll('.file').length,
      badge: document.getElementById('fileCount').textContent
    }))()`);
  check('文件页签列表', filesPane.display === 'flex' && filesPane.count >= 1, JSON.stringify(filesPane));
  await shot(ws, path.join(__dirname, 'ui-files.png'));

  /* 9. 多条消息滚动 */
  await evalJS(ws, `document.querySelector('.tab[data-tab="text"]').click(); 'ok'`);
  await sleep(200);
  await evalJS(ws, `Promise.all(Array.from({ length: 16 }, (_, i) =>
      fetch('/api/messages', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '填充消息 #' + (i + 1) + ' 用于验证滚动位置', from: '另一台设备' })
      })
    )).then(rs => rs.length)`);
  await sleep(1500);

  const scrollInfo = await evalJS(ws, `(() => {
      const c = document.getElementById('chat');
      return { count: c.querySelectorAll('.msg').length, scrollTop: Math.round(c.scrollTop),
               scrollHeight: c.scrollHeight, clientHeight: c.clientHeight,
               atBottom: Math.abs(c.scrollHeight - c.scrollTop - c.clientHeight) < 8 };
    })()`);
  check('新消息自动滚到底', scrollInfo.atBottom === true && scrollInfo.count >= 18, JSON.stringify(scrollInfo));

  const topReach = await evalJS(ws, `(() => {
      const c = document.getElementById('chat');
      c.scrollTop = 0;
      const r = c.querySelector('.msg').getBoundingClientRect();
      return Math.round(r.top - c.getBoundingClientRect().top);
    })()`);
  check('顶部内容可达', topReach >= 0, topReach + 'px');

  await evalJS(ws, `(() => { const c = document.getElementById('chat'); c.scrollTop = c.scrollHeight; return 1; })()`);
  await shot(ws, path.join(__dirname, 'ui-overflow.png'));

  /* 收尾 */
  await evalJS(ws, `fetch('/api/messages', { method: 'DELETE' }).then(r => r.status)`);
  await evalJS(ws, `fetch('/api/file?name=' + encodeURIComponent('ui-check.txt'), { method: 'DELETE' }).then(r => r.status)`);
  console.log('清理      : 消息与测试文件已删除');

  ws.close();

  const failed = results.filter(r => !r.ok);
  console.log('\n结果      : ' + (results.length - failed.length) + '/' + results.length + ' 通过');
  if (failed.length) process.exit(1);
}

main().catch(err => {
  console.error('UI 测试失败：', err.message);
  process.exit(1);
});
