import type { AppConfig } from './config';
import { storageClient } from './storage';
import { todayKey } from './time';

export type DailyCounts = {
  date: string;
  posts: number;
  replies: number;
};

export async function getDailyCounts(cfg: AppConfig, account: string, timezone: string): Promise<DailyCounts> {
  const date = todayKey(timezone);
  const key = `${cfg.supabasePrefix}/counters/${account}_${date}.json`;
  const storage = storageClient(cfg);
  const raw = await storage.downloadText(key);
  if (!raw) return { date, posts: 0, replies: 0 };
  try {
    const parsed = JSON.parse(raw) as DailyCounts;
    if (parsed.date !== date) return { date, posts: 0, replies: 0 };
    return {
      date,
      posts: Number(parsed.posts) || 0,
      replies: Number(parsed.replies) || 0
    };
  } catch {
    return { date, posts: 0, replies: 0 };
  }
}

export async function incrementDailyCount(
  cfg: AppConfig,
  account: string,
  timezone: string,
  field: 'posts' | 'replies'
): Promise<DailyCounts> {
  const date = todayKey(timezone);
  const key = `${cfg.supabasePrefix}/counters/${account}_${date}.json`;
  const storage = storageClient(cfg);
  const current = await getDailyCounts(cfg, account, timezone);
  const next = {
    ...current,
    date,
    posts: field === 'posts' ? current.posts + 1 : current.posts,
    replies: field === 'replies' ? current.replies + 1 : current.replies
  };
  await storage.uploadText(key, JSON.stringify(next, null, 2));
  return next;
}
