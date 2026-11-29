import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import 'element-plus/dist/index.css';
import 'element-plus/theme-chalk/dark/css-vars.css';
import 'highlight.js/styles/atom-one-dark.css';
import App from './App.vue';
import './styles/main.css';
import './styles/preview.css';
import { resolveDeviceName } from './device';

const THEME_KEY = 'lan-share-theme';

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
}

function initTheme() {
  let saved: string | null = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (_e) { /* 隐私模式可能不可用 */ }
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved === 'dark');
    return;
  }

  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  applyTheme(mq.matches);
  mq.addEventListener('change', event => {
    let explicit: string | null = null;
    try { explicit = localStorage.getItem(THEME_KEY); } catch (_e) { /* noop */ }
    if (!explicit) applyTheme(event.matches);
  });
}

function hideBoot() {
  const el = document.getElementById('boot');
  if (!el || el.classList.contains('hide')) return;
  el.classList.add('hide');
  window.setTimeout(() => el.remove(), 420);
}

initTheme();
window.deviceName = resolveDeviceName();

const app = createApp(App);
app.use(ElementPlus, { locale: zhCn });
app.mount('#app');

window.setTimeout(hideBoot, 320);
window.setTimeout(hideBoot, 2200);
