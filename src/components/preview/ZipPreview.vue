<template>
  <div class="zip-preview">
    <div v-if="loading" class="pv-loading">
      <el-skeleton :rows="8" animated />
      <p class="pv-tip">正在读取压缩包目录…</p>
    </div>
    <div v-else-if="error" class="pv-error">
      {{ error }}
      <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载文件</a>
    </div>
    <template v-else>
      <div class="zip-bar">
        <span>{{ entries.length }} 个文件</span>
        <span class="pv-tip">仅展示目录，解压后查看内容</span>
      </div>
      <ul class="zip-list">
        <li v-for="entry in entries" :key="entry.name">
          <img :src="iconFor(entry.name)" alt="">
          <span class="zip-name" :title="entry.name">{{ entry.name }}</span>
          <span v-if="entry.size" class="zip-size">{{ fmtSize(entry.size) }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { ShareFile } from '../../types';
import { downloadUrl, previewUrl } from '../../api';
import { fmtSize } from '../../utils/format';
import { iconFor } from '../../icons';

interface ZipEntry {
  name: string;
  size: number;
}

const props = defineProps<{ file: ShareFile }>();

const MAX_BYTES = 150 * 1024 * 1024;
const loading = ref(true);
const error = ref('');
const entries = ref<ZipEntry[]>([]);

watch(
  () => props.file.name,
  () => load(),
  { immediate: true }
);

async function load() {
  loading.value = true;
  error.value = '';
  entries.value = [];
  if (props.file.size > MAX_BYTES) {
    error.value = '压缩包较大（' + (props.file.size / 1024 / 1024).toFixed(1) + ' MB），请下载后查看。';
    loading.value = false;
    return;
  }
  try {
    const response = await fetch(previewUrl(props.file.name));
    if (!response.ok) throw new Error('读取文件失败（' + response.status + '）');
    const buffer = await response.arrayBuffer();
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(buffer);
    entries.value = Object.values(zip.files)
      .filter(entry => !entry.dir && !entry.name.startsWith('__MACOSX/'))
      .map(entry => ({
        name: entry.name,
        size: Number((entry as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize || 0)
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (e) {
    error.value = e instanceof Error ? e.message : '压缩包解析失败';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.zip-bar {
  display: flex;
  gap: 10px;
  align-items: baseline;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--card);
  font-size: 13px;
  font-weight: 600;
}
.zip-bar .pv-tip { margin: 0; font-weight: 400; }
.zip-list { list-style: none; margin: 0; padding: 0; background: var(--card); }
.zip-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
}
.zip-list img { width: 26px; height: 26px; object-fit: contain; flex: none; }
.zip-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zip-size { color: var(--sub); font-size: 11.5px; flex: none; }
</style>

