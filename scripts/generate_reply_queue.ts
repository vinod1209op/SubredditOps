import { loadEnv, readJson, loadEngagementPolicy } from '../playwright/utils/config';
import { uploadObject } from '../playwright/utils/supabase';
import { ReplyQueueItem } from '../playwright/utils/queue';
import { getArg } from '../playwright/utils/cli';
import { randomUUID } from 'node:crypto';

const cfg = loadEnv();
const engagement = loadEngagementPolicy();
const templates = readJson<Record<string, string[]>>(engagement.templates_file, {});
const queue = { items: [] as ReplyQueueItem[] };

const postUrl = getArg('--post-url');
const subreddit = getArg('--subreddit');
const reply = getArg('--reply');

queue.items.push({
  id: randomUUID(),
  post_url: postUrl || 'https://example.com/post',
  reply: reply || (templates.default || [])[0] || 'Thanks for sharing — what helped you most?',
  subreddit,
  status: 'pending',
  attempts: 0,
  created_at: new Date().toISOString()
});

const key = `${cfg.supabasePrefix}/queues/reply_queue.json`;
await uploadObject(cfg, key, JSON.stringify(queue, null, 2));
console.log('reply_queue generated');
