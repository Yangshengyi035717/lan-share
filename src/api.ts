import type { ChatMessage, ServerInfo, ShareFile } from './types';

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    let message = '请求失败（' + res.status + '）';
    try {
      const body = (await res.json()) as { error?: string };
      if (body && body.error) message = body.error;
    } catch (_e) {
      /* 非 JSON 响应，保留默认错误 */
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export function previewUrl(name: string): string {
  return '/api/preview?name=' + encodeURIComponent(name);
}

export function downloadUrl(name: string): string {
  return '/api/download?name=' + encodeURIComponent(name);
}

export async function fetchInfo(): Promise<ServerInfo> {
  return jsonFetch<ServerInfo>('/api/info');
}

export async function fetchMessages(): Promise<ChatMessage[]> {
  const data = await jsonFetch<{ messages: ChatMessage[] }>('/api/messages');
  return Array.isArray(data.messages) ? data.messages : [];
}

export async function fetchFiles(): Promise<ShareFile[]> {
  return jsonFetch<ShareFile[]>('/api/files');
}

export async function sendText(text: string, from: string): Promise<ChatMessage> {
  const data = await jsonFetch<{ ok: boolean; message: ChatMessage }>('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, from })
  });
  return data.message;
}

export async function sendFileMessage(name: string, from: string): Promise<ChatMessage> {
  const data = await jsonFetch<{ ok: boolean; message: ChatMessage }>('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'file', name, from })
  });
  return data.message;
}

export async function deleteFile(name: string): Promise<void> {
  await jsonFetch<{ ok: boolean }>('/api/file?name=' + encodeURIComponent(name), { method: 'DELETE' });
}

export function uploadFile(file: File, from: string, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      '/api/upload?name=' + encodeURIComponent(file.name) + '&from=' + encodeURIComponent(from)
    );
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status === 200) resolve();
      else {
        let message = '上传失败（' + xhr.status + '）';
        try {
          const body = JSON.parse(xhr.responseText) as { error?: string };
          if (body.error) message = body.error;
        } catch (_e) {
          /* 保留默认错误 */
        }
        reject(new Error(message));
      }
    };
    xhr.onerror = () => reject(new Error('网络错误'));
    xhr.onabort = () => reject(new Error('上传已取消'));
    xhr.send(file);
  });
}
