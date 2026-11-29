<template>
  <div class="sheet-preview">
    <div v-if="loading" class="pv-loading">
      <el-skeleton :rows="10" animated />
      <p class="pv-tip">正在解析表格…</p>
    </div>
    <div v-else-if="error" class="pv-error">
      {{ error }}
      <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载文件</a>
    </div>
    <template v-else>
      <div class="sheet-bar">
        <el-select v-if="sheetNames.length > 1" v-model="activeSheet" size="small" style="width: 220px" @change="renderSheet">
          <el-option v-for="name in sheetNames" :key="name" :label="name" :value="name" />
        </el-select>
        <span v-else class="sheet-name">{{ activeSheet }}</span>
        <span class="sheet-meta">{{ rows.length }} 行 × {{ cols }} 列<template v-if="truncated">（已截断）</template></span>
      </div>
      <div class="sheet-scroll">
        <table class="sheet-table">
          <tbody>
            <tr v-for="(row, r) in rows" :key="r">
              <td v-for="(cell, c) in row" :key="c" :class="{ 'sheet-head': r === 0 }">{{ cell }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { ShareFile } from '../../types';
import { downloadUrl, previewUrl } from '../../api';

const props = defineProps<{ file: ShareFile }>();

const MAX_BYTES = 60 * 1024 * 1024;
const MAX_ROWS = 300;
const MAX_COLS = 40;

const loading = ref(true);
const error = ref('');
const sheetNames = ref<string[]>([]);
const activeSheet = ref('');
const rows = ref<string[][]>([]);
const cols = ref(0);
const truncated = ref(false);
let workbook: import('xlsx').WorkBook | null = null;
let xlsxLib: typeof import('xlsx') | null = null;

watch(
  () => props.file.name,
  () => load(),
  { immediate: true }
);

async function load() {
  loading.value = true;
  error.value = '';
  rows.value = [];
  sheetNames.value = [];
  if (props.file.size > MAX_BYTES) {
    error.value = '表格较大（' + (props.file.size / 1024 / 1024).toFixed(1) + ' MB），请下载后查看。';
    loading.value = false;
    return;
  }
  try {
    const response = await fetch(previewUrl(props.file.name));
    if (!response.ok) throw new Error('读取文件失败（' + response.status + '）');
    const buffer = await response.arrayBuffer();
    xlsxLib = await import('xlsx');
    workbook = xlsxLib.read(new Uint8Array(buffer), { type: 'array' });
    sheetNames.value = workbook.SheetNames.slice();
    activeSheet.value = sheetNames.value[0] || '';
    loading.value = false;
    renderSheet();
  } catch (e) {
    error.value = e instanceof Error ? e.message : '表格解析失败';
    loading.value = false;
  }
}

function renderSheet() {
  rows.value = [];
  cols.value = 0;
  truncated.value = false;
  if (!workbook || !xlsxLib || !activeSheet.value) return;
  const sheet = workbook.Sheets[activeSheet.value];
  if (!sheet) return;
  const data = xlsxLib.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    defval: '',
    blankrows: false
  }) as unknown as unknown[][];

  const limitedRows = data.slice(0, MAX_ROWS);
  let maxCols = 0;
  const normalized = limitedRows.map(row => {
    const line = row.slice(0, MAX_COLS).map(cell => String(cell ?? ''));
    maxCols = Math.max(maxCols, line.length);
    return line;
  });
  cols.value = maxCols;
  rows.value = normalized.map(line => {
    const padded = line.slice();
    while (padded.length < maxCols) padded.push('');
    return padded;
  });
  truncated.value = data.length > MAX_ROWS || data.some(row => row.length > MAX_COLS);
}
</script>

<style scoped>
.sheet-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--card);
  position: sticky;
  top: 0;
  z-index: 2;
}
.sheet-name { font-weight: 600; font-size: 13px; }
.sheet-meta { margin-left: auto; color: var(--sub); font-size: 12px; }
.sheet-scroll { overflow: auto; background: var(--card); }
.sheet-table { border-collapse: collapse; font-size: 12.5px; min-width: 100%; }
.sheet-table td {
  border: 1px solid var(--line);
  padding: 5px 9px;
  white-space: pre-wrap;
  max-width: 320px;
  vertical-align: top;
}
.sheet-table td.sheet-head { background: rgba(43, 212, 127, 0.1); font-weight: 600; }
</style>

