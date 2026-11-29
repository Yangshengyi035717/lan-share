export interface AvatarSpec {
  bg: string;
  icon: string;
}

const PALETTE = ['#ffdcae', '#c8f2d6', '#d3e2ff', '#ffd6e0', '#e4daff', '#d0efec', '#fde4c6', '#dfe9f7'];

export function avatarFor(name?: string): AvatarSpec {
  if (!name) return { bg: '#e3ebf7', icon: '/assets/icons/device-user.png' };
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;

  let icon = '/assets/icons/device-user.png';
  if (/本机/.test(name)) icon = '/assets/icons/device-laptop.png';
  else if (/iPhone|iPad/i.test(name)) icon = '/assets/icons/device-phone.png';
  else if (/安卓|Android/i.test(name)) icon = '/assets/icons/device-android.png';
  else if (/Mac|Linux/i.test(name)) icon = '/assets/icons/device-monitor.png';
  else if (/Windows/i.test(name)) icon = '/assets/icons/device-laptop.png';

  return { bg: PALETTE[hash % PALETTE.length], icon };
}

const IMAGE_RE = /\.(png|jpe?g|gif|webp|svg|bmp|avif|ico)$/i;

export function iconFor(name: string): string {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (IMAGE_RE.test(name)) return '/assets/icons/file-image.png';
  if (/^(mp4|webm|mov|avi|mkv|m4v)$/.test(ext)) return '/assets/icons/file-video.png';
  if (/^(mp3|wav|flac|m4a|ogg|aac|opus)$/.test(ext)) return '/assets/icons/file-audio.png';
  if (/^(zip|rar|7z|tar|gz|xz|bz2)$/.test(ext)) return '/assets/icons/file-zip.png';
  if (ext === 'pdf') return '/assets/icons/file-pdf.png';
  if (/^(doc|docx)$/.test(ext)) return '/assets/icons/file-doc.png';
  if (/^(xls|xlsx|csv)$/.test(ext)) return '/assets/icons/file-sheet.png';
  if (/^(ppt|pptx)$/.test(ext)) return '/assets/icons/file-ppt.png';
  if (/^(apk|exe|dmg|msi)$/.test(ext)) return '/assets/icons/file-package.png';
  if (/^(js|ts|jsx|tsx|py|java|c|cpp|h|go|rs|json|xml|html|css|sh|bat|ps1|sql|yml|yaml|toml)$/.test(ext)) {
    return '/assets/icons/file-code.png';
  }
  return '/assets/icons/file-generic.png';
}
