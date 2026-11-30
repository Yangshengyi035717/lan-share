'use strict';

const DEBUG = 'http://127.0.0.1:' + (process.env.CDP_PORT || 9222);
let idc = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getPageTarget() {
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch(DEBUG + '/json/list')).json();
      const page = list.find(t => t.type === 'page' && /127\.0\.0\.1/.test(t.url));
      if (page) return page;
    } catch (e) { /* noop */ }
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

async function key(ws, key, code, modifiers, vk) {
  await send(ws, 'Input.dispatchKeyEvent', {
    type: 'rawKeyDown', key, code, modifiers,
    windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk
  });
  await send(ws, 'Input.dispatchKeyEvent', {
    type: 'keyUp', key, code, modifiers,
    windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk
  });
  await sleep(350);
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? '✓' : '✗') + ' ' + name + (detail ? '  ' + detail : ''));
}

async function main() {
  const page = await getPageTarget();
  const ws = await connect(page.webSocketDebuggerUrl);
  await send(ws, 'Runtime.enable', {});

  const initial = await evalJS(ws, `({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight })`);

  // Ctrl + Shift + = 等价于 Ctrl ++
  await key(ws, '+', 'Equal', 10, 187);
  const plus = await evalJS(ws, `({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight })`);
  check('Ctrl++ 放大', plus.dpr > initial.dpr, `dpr ${initial.dpr} -> ${plus.dpr}, css ${initial.w} -> ${plus.w}`);

  // Ctrl + = 也应放大，且只放大一档
  await key(ws, '=', 'Equal', 2, 187);
  const equals = await evalJS(ws, `({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight })`);
  check('Ctrl+= 单次放大一档', equals.dpr > plus.dpr && equals.dpr < initial.dpr * 2, `dpr ${plus.dpr} -> ${equals.dpr}`);

  // 小键盘 +
  await key(ws, '+', 'NumpadAdd', 2, 107);
  const numpad = await evalJS(ws, `({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight })`);
  check('小键盘 Ctrl++ 放大', numpad.dpr > equals.dpr, `dpr ${equals.dpr} -> ${numpad.dpr}`);

  // Ctrl + 0 还原
  await key(ws, '0', 'Digit0', 2, 48);
  const reset = await evalJS(ws, `({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight })`);
  check('Ctrl+0 还原', Math.abs(reset.dpr - initial.dpr) < 0.01, `dpr ${numpad.dpr} -> ${reset.dpr}`);

  // 输入框内仍可正常输入加号，快捷键不应吞掉普通字符
  await evalJS(ws, `(() => { const ta = document.getElementById('msg'); ta.focus(); ta.value = ''; return 'ok'; })()`);
  await send(ws, 'Input.insertText', { text: '+' });
  await sleep(200);
  const typed = await evalJS(ws, `document.getElementById('msg').value`);
  check('输入框普通加号不受影响', typed === '+', JSON.stringify(typed));

  ws.close();
  const failed = results.filter(r => !r.ok);
  if (failed.length) {
    console.error('缩放快捷键测试失败：' + failed.map(f => f.name).join('、'));
    process.exitCode = 1;
  } else {
    console.log('缩放快捷键测试全部通过');
  }
}

main().catch(err => { console.error(err); process.exit(1); });
