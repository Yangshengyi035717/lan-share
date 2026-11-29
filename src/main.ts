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

function applyColorScheme() {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (dark: boolean) => document.documentElement.classList.toggle('dark', dark);
  apply(mq.matches);
  mq.addEventListener('change', e => apply(e.matches));
}

function hideBoot() {
  const el = document.getElementById('boot');
  if (!el || el.classList.contains('hide')) return;
  el.classList.add('hide');
  window.setTimeout(() => el.remove(), 420);
}

applyColorScheme();
window.deviceName = resolveDeviceName();

const app = createApp(App);
app.use(ElementPlus, { locale: zhCn });
app.mount('#app');

window.setTimeout(hideBoot, 320);
window.setTimeout(hideBoot, 2200);
