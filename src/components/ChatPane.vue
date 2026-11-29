<template>
  <section
    id="pane-text"
    class="pane"
    :class="{ active }"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <div id="chat" ref="chatEl" class="chat" :class="{ 'has-msgs': hasMessages }" @scroll="onScroll">
      <div v-if="!hasMessages" id="chatEmpty" class="chat-empty">
        <img class="ico" :src="'/assets/icons/ui-chat.png'" alt="">
        发条消息，或点左下角 ＋ 发送文件<br>
        同一 WiFi 的设备会实时收到，不用刷新
      </div>
      <div v-else-if="visibleMessages.length === 0" class="chat-empty">
        <img class="ico" :src="'/assets/icons/ui-search.png'" alt="">
        没有匹配的消息
      </div>
      <MessageItem
        v-for="message in visibleMessages"
        :key="message.id"
        :message="message"
        :device-name="deviceName"
        @preview="emit('preview', $event)"
      />
    </div>

    <div id="transfers" class="transfers">
      <div v-for="item in transfers" :key="item.id" class="tr">
        <div class="tr-top">
          <span class="tr-name">{{ item.name }}</span>
          <span class="tr-pct" :style="item.status === 'error' ? { color: 'var(--danger)' } : undefined">
            {{ transferLabel(item) }}
          </span>
        </div>
        <el-progress
          :percentage="item.pct"
          :stroke-width="3"
          :show-text="false"
          :status="item.status === 'error' ? 'exception' : item.status === 'done' ? 'success' : undefined"
        />
      </div>
    </div>

    <div class="composer">
      <el-button id="plus" class="plus" circle title="发送文件" aria-label="发送文件" @click="pickFiles">＋</el-button>
      <div class="field">
        <el-input
          id="msg"
          ref="inputRef"
          v-model="text"
          class="composer-input"
          type="textarea"
          :autosize="{ minRows: 1, maxRows: 5 }"
          resize="none"
          placeholder="输入消息"
          @keydown="onKeydown"
        />
      </div>
      <el-button id="send" class="send" :class="{ 'is-muted': !canSend }" @click="send">发送</el-button>
    </div>

    <input id="pickerChat" ref="picker" type="file" multiple hidden @change="onPick">
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import MessageItem from './MessageItem.vue';
import type { ChatMessage, ShareFile, TransferItem } from '../types';
import { sendFileMessage, sendText, uploadFile } from '../api';
import { fmtSize } from '../utils/format';

const props = defineProps<{
  active: boolean;
  messages: ChatMessage[];
  deviceName: string;
  query: string;
}>();

const emit = defineEmits<{
  (e: 'preview', file: ShareFile): void;
}>();

const text = ref('');
const sending = ref(false);
const chatEl = ref<HTMLElement | null>(null);
const picker = ref<HTMLInputElement | null>(null);
const transfers = ref<TransferItem[]>([]);
const stickBottom = ref(true);
const dragging = ref(false);
let transferSeq = 0;

const canSend = computed(() => text.value.trim().length > 0);
const hasMessages = computed(() => props.messages.length > 0);

const visibleMessages = computed(() => {
  const q = props.query.trim().toLowerCase();
  if (!q) return props.messages;
  return props.messages.filter(message => {
    const haystack =
      message.type === 'file' && message.file
        ? (message.file.name + ' ' + message.from).toLowerCase()
        : (message.text + ' ' + message.from).toLowerCase();
    return haystack.includes(q);
  });
});

watch(
  () => props.messages.length,
  async () => {
    await nextTick();
    if (stickBottom.value) scrollToBottom();
  },
  { flush: 'post' }
);

watch(
  () => props.query,
  async () => {
    await nextTick();
    if (stickBottom.value) scrollToBottom();
  }
);

function scrollToBottom() {
  const el = chatEl.value;
  if (el) el.scrollTop = el.scrollHeight;
}

function onScroll() {
  const el = chatEl.value;
  if (!el) return;
  stickBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
}

function onActivate() {
  stickBottom.value = true;
  nextTick(() => {
    scrollToBottom();
    if (!('ontouchstart' in window)) {
      const input = document.getElementById('msg') as HTMLTextAreaElement | null;
      input?.focus();
    }
  });
}

function transferLabel(item: TransferItem) {
  if (item.status === 'done') return '✓ 已发送';
  if (item.status === 'error') return '✗ ' + (item.error || '失败');
  return item.pct + '%';
}

function pickFiles() {
  picker.value?.click();
}

function onPick() {
  const input = picker.value;
  if (input && input.files) uploadFiles(input.files);
  if (input) input.value = '';
}

function onDragOver(event: DragEvent) {
  event.preventDefault();
  dragging.value = true;
}

function onDragLeave(event: DragEvent) {
  if ((event.target as HTMLElement).closest('#pane-text')) dragging.value = false;
}

function onDrop(event: DragEvent) {
  event.preventDefault();
  dragging.value = false;
  if (event.dataTransfer && event.dataTransfer.files.length) uploadFiles(event.dataTransfer.files);
}

function addTransfer(name: string): TransferItem {
  const item: TransferItem = { id: ++transferSeq, name, pct: 0, status: 'uploading' };
  transfers.value.push(item);
  return item;
}

async function uploadOne(file: File) {
  const item = addTransfer(file.name + ' · ' + fmtSize(file.size));
  try {
    await uploadFile(file, props.deviceName, pct => {
      item.pct = pct;
    });
    item.pct = 100;
    await sendFileMessage(file.name, props.deviceName);
    item.status = 'done';
    window.setTimeout(() => {
      transfers.value = transfers.value.filter(t => t.id !== item.id);
    }, 1400);
  } catch (error) {
    item.status = 'error';
    item.error = error instanceof Error ? error.message : String(error);
    window.setTimeout(() => {
      transfers.value = transfers.value.filter(t => t.id !== item.id);
    }, 5000);
  }
}

async function uploadFiles(files: FileList | File[]) {
  const list = Array.from(files);
  for (const file of list) await uploadOne(file);
}

async function send() {
  const value = text.value.trim();
  if (!value || sending.value) return;
  sending.value = true;
  try {
    await sendText(value, props.deviceName);
    text.value = '';
    await nextTick();
    stickBottom.value = true;
    scrollToBottom();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '发送失败，请检查连接');
  } finally {
    sending.value = false;
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    send();
  }
}

defineExpose({ uploadFiles, onActivate });
</script>
