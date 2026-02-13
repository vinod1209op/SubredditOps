import { readJson, loadEnv, loadPostingPolicy, loadSubredditConfig } from '../playwright/utils/config';
import { uploadObject } from '../playwright/utils/supabase';
import { PostQueueItem } from '../playwright/utils/queue';
import { renderBracketTemplate } from '../playwright/utils/templates';
import { randomUUID } from 'node:crypto';

const cfg = loadEnv();
const templates = readJson<Record<string, string[]>>('config/content_templates.json', {});
const policy = loadPostingPolicy();
const subs = loadSubredditConfig();
const topics = readJson<{ topics?: string[]; headlines?: string[]; resources?: string[] }>('config/topics.json', {});

const target = policy.queue_target || 6;
const allowed = Array.from(new Set([...(subs.allowed || []), ...(policy.allowed_subreddits || [])]));

function pick<T>(items: T[] | undefined, fallback: T): T {
  if (!items || items.length === 0) return fallback;
  return items[Math.floor(Math.random() * items.length)];
}

function pickWeighted(weights: Record<string, number>): string {
  const entries = Object.entries(weights);
  if (!entries.length) return 'discussion';
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  const roll = Math.random() * total;
  let acc = 0;
  for (const [key, weight] of entries) {
    acc += weight;
    if (roll <= acc) return key;
  }
  return entries[0][0];
}

const queue = { items: [] as PostQueueItem[] };

for (let i = 0; i < target; i++) {
  const type = pickWeighted(policy.content_mix || {});
  const templateList = templates[type] || [];
  const raw = pick(templateList, 'Discussion prompt: [topic]');
  const title = renderBracketTemplate(raw, {
    topic: pick(topics.topics, 'a topic you care about'),
    headline: pick(topics.headlines, 'a recent headline'),
    resource: pick(topics.resources, 'a useful resource')
  });
  queue.items.push({
    id: randomUUID(),
    type,
    subreddit: allowed[Math.floor(Math.random() * allowed.length)] || 'ExampleSub1',
    title,
    body: '',
    status: 'pending',
    attempts: 0,
    created_at: new Date().toISOString()
  });
}

const key = `${cfg.supabasePrefix}/queues/post_queue.json`;
await uploadObject(cfg, key, JSON.stringify(queue, null, 2));
console.log('post_queue generated');
