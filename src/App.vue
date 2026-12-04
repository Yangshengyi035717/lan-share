<template>
  <div class="app-shell">
    <div class="wrap">
      <AppHeader
        :connected="connected"
        :address="address"
        :query="query"
        @update:query="query = $event"
        @copy="copyAddress"
      />

      <nav id="tabs" class="tabs">
        <button class="tab" :class="{ active: tab === 'text' }" data-tab="text" type="button" @click="switchTab('text')">
          聊天<i id="badge" class="badge" :class="{ show: unread > 0 }">{{ badgeText }}</i>
        </button>
        <button class="tab" :class="{ active: tab === 'files' }" data-tab="files" type="button" @click="switchTab('files')">
          文件<span id="fileCount" class="count">{{ files.length }}</span>
        </button>
        <button
          id="donateBtn"
          class="donate-btn"
          type="button"
          aria-label="赞赏我"
          title="赞赏我"
          @click="donateVisible = true"
        >
          <el-icon :size="15"><Coffee /></el-icon>
          <span>赞赏我</span>
        </button>
        <button
          id="themeToggle"
          class="theme-toggle"
          type="button"
          :title="isDark ? '切换到日间模式' : '切换到夜间模式'"
          :aria-label="isDark ? '切换到日间模式' : '切换到夜间模式'"
          @click="toggleTheme"
        >
          <el-icon :size="17"><Sunny v-if="isDark" /><Moon v-else /></el-icon>
        </button>
      </nav>

      <ChatPane
        id="pane-text"
        ref="chatRef"
        :active="tab === 'text'"
        :messages="messages"
        :device-name="deviceName"
        :query="query"
        @preview="openPreview"
      />

      <FilesPane
        id="pane-files"
        ref="filesRef"
        :active="tab === 'files'"
        :files="files"
        :device-name="deviceName"
        :query="query"
        @preview="openPreview"
      />
    </div>

    <PreviewDialog v-model="previewVisible" :file="previewFile" :device-name="deviceName" />
    <DonateDialog v-model="donateVisible" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Coffee, Moon, Sunny } from '@element-plus/icons-vue';
import AppHeader from './components/AppHeader.vue';
import ChatPane from './components/ChatPane.vue';
import DonateDialog from './components/DonateDialog.vue';
import FilesPane from './components/FilesPane.vue';
import PreviewDialog from './components/preview/PreviewDialog.vue';
import type { ChatMessage, ServerInfo, ShareFile } from './types';
import { fetchFiles, fetchInfo, fetchMessages } from './api';
import { copyText } from './utils/clipboard';

interface ChatPaneExpose {
  uploadFiles: (files: FileList | File[]) => Promise<void>;
  onActivate: () => void;
}

interface FilesPaneExpose {
  uploadFiles: (files: FileList | File[]) => Promise<void>;
}

const deviceName = window.deviceName || '设备';
const tab = ref<'text' | 'files'>('text');
const messages = ref<ChatMessage[]>([]);
const files = ref<ShareFile[]>([]);
const info = ref<ServerInfo | null>(null);
const connected = ref(false);
const unread = ref(0);
const query = ref('');
const previewVisible = ref(false);
const previewFile = ref<ShareFile | null>(null);
const donateVisible = ref(false);
const chatRef = ref<ChatPaneExpose | null>(null);
const filesRef = ref<FilesPaneExpose | null>(null);
const isDark = ref(document.documentElement.classList.contains('dark'));

let es: EventSource | null = null;
let themeObserver: MutationObserver | null = null;

const address = computed(() => {
  if (!info.value) return '';
  return (info.value.urls && info.value.urls[0]) || 'http://127.0.0.1:' + info.value.port;
});

const badgeText = computed(() => (unread.value > 0 ? (unread.value > 99 ? '99+' : String(unread.value)) : ''));

onMounted(() => {
  loadInfo();
  loadInitialData();
  connect();
  window.addEventListener('paste', onPaste);
  themeObserver = new MutationObserver(() => {
    isDark.value = document.documentElement.classList.contains('dark');
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});

onBeforeUnmount(() => {
  if (es) es.close();
  window.removeEventListener('paste', onPaste);
  themeObserver?.disconnect();
});

function switchTab(name: 'text' | 'files') {
  tab.value = name;
  if (name === 'text') {
    unread.value = 0;
    nextTick(() => chatRef.value?.onActivate());
  }
}

function toggleTheme() {
  isDark.value = !isDark.value;
  document.documentElement.classList.toggle('dark', isDark.value);
  try {
    localStorage.setItem('lan-share-theme', isDark.value ? 'dark' : 'light');
  } catch (_e) {
    /* 隐私模式可能不可用 */
  }
}

async function loadInfo() {
  try {
    info.value = await fetchInfo();
  } catch (_e) {
    /* 状态栏会提示连接失败 */
  }
}

async function loadInitialData() {
  try {
    const [initialFiles, initialMessages] = await Promise.all([fetchFiles(), fetchMessages()]);
    if (!files.value.length) files.value = initialFiles;
    if (!messages.value.length) messages.value = initialMessages;
  } catch (_e) {
    /* SSE 会补发快照 */
  }
}

function connect() {
  es = new EventSource('/api/events');
  es.onopen = () => {
    connected.value = true;
    loadInfo();
  };
  es.onerror = () => {
    connected.value = false;
  };
  es.onmessage = event => {
    let payload: unknown;
    try {
      payload = JSON.parse(event.data);
    } catch (_e) {
      return;
    }
    const data = payload as {
      type?: string;
      files?: ShareFile[];
      messages?: ChatMessage[];
      message?: ChatMessage;
    };
    if (data.type === 'files') {
      files.value = data.files || [];
    } else if (data.type === 'messages') {
      messages.value = data.messages || [];
    } else if (data.type === 'message' && data.message) {
      const incoming = data.message;
      if (!messages.value.some(m => m.id === incoming.id)) {
        messages.value = messages.value.concat(incoming).slice(-200);
      }
      if (tab.value !== 'text' && incoming.from !== deviceName) {
        unread.value += 1;
      }
    }
  };
}

function openPreview(file: ShareFile) {
  previewFile.value = { ...file };
  previewVisible.value = true;
}

async function copyAddress() {
  if (!address.value) return;
  if (await copyText(address.value)) ElMessage.success('已复制局域网地址');
  else ElMessage.error('复制失败，请手动选择地址');
}

function onPaste(event: ClipboardEvent) {
  const target = event.target as HTMLElement | null;
  if (target && /^(INPUT|TEXTAREA)$/.test(target.tagName)) return;
  const items = event.clipboardData?.items;
  if (!items) return;
  const pasted: File[] = [];
  for (const item of Array.from(items)) {
    if (item.kind === 'file') {
      const file = item.getAsFile();
      if (file) pasted.push(file);
    }
  }
  if (!pasted.length) return;
  if (tab.value === 'text') chatRef.value?.uploadFiles(pasted);
  else filesRef.value?.uploadFiles(pasted);
}
</script>
