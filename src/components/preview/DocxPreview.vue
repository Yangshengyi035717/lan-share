<template>
  <div class="docx-preview">
    <div v-if="loading" class="pv-loading">
      <el-skeleton :rows="10" animated />
      <p class="pv-tip">正在排版 Word 文档…</p>
    </div>
    <div v-else-if="error" class="pv-error">
      {{ error }}
      <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载文件</a>
    </div>
    <div v-else ref="container" class="docx-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { ShareFile } from '../../types';
import { downloadUrl, previewUrl } from '../../api';

const props = defineProps<{ file: ShareFile }>();

const MAX_BYTES = 60 * 1024 * 1024;
const container = ref<HTMLElement | null>(null);
const loading = ref(true);
const error = ref('');

watch(
  () => props.file.name,
  () => load(),
  { immediate: true }
);

async function load() {
  loading.value = true;
  error.value = '';
  if (props.file.size > MAX_BYTES) {
    error.value = '文档较大（' + (props.file.size / 1024 / 1024).toFixed(1) + ' MB），请下载后查看。';
    loading.value = false;
    return;
  }
  try {
    const response = await fetch(previewUrl(props.file.name));
    if (!response.ok) throw new Error('读取文件失败（' + response.status + '）');
    const buffer = await response.arrayBuffer();
    loading.value = false;
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (!container.value) throw new Error('预览容器未就绪');
    const { renderAsync } = await import('docx-preview');
    await renderAsync(buffer, container.value, undefined, {
      inWrapper: true,
      breakPages: true,
      ignoreWidth: false,
      ignoreHeight: true,
      renderHeaders: true,
      renderFooters: true,
      useBase64URL: true
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Word 文档解析失败';
    loading.value = false;
  }
}
</script>

<style scoped>
.docx-container {
  background: #f0f2f5;
  min-height: 300px;
  padding: 12px 0;
}
:deep(.docx-wrapper) {
  background: transparent;
  padding: 0 12px;
}
:deep(.docx-wrapper > section.docx) {
  margin: 0 auto 16px;
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.12);
  border-radius: 4px;
}
</style>

