<template>
  <el-dialog
    v-model="visible"
    class="preview-dialog"
    modal-class="preview-modal"
    width="min(1080px, 94vw)"
    top="3vh"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
    :show-close="true"
  >
    <template #header>
      <div v-if="file" class="pv-head">
        <img class="pv-head-ico" :src="iconFor(file.name)" alt="">
        <div class="pv-head-text">
          <div class="pv-head-name" :title="file.name">{{ file.name }}</div>
          <div class="pv-head-sub">
            {{ kindLabel }} · {{ fmtSize(file.size) }}
            <template v-if="file.from"> · 来自 {{ file.from }}</template>
          </div>
        </div>
        <div class="pv-head-actions">
          <el-button size="small" type="primary" plain @click="download">下载原文件</el-button>
        </div>
      </div>
    </template>

    <div class="pv-body">
      <PreviewBody v-if="file" :key="file.name" :file="file" />
    </div>

    <template #footer>
      <div class="pv-foot">
        <span class="pv-foot-tip">局域网内直接预览，文件仍保存在发送方电脑</span>
        <el-button @click="visible = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ShareFile } from '../../types';
import { downloadUrl } from '../../api';
import { fmtSize } from '../../utils/format';
import { iconFor } from '../../icons';
import { detectPreviewKind, previewKindLabel } from '../../preview/kind';
import PreviewBody from './PreviewBody.vue';

const props = defineProps<{
  modelValue: boolean;
  file: ShareFile | null;
  deviceName: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
});

const kindLabel = computed(() => (props.file ? previewKindLabel(detectPreviewKind(props.file.name)) : ''));

function download() {
  if (!props.file) return;
  const a = document.createElement('a');
  a.href = downloadUrl(props.file.name);
  a.download = props.file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
</script>
