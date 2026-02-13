import { downloadObject, uploadObject } from './supabase';
import type { AppConfig } from './config';

export type CookieState = {
  cookies?: Array<Record<string, unknown>>;
  origins?: Array<Record<string, unknown>>;
};

export async function loadStorageState(cfg: AppConfig, account: string): Promise<CookieState | null> {
  const key = `${cfg.supabasePrefix}/cookies/${account}.json`;
  const raw = await downloadObject(cfg, key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveStorageState(cfg: AppConfig, account: string, state: CookieState): Promise<void> {
  const key = `${cfg.supabasePrefix}/cookies/${account}.json`;
  await uploadObject(cfg, key, JSON.stringify(state, null, 2));
}
