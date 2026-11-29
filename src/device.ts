export function resolveDeviceName(): string {
  let id = localStorage.getItem('ls-device');
  if (!id) {
    id = Math.random().toString(36).slice(2, 5).toUpperCase();
    localStorage.setItem('ls-device', id);
  }
  const ua = navigator.userAgent;
  let base = '设备';
  if (/Electron/i.test(ua)) base = '本机';
  else if (/iPhone|iPad|iPod/i.test(ua)) base = 'iPhone';
  else if (/Android/i.test(ua)) base = '安卓';
  else if (/Macintosh|Mac OS X/i.test(ua)) base = 'Mac';
  else if (/Windows/i.test(ua)) base = 'Windows';
  else if (/Linux/i.test(ua)) base = 'Linux';
  return base + ' ' + id;
}
