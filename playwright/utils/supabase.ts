import { createClient } from '@supabase/supabase-js';
import type { AppConfig } from './config';
import { storageClient } from './storage';

export function supabaseClient(cfg: AppConfig) {
  if (!cfg.supabaseUrl || !cfg.supabaseKey) {
    throw new Error('Supabase env missing');
  }
  return createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { persistSession: false }
  });
}

export async function downloadObject(cfg: AppConfig, key: string): Promise<string | null> {
  const storage = storageClient(cfg);
  return storage.downloadText(key);
}

export async function uploadObject(cfg: AppConfig, key: string, content: string, contentType = 'application/json') {
  const storage = storageClient(cfg);
  await storage.uploadText(key, content, contentType);
}
