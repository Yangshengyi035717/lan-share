<template>
  <div class="msg" :class="{ mine }" :data-search="searchText">
    <div class="avatar" :style="{ background: avatar.bg }">
      <img :src="avatar.icon" alt="">
    </div>

    <div class="body">
      <div class="bubble" :class="{ fileb: isFile }">
        <template v-if="isFile && message.file">
          <div class="fb-ico">
            <img :src="fileIcon" alt="">
          </div>
          <div class="fb-main">
            <div class="fb-name" :title="message.file.name">{{ message.file.name }}</div>
            <div class="fb-size">{{ fmtSize(message.file.size) }}</div>
          </div>
          <div class="fb-act">
            <a :href="previewHref" @click.prevent="openPreview">预览</a>
            <a :href="downloadHref">下载</a>
          </div>
        </template>
        <template v-else>
          <template v-for="(part, index) in parts" :key="index">
            <a v-if="part.type === 'link'" :href="part.value" target="_blank" rel="noopener">{{ part.value }}</a>
            <template v-else>{{ part.value }}</template>
          </template>
        </template>
      </div>

      <div class="meta">
        <span>{{ who }} · {{ fmtClock(message.time) }}</span>
        <button type="button" @click="copy">复制</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ElMessage } from 'element-plus';
import type { ChatMessage, ShareFile } from '../types';
import { avatarFor, iconFor } from '../icons';
import { fmtClock, fmtSize } from '../utils/format';
import { linkify } from '../utils/linkify';
import { copyText } from '../utils/clipboard';
import { downloadUrl, previewUrl } from '../api';

const props = defineProps<{
  message: ChatMessage;
  deviceName: string;
}>();

const emit = defineEmits<{
  (e: 'preview', file: ShareFile): void;
}>();

const isFile = computed(() => props.message.type === 'file' && !!props.message.file);
const mine = computed(() => props.message.from === props.deviceName);
const avatar = computed(() => avatarFor(props.message.from));
const who = computed(() => (mine.value ? '我' : props.message.from || '设备'));

const fileIcon = computed(() => (props.message.file ? iconFor(props.message.file.name) : ''));
const previewHref = computed(() => (props.message.file ? previewUrl(props.message.file.name) : '#'));
const downloadHref = computed(() => (props.message.file ? downloadUrl(props.message.file.name) : '#'));

const parts = computed(() => linkify(props.message.text || ''));

const searchText = computed(() => {
  if (isFile.value && props.message.file) {
    return (props.message.file.name + ' ' + props.message.from).toLowerCase();
  }
  return ((props.message.text || '') + ' ' + props.message.from).toLowerCase();
});

function openPreview() {
  if (!props.message.file) return;
  emit('preview', {
    name: props.message.file.name,
    size: props.message.file.size,
    mtime: props.message.time,
    from: props.message.from
  });
}

async function copy() {
  const text = props.message.type === 'file' && props.message.file ? props.message.file.name : props.message.text;
  if (await copyText(text)) ElMessage.success('已复制');
  else ElMessage.error('复制失败，请手动选择');
}
</script>
