import fs from 'node:fs';
import path from 'node:path';
import type { AppConfig } from './config';
import { createClient } from '@supabase/supabase-js';

export type StorageClient = {
  downloadText: (key: string) => Promise<string | null>;
  uploadText: (key: string, content: string, contentType?: string) => Promise<void>;
  appendText: (key: string, content: string, contentType?: string) => Promise<void>;
  exists: (key: string) => Promise<boolean>;
};

function resolveLocalPath(rootDir: string, key: string): string {
  const safeKey = key.replace(/^\/+/, '');
  return path.join(rootDir, safeKey);
}

function localStorageClient(cfg: AppConfig): StorageClient {
  const rootDir = cfg.storageDir || path.join(process.cwd(), 'storage');

  return {
    async downloadText(key: string) {
      const filePath = resolveLocalPath(rootDir, key);
      if (!fs.existsSync(filePath)) return null;
      return fs.readFileSync(filePath, 'utf-8');
    },
    async uploadText(key: string, content: string) {
      const filePath = resolveLocalPath(rootDir, key);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, content, 'utf-8');
    },
    async appendText(key: string, content: string) {
      const filePath = resolveLocalPath(rootDir, key);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.appendFileSync(filePath, content, 'utf-8');
    },
    async exists(key: string) {
      const filePath = resolveLocalPath(rootDir, key);
      return fs.existsSync(filePath);
    }
  };
}

function supabaseStorageClient(cfg: AppConfig): StorageClient {
  const client = createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { persistSession: false }
  });

  return {
    async downloadText(key: string) {
      const { data, error } = await client.storage.from(cfg.supabaseBucket).download(key);
      if (error || !data) return null;
      return await data.text();
    },
    async uploadText(key: string, content: string, contentType = 'application/json') {
      await client.storage.from(cfg.supabaseBucket).upload(key, content, {
        contentType,
        upsert: true
      });
    },
    async appendText(key: string, content: string, contentType = 'text/plain') {
      const existing = await this.downloadText(key);
      const next = existing ? existing + content : content;
      await this.uploadText(key, next, contentType);
    },
    async exists(key: string) {
      const { data, error } = await client.storage.from(cfg.supabaseBucket).list(path.dirname(key), {
        search: path.basename(key)
      });
      if (error || !data) return false;
      return data.length > 0;
    }
  };
}

export function storageClient(cfg: AppConfig): StorageClient {
  if (cfg.storageMode === 'local') return localStorageClient(cfg);
  if (!cfg.supabaseUrl || !cfg.supabaseKey || !cfg.supabaseBucket) {
    throw new Error('Supabase env missing. Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET or STORAGE_MODE=local');
  }
  return supabaseStorageClient(cfg);
}
