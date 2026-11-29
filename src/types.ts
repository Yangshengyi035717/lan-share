export interface ShareFile {
  name: string;
  size: number;
  mtime?: number;
  from?: string;
}

export interface ChatMessage {
  id: number;
  type: 'text' | 'file';
  text: string;
  from: string;
  time: number;
  file?: { name: string; size: number };
}

export interface ServerInfo {
  port: number;
  ips: string[];
  urls: string[];
  uploadDir: string;
}

export type TransferStatus = 'uploading' | 'done' | 'error';

export interface TransferItem {
  id: number;
  name: string;
  pct: number;
  status: TransferStatus;
  error?: string;
}
