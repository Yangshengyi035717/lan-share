<template>
  <div class="pv-content">
    <div v-if="kind === 'image'" class="pv-image-wrap">
      <el-image
        class="pv-image"
        :src="fileUrl"
        :preview-src-list="[fileUrl]"
        fit="contain"
        hide-on-click-modal
        :initial-index="0"
      />
      <p class="pv-tip">点击图片可放大查看</p>
    </div>

    <div v-else-if="kind === 'video'" class="pv-media">
      <video :src="fileUrl" controls playsinline preload="metadata"></video>
      <p class="pv-tip">若视频无法播放（如 mov / mkv 编码），请下载后用本地播放器打开。</p>
    </div>

    <div v-else-if="kind === 'audio'" class="pv-audio">
      <img :src="iconFor(file.name)" alt="">
      <div class="pv-audio-name">{{ file.name }}</div>
      <audio :src="fileUrl" controls preload="metadata"></audio>
    </div>

    <iframe v-else-if="kind === 'pdf'" class="pv-pdf" :src="fileUrl" :title="file.name"></iframe>

    <TextPreview v-else-if="kind === 'markdown'" :file="file" mode="markdown" />
    <TextPreview v-else-if="kind === 'code'" :file="file" mode="code" />
    <TextPreview v-else-if="kind === 'text'" :file="file" mode="text" />

    <DocxPreview v-else-if="kind === 'docx'" :file="file" />
    <SheetPreview v-else-if="kind === 'sheet'" :file="file" />
    <PptxPreview v-else-if="kind === 'pptx'" :file="file" />
    <ZipPreview v-else-if="kind === 'zip'" :file="file" />

    <div v-else class="pv-unsupported">
      <img :src="iconFor(file.name)" alt="">
      <h3>{{ unsupportedTitle }}</h3>
      <p>{{ unsupportedText }}</p>
      <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载文件</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ShareFile } from '../../types';
import { detectPreviewKind, extOf, LEGACY_OFFICE } from '../../preview/kind';
import { downloadUrl, previewUrl } from '../../api';
import { iconFor } from '../../icons';
import TextPreview from './TextPreview.vue';
import DocxPreview from './DocxPreview.vue';
import SheetPreview from './SheetPreview.vue';
import PptxPreview from './PptxPreview.vue';
import ZipPreview from './ZipPreview.vue';

const props = defineProps<{ file: ShareFile }>();

const kind = computed(() => detectPreviewKind(props.file.name));
const fileUrl = computed(() => previewUrl(props.file.name));
const ext = computed(() => extOf(props.file.name));

const unsupportedTitle = computed(() => (LEGACY_OFFICE.test(ext.value) ? '旧版 Office 格式' : '该格式暂不支持在线预览'));

const unsupportedText = computed(() => {
  if (LEGACY_OFFICE.test(ext.value)) {
    return '旧版 .doc / .xls / .ppt 为二进制格式，请下载后用 Office 或 WPS 打开；另存为 .docx / .xlsx / .pptx 后即可在线预览。';
  }
  if (/^(rar|7z|tar|gz|xz|bz2)$/.test(ext.value)) {
    return '该压缩格式暂不支持在线查看，请下载后解压。zip 压缩包可以在线查看目录。';
  }
  return '此文件类型暂时没有内置预览器，下载后使用对应软件打开即可。';
});
</script>

<style scoped>
.pv-content { min-height: 200px; }
.pv-image-wrap { text-align: center; }
.pv-image { max-width: 100%; max-height: 70vh; }
.pv-media video { width: 100%; max-height: 70vh; background: #000; border-radius: 8px; }
.pv-audio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 36px 20px;
  background: var(--card);
  border-radius: 12px;
}
.pv-audio img { width: 96px; height: 96px; object-fit: contain; }
.pv-audio-name { font-size: 15px; font-weight: 600; word-break: break-all; text-align: center; }
.pv-audio audio { width: min(460px, 100%); }
.pv-pdf { width: 100%; height: 72vh; border: none; border-radius: 8px; background: #fff; }
.pv-unsupported { text-align: center; padding: 48px 20px; }
.pv-unsupported img { width: 96px; height: 96px; object-fit: contain; }
.pv-unsupported h3 { margin: 14px 0 8px; font-size: 16px; }
.pv-unsupported p { margin: 0 auto 18px; max-width: 560px; color: var(--sub); font-size: 13px; line-height: 1.8; }
</style>
