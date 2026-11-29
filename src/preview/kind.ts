export type PreviewKind =
  | 'image'
  | 'video'
  | 'audio'
  | 'pdf'
  | 'docx'
  | 'sheet'
  | 'pptx'
  | 'markdown'
  | 'code'
  | 'text'
  | 'zip'
  | 'unsupported';

const IMAGE = /^(png|jpe?g|gif|webp|svg|bmp|avif|ico)$/;
const VIDEO = /^(mp4|webm|ogv|mov|m4v|mkv)$/;
const AUDIO = /^(mp3|wav|ogg|m4a|aac|flac|opus)$/;
const SHEET = /^(xlsx|xls|csv)$/;
const CODE =
  /^(js|mjs|cjs|ts|tsx|jsx|vue|py|java|kt|c|h|cpp|cc|hpp|cs|go|rs|rb|php|swift|json|xml|html?|css|scss|less|sh|bash|zsh|bat|ps1|sql|yml|yaml|toml|ini|conf|cfg|properties|dockerfile|makefile)$/;
const TEXT = /^(txt|log|env|gitignore|editorconfig|nfo|readme|license|md5|sha1|sha256)$/;

export function extOf(name: string): string {
  const base = name.split('/').pop() || name;
  const dot = base.lastIndexOf('.');
  if (dot < 0) return '';
  return base.slice(dot + 1).toLowerCase();
}

export function detectPreviewKind(name: string): PreviewKind {
  const ext = extOf(name);
  const lower = name.toLowerCase();
  if (IMAGE.test(ext)) return 'image';
  if (VIDEO.test(ext)) return 'video';
  if (AUDIO.test(ext)) return 'audio';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if (SHEET.test(ext)) return 'sheet';
  if (ext === 'pptx') return 'pptx';
  if (ext === 'md' || ext === 'markdown' || ext === 'mdown') return 'markdown';
  if (CODE.test(ext) || lower === 'dockerfile' || lower === 'makefile') return 'code';
  if (TEXT.test(ext) || !ext) return 'text';
  if (ext === 'zip') return 'zip';
  return 'unsupported';
}

export function previewKindLabel(kind: PreviewKind): string {
  const labels: Record<PreviewKind, string> = {
    image: '图片预览',
    video: '视频播放',
    audio: '音频播放',
    pdf: 'PDF 预览',
    docx: 'Word 文档预览',
    sheet: '表格预览',
    pptx: 'PPT 预览',
    markdown: 'Markdown 预览',
    code: '代码预览',
    text: '文本预览',
    zip: '压缩包清单',
    unsupported: '暂不支持在线预览'
  };
  return labels[kind];
}

export function canPreviewOnline(name: string): boolean {
  const kind = detectPreviewKind(name);
  return kind !== 'unsupported';
}

export const LEGACY_OFFICE = /^(doc|xls|ppt)$/;
