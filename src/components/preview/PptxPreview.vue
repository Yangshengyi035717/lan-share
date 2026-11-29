<template>
  <div class="pptx-preview">
    <div v-if="loading" class="pv-loading">
      <el-skeleton :rows="10" animated />
      <p class="pv-tip">正在渲染 PPT，页数较多时需要几秒…</p>
    </div>
    <div v-else-if="error" class="pv-error">
      {{ error }}
      <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载文件</a>
    </div>
    <div v-show="!loading && !error && !fallback" class="pptx-scroll">
      <div ref="container" class="pptx-container"></div>
    </div>
    <div v-if="fallback" class="pptx-fallback">
      <div class="fallback-note">
        <img :src="'/assets/icons/file-ppt.png'" alt="">
        <div>
          <strong>兼容模式预览</strong>
          <p>该 PPT 的版式包含当前渲染器不支持的元素，已按页提取文字内容；完整效果请下载后用 PowerPoint / WPS 查看。</p>
        </div>
      </div>
      <div v-for="(slide, index) in outline" :key="index" class="slide-card">
        <div class="slide-num">第 {{ index + 1 }} 页</div>
        <h4 v-if="slide.title">{{ slide.title }}</h4>
        <p v-for="(line, i) in slide.lines" :key="i">{{ line }}</p>
        <p v-if="!slide.title && slide.lines.length === 0" class="slide-empty">（本页没有可提取的文字）</p>
      </div>
    </div>
    <p v-if="!loading && !error && !fallback" class="pv-tip">PPT 为纯前端渲染，复杂动画、特殊字体可能与原文件略有差异。</p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import type { ShareFile } from '../../types';
import { downloadUrl, previewUrl } from '../../api';

interface OutlineSlide {
  title: string;
  lines: string[];
}

const props = defineProps<{ file: ShareFile }>();

const MAX_BYTES = 80 * 1024 * 1024;
const container = ref<HTMLElement | null>(null);
const loading = ref(true);
const error = ref('');
const fallback = ref(false);
const outline = ref<OutlineSlide[]>([]);
let previewer: { destroy: () => void } | null = null;

watch(
  () => props.file.name,
  () => load(),
  { immediate: true }
);

onBeforeUnmount(destroyPreviewer);

function destroyPreviewer() {
  if (previewer) {
    try {
      previewer.destroy();
    } catch (_e) {
      /* 忽略销毁失败 */
    }
    previewer = null;
  }
  if (container.value) container.value.innerHTML = '';
}

async function load() {
  loading.value = true;
  error.value = '';
  fallback.value = false;
  outline.value = [];
  destroyPreviewer();
  if (props.file.size > MAX_BYTES) {
    error.value = 'PPT 较大（' + (props.file.size / 1024 / 1024).toFixed(1) + ' MB），请下载后查看。';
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
    const width = Math.max(320, Math.min(960, container.value.clientWidth || 900));
    const height = Math.round((width * 9) / 16);
    const { init } = await import('pptx-preview');
    previewer = init(container.value, { width, height, mode: 'list' });
    await (previewer as unknown as { preview: (data: ArrayBuffer) => Promise<unknown> }).preview(buffer);

    await new Promise(resolve => setTimeout(resolve, 350));
    const slideCount = container.value.querySelectorAll('.pptx-preview-slide-wrapper').length;
    if (slideCount === 0) {
      await renderOutline(buffer);
    } else {
      const wrapper = container.value.querySelector('.pptx-preview-wrapper') as HTMLElement | null;
      if (wrapper) wrapper.style.height = slideCount * (height + 10) + 'px';
    }
  } catch (e) {
    try {
      const response = await fetch(previewUrl(props.file.name));
      const buffer = await response.arrayBuffer();
      await renderOutline(buffer);
    } catch (_fallbackError) {
      error.value = e instanceof Error ? e.message : 'PPT 解析失败';
      loading.value = false;
    }
  }
}

async function renderOutline(buffer: ArrayBuffer) {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter(path => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => Number(a.match(/(\d+)/)?.[1] || 0) - Number(b.match(/(\d+)/)?.[1] || 0));

  const slides: OutlineSlide[] = [];
  const parser = new DOMParser();
  const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';

  for (const path of slideFiles) {
    const xml = await zip.file(path)?.async('string');
    if (!xml) continue;
    const doc = parser.parseFromString(xml, 'application/xml');
    const paragraphs = Array.from(doc.getElementsByTagNameNS(A_NS, 'p'))
      .map(paragraph =>
        Array.from(paragraph.getElementsByTagNameNS(A_NS, 't'))
          .map(node => node.textContent || '')
          .join('')
          .trim()
      )
      .filter(Boolean);
    const [first, ...rest] = paragraphs;
    slides.push({ title: first || '', lines: rest });
  }

  if (!slides.length) throw new Error('没有解析到 PPT 页面');
  destroyPreviewer();
  outline.value = slides;
  fallback.value = true;
}
</script>

<style scoped>
.pptx-scroll {
  overflow: auto;
  background: #eef1f5;
  padding: 12px;
}
.pptx-container { margin: 0 auto; }
:deep(.pptx-preview-wrapper) {
  margin: 0 auto 18px;
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.12);
  background: #eef1f5 !important;
}

.pptx-fallback { padding: 14px; background: var(--bg); }
.fallback-note {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 14px;
}
.fallback-note img { width: 36px; height: 36px; object-fit: contain; flex: none; }
.fallback-note strong { font-size: 13px; }
.fallback-note p { margin: 4px 0 0; color: var(--sub); font-size: 12px; line-height: 1.7; }

.slide-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 16px 18px;
  margin: 0 auto 14px;
  max-width: 820px;
  box-shadow: var(--shadow);
}
.slide-num { font-size: 11px; color: var(--green-ink); font-weight: 600; margin-bottom: 8px; }
.slide-card h4 { margin: 0 0 10px; font-size: 17px; line-height: 1.4; }
.slide-card p { margin: 0 0 8px; font-size: 13.5px; line-height: 1.8; color: var(--text); }
.slide-empty { color: var(--sub); font-size: 12px; }
</style>
