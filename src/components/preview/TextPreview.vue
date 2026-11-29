<template>
  <div class="text-preview">
    <div v-if="loading" class="pv-loading">
      <el-skeleton :rows="8" animated />
    </div>
    <div v-else-if="error" class="pv-error">{{ error }}</div>
    <div v-else-if="blocked" class="pv-note">
      <img class="note-ico" :src="'/assets/icons/file-generic.png'" alt="">
      <p>文件较大（{{ fmtSize(file.size) }}），为避免卡顿，请在下载后查看。</p>
      <a class="mini" :href="downloadUrl(file.name)" :download="file.name">下载文件</a>
    </div>
    <template v-else>
      <div v-if="mode === 'markdown'" class="markdown-body" v-html="html"></div>
      <pre v-else-if="mode === 'code'" class="code-block"><code v-html="html"></code></pre>
      <pre v-else class="plain-text">{{ text }}</pre>
      <div v-if="truncated" class="pv-tip">内容较长，已截断展示前 {{ fmtSize(MAX_BYTES) }}，完整内容请下载查看。</div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { ShareFile } from '../../types';
import { downloadUrl, previewUrl } from '../../api';
import { fmtSize } from '../../utils/format';
import { extOf } from '../../preview/kind';
import hljs, { EXT_LANGUAGE } from '../../preview/highlight';

const props = defineProps<{
  file: ShareFile;
  mode: 'markdown' | 'code' | 'text';
}>();

const MAX_BYTES = 1.5 * 1024 * 1024;
const loading = ref(true);
const error = ref('');
const html = ref('');
const text = ref('');
const blocked = ref(false);
const truncated = ref(false);

watch(
  () => props.file.name,
  () => load(),
  { immediate: true }
);

async function load() {
  loading.value = true;
  error.value = '';
  html.value = '';
  text.value = '';
  blocked.value = false;
  truncated.value = false;

  if (props.file.size > MAX_BYTES) {
    blocked.value = true;
    loading.value = false;
    return;
  }

  try {
    const response = await fetch(previewUrl(props.file.name));
    if (!response.ok) throw new Error('读取文件失败（' + response.status + '）');
    let content = await response.text();
    if (content.length > MAX_BYTES) {
      content = content.slice(0, MAX_BYTES);
      truncated.value = true;
    }

    if (props.mode === 'markdown') {
      const rendered = await marked.parse(content, { gfm: true, breaks: true });
      html.value = DOMPurify.sanitize(rendered);
    } else if (props.mode === 'code') {
      const language = EXT_LANGUAGE[extOf(props.file.name)];
      const result = language
        ? hljs.highlight(content, { language, ignoreIllegals: true })
        : hljs.highlightAuto(content);
      html.value = DOMPurify.sanitize(result.value);
    } else {
      text.value = content;
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : '预览失败';
  } finally {
    loading.value = false;
  }
}
</script>


