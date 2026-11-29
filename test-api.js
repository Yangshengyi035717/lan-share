'use strict';

/** 后端接口自测：node server.js 启动后执行 node test-api.js */

const http = require('http');

const B = 'http://127.0.0.1:' + (process.env.PORT || 8080);
const FILE = '测试 upload.txt';

async function main() {
  const info = await (await fetch(B + '/api/info')).json();
  console.log('info      :', JSON.stringify(info));

  /* ---------- 文件 ---------- */
  const up = await fetch(B + '/api/upload?name=' + encodeURIComponent(FILE) + '&from=' + encodeURIComponent('测试设备 A'), {
    method: 'POST',
    body: Buffer.from('hello lanshare 测试内容', 'utf8'),
    headers: { 'Content-Type': 'application/octet-stream' }
  });
  console.log('upload    :', up.status, await up.text());

  console.log('files     :', JSON.stringify(await (await fetch(B + '/api/files')).json()));

  const dl = await fetch(B + '/api/download?name=' + encodeURIComponent(FILE));
  console.log('download  :', dl.status, JSON.stringify((await dl.text()).trim()));

  const pv = await fetch(B + '/api/preview?name=' + encodeURIComponent(FILE));
  console.log('preview   :', pv.status, pv.headers.get('content-type'), pv.headers.get('content-disposition'));

  const range = await fetch(B + '/api/preview?name=' + encodeURIComponent(FILE), { headers: { Range: 'bytes=0-4' } });
  console.log('range     :', range.status, range.headers.get('content-range'), JSON.stringify((await range.text()).trim()), '（206 表示支持拖动播放/翻页）');

  /* ---------- 文字消息 ---------- */
  const p1 = await fetch(B + '/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '第一条：https://example.com/a', from: '测试设备 A' })
  });
  console.log('msg post  :', p1.status, await p1.text());
  console.log('msg list  :', JSON.stringify(await (await fetch(B + '/api/messages')).json()));

  /* ---------- 文件消息 ---------- */
  const pf = await fetch(B + '/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'file', name: FILE, from: '测试设备 A' })
  });
  console.log('file msg  :', pf.status, await pf.text());

  const miss = await fetch(B + '/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'file', name: '不存在的文件.bin', from: '测试设备 A' })
  });
  console.log('miss file :', miss.status, await miss.text(), '（404 表示文件不存在）');

  /* ---------- SSE 实时推送：连上后另一台设备发消息 ---------- */
  await new Promise(resolve => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    const req = http.get(B + '/api/events', r => {
      console.log('sse       :', r.statusCode, r.headers['content-type']);
      let buf = '';
      const timer = setTimeout(() => {
        fetch(B + '/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: '另一台设备发来的实时消息', from: '另一台设备' })
        }).catch(() => {});
      }, 600);
      r.on('data', chunk => {
        buf += chunk;
        const blocks = buf.split('\n\n');
        buf = blocks.pop();
        for (const block of blocks) {
          const line = block.split('\n').find(l => l.startsWith('data:'));
          if (!line) continue;
          let evt;
          try { evt = JSON.parse(line.slice(5).trim()); } catch (e) { continue; }
          if (evt.type === 'files') console.log('sse files :', (evt.files || []).length + ' 个文件');
          if (evt.type === 'messages') console.log('sse snap  :', (evt.messages || []).length + ' 条历史');
          if (evt.type === 'message') {
            console.log('sse push  :', JSON.stringify(evt.message));
            clearTimeout(timer);
            r.destroy();
            finish();
          }
        }
      });
    });
    req.on('error', () => finish());
    setTimeout(() => {
      if (done) return;
      console.log('sse push  : 超时，未收到实时消息');
      try { req.destroy(); } catch (e) {}
      finish();
    }, 8000);
  });

  /* ---------- 清理 ---------- */
  const clr = await fetch(B + '/api/messages', { method: 'DELETE' });
  console.log('msg clear :', clr.status, JSON.stringify(await (await fetch(B + '/api/messages')).json()));

  const del = await fetch(B + '/api/file?name=' + encodeURIComponent(FILE), { method: 'DELETE' });
  console.log('delete    :', del.status, await del.text());
  console.log('after del :', JSON.stringify(await (await fetch(B + '/api/files')).json()));
}

main().catch(err => {
  console.error('测试失败：', err);
  process.exit(1);
});
