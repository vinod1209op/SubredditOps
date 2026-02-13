import type { AppConfig } from './config';
import { storageClient } from './storage';

export type RepliedEntry = { post_url: string; replied_at: string };
export type RepliedGuard = { items: RepliedEntry[] };

export async function loadRepliedGuard(cfg: AppConfig): Promise<RepliedGuard> {
  const key = `${cfg.supabasePrefix}/guards/replied_posts.json`;
  const storage = storageClient(cfg);
  const raw = await storage.downloadText(key);
  if (!raw) return { items: [] };
  try {
    const parsed = JSON.parse(raw) as RepliedGuard;
    if (!parsed.items || !Array.isArray(parsed.items)) return { items: [] };
    return parsed;
  } catch {
    return { items: [] };
  }
}

export async function saveRepliedGuard(cfg: AppConfig, guard: RepliedGuard): Promise<void> {
  const key = `${cfg.supabasePrefix}/guards/replied_posts.json`;
  const storage = storageClient(cfg);
  await storage.uploadText(key, JSON.stringify(guard, null, 2));
}

export function hasRecentReply(guard: RepliedGuard, postUrl: string, windowDays: number): boolean {
  const now = Date.now();
  const windowMs = windowDays * 24 * 60 * 60 * 1000;
  return guard.items.some((entry) => {
    if (entry.post_url !== postUrl) return false;
    const ts = Date.parse(entry.replied_at);
    if (!Number.isFinite(ts)) return false;
    return now - ts < windowMs;
  });
}

export function addReply(guard: RepliedGuard, postUrl: string): RepliedGuard {
  guard.items.push({ post_url: postUrl, replied_at: new Date().toISOString() });
  return guard;
}
