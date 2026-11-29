<template>
  <section id="pane-files" class="pane scroll" :class="{ active }">
    <div id="drop" class="drop" :class="{ over: dragging }" @click="pickFiles" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">
      <img class="ico" :src="'/assets/icons/ui-folder.png'" alt="">
      拖拽文件到这里，或点击选择
      <div class="hint">任意类型 · 支持多选 · 上传后其他设备立即可见</div>
    </div>
    <input id="picker" ref="picker" type="file" multiple hidden @change="onPick">

    <div id="queue" class="transfers" style="margin-bottom: 8px">
      <div v-for="item in transfers" :key="item.id" class="tr">
        <div class="tr-top">
          <span class="tr-name">{{ item.name }}</span>
          <span class="tr-pct" :style="item.status === 'error' ? { color: 'var(--danger)' } : undefined">{{ transferLabel(item) }}</span>
        </div>
        <el-progress
          :percentage="item.pct"
          :stroke-width="3"
          :show-text="false"
          :status="item.status === 'error' ? 'exception' : item.status === 'done' ? 'success' : undefined"
        />
      </div>
    </div>

    <div v-if="visibleFiles.length === 0" id="empty" class="empty">
      {{ query.trim() ? '没有匹配的文件' : '还没有文件，传一个试试' }}
    </div>

    <ul v-else id="list" class="filelist">
      <li
        v-for="file in visibleFiles"
        :key="file.name"
        class="file"
        :data-search="(file.name + ' ' + (file.from || '')).toLowerCase()"
      >
        <div class="file-ico">
          <img :src="iconFor(file.name)" alt="">
        </div>
        <div class="fmain">
          <div class="fname" :title="file.name" @click="emit('preview', file)">{{ file.name }}</div>
          <div class="fsub">
            {{ fmtSize(file.size) }}<template v-if="file.from"> · 来自 {{ file.from }}</template>
            · {{ file.mtime ? fmtDay(file.mtime) : '' }}
          </div>
        </div>
        <div class="facts">
          <button v-if="canPreviewOnline(file.name)" class="mini" type="button" @click="emit('preview', file)">预览</button>
          <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载</a>
          <button class="mini danger" type="button" @click="remove(file)">删除</button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { ShareFile, TransferItem } from '../types';
import { deleteFile, downloadUrl, uploadFile } from '../api';
import { fmtDay, fmtSize } from '../utils/format';
import { iconFor } from '../icons';
import { canPreviewOnline } from '../preview/kind';

const props = defineProps<{
  active: boolean;
  files: ShareFile[];
  deviceName: string;
  query: string;
}>();

const emit = defineEmits<{
  (e: 'preview', file: ShareFile): void;
}>();

const picker = ref<HTMLInputElement | null>(null);
const transfers = ref<TransferItem[]>([]);
const dragging = ref(false);
let transferSeq = 0;

const visibleFiles = computed(() => {
  const q = props.query.trim().toLowerCase();
  if (!q) return props.files;
  return props.files.filter(file => (file.name + ' ' + (file.from || '')).toLowerCase().includes(q));
});

function transferLabel(item: TransferItem) {
  if (item.status === 'done') return '✓ 完成';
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

function onDragLeave() {
  dragging.value = false;
}

function onDrop(event: DragEvent) {
  event.preventDefault();
  dragging.value = false;
  if (event.dataTransfer && event.dataTransfer.files.length) uploadFiles(event.dataTransfer.files);
}

async function uploadOne(file: File) {
  const item: TransferItem = { id: ++transferSeq, name: file.name + ' · ' + fmtSize(file.size), pct: 0, status: 'uploading' };
  transfers.value.push(item);
  try {
    await uploadFile(file, props.deviceName, pct => {
      item.pct = pct;
    });
    item.pct = 100;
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

async function remove(file: ShareFile) {
  try {
    await ElMessageBox.confirm('确定删除「' + file.name + '」？', '删除文件', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    });
  } catch (_e) {
    return;
  }
  try {
    await deleteFile(file.name);
    ElMessage.success('已删除');
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '删除失败');
  }
}

defineExpose({ uploadFiles });
</script>
