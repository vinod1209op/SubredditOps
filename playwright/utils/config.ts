import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

export type AppConfig = {
  supabaseUrl: string;
  supabaseKey: string;
  supabaseBucket: string;
  supabasePrefix: string;
  defaultTimezone: string;
  storageMode: 'supabase' | 'local';
  storageDir: string;
  headless: boolean;
  slowMoMs: number;
  dryRun: boolean;
  actionTimeoutMs: number;
  navigationTimeoutMs: number;
  runLogKey: string;
  maxAttempts: number;
};

export type AccountConfig = {
  name: string;
  timezone: string;
  post_window_local: { start: string; end: string };
  proxy?: string | null;
};

export type PostingPolicy = {
  queue_target: number;
  max_posts_per_day: number;
  allowed_subreddits: string[];
  content_mix: Record<string, number>;
};

export type EngagementPolicy = {
  reply_queue_target: number;
  no_repeat_days: number;
  templates_file: string;
};

export type RateLimits = {
  post_per_run: number;
  reply_per_run: number;
  max_per_day: number;
  max_attempts?: number;
};

export type SubredditConfig = {
  allowed: string[];
  blocked: string[];
};

export type ModerationPolicy = {
  apply_automod: boolean;
  apply_rules: boolean;
  apply_flairs: boolean;
  rules: Array<{ title: string; description: string }>;
  automod_config?: string;
};

export type SiteConfig = {
  base_url: string;
  login_url: string;
  subreddit_url: string;
  submit_url: string;
  create_subreddit_url: string;
  moderation_rules_url: string;
  automod_url: string;
};

const AccountSchema = z
  .object({
    name: z.string(),
    timezone: z.string().default('UTC'),
    post_window_local: z
      .object({ start: z.string(), end: z.string() })
      .default({ start: '09:00', end: '21:00' }),
    proxy: z.string().nullable().optional()
  })
  .passthrough();

const PostingPolicySchema = z
  .object({
    queue_target: z.number().int().positive().default(6),
    max_posts_per_day: z.number().int().positive().default(3),
    allowed_subreddits: z.array(z.string()).default([]),
    content_mix: z.record(z.number()).default({})
  })
  .passthrough();

const EngagementPolicySchema = z
  .object({
    reply_queue_target: z.number().int().positive().default(3),
    no_repeat_days: z.number().int().positive().default(30),
    templates_file: z.string().default('config/reply_templates.json')
  })
  .passthrough();

const RateLimitsSchema = z
  .object({
    post_per_run: z.number().int().positive().default(1),
    reply_per_run: z.number().int().positive().default(1),
    max_per_day: z.number().int().positive().default(3),
    max_attempts: z.number().int().positive().optional()
  })
  .passthrough();

const SubredditSchema = z
  .object({
    allowed: z.array(z.string()).default([]),
    blocked: z.array(z.string()).default([])
  })
  .passthrough();

const ModerationPolicySchema = z
  .object({
    apply_automod: z.boolean().default(false),
    apply_rules: z.boolean().default(false),
    apply_flairs: z.boolean().default(false),
    rules: z.array(z.object({ title: z.string(), description: z.string() })).default([]),
    automod_config: z.string().optional()
  })
  .passthrough();

const SiteConfigSchema = z
  .object({
    base_url: z.string().default('https://www.reddit.com'),
    login_url: z.string().default('https://www.reddit.com/login'),
    subreddit_url: z.string().default('https://www.reddit.com/r/{subreddit}'),
    submit_url: z.string().default('https://www.reddit.com/r/{subreddit}/submit'),
    create_subreddit_url: z.string().default('https://www.reddit.com/subreddits/create'),
    moderation_rules_url: z.string().default('https://www.reddit.com/r/{subreddit}/about/rules'),
    automod_url: z.string().default('https://www.reddit.com/r/{subreddit}/about/automoderator')
  })
  .passthrough();

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.toLowerCase() === 'true';
}

function parseIntOr(value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function loadEnv(rootDir = process.cwd()): AppConfig {
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
  const storageMode = (process.env.STORAGE_MODE || 'supabase') === 'local' ? 'local' : 'supabase';
  return {
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    supabaseBucket: process.env.SUPABASE_BUCKET || '',
    supabasePrefix: process.env.SUPABASE_PREFIX || 'automation',
    defaultTimezone: process.env.DEFAULT_TIMEZONE || 'UTC',
    storageMode,
    storageDir: process.env.STORAGE_DIR || path.join(rootDir, 'storage'),
    headless: parseBool(process.env.HEADLESS, true),
    slowMoMs: parseIntOr(process.env.SLOWMO_MS, 0),
    dryRun: parseBool(process.env.DRY_RUN, false),
    actionTimeoutMs: parseIntOr(process.env.ACTION_TIMEOUT_MS, 15000),
    navigationTimeoutMs: parseIntOr(process.env.NAVIGATION_TIMEOUT_MS, 30000),
    runLogKey: process.env.RUN_LOG_KEY || '',
    maxAttempts: parseIntOr(process.env.MAX_ATTEMPTS, 3)
  };
}

export function readJson<T>(filePath: string, fallback: T, schema?: z.ZodSchema<T>): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as T;
    if (schema) {
      const result = schema.safeParse(parsed);
      if (result.success) return result.data;
      console.error(`Invalid config at ${filePath}:`, result.error.flatten().fieldErrors);
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

export function loadAccounts(rootDir = process.cwd()): AccountConfig[] {
  const filePath = path.join(rootDir, 'config', 'accounts.json');
  return readJson<AccountConfig[]>(filePath, [], z.array(AccountSchema));
}

export function loadPostingPolicy(rootDir = process.cwd()): PostingPolicy {
  const filePath = path.join(rootDir, 'config', 'posting_policy.json');
  return readJson<PostingPolicy>(filePath, {
    queue_target: 6,
    max_posts_per_day: 3,
    allowed_subreddits: [],
    content_mix: {}
  }, PostingPolicySchema);
}

export function loadEngagementPolicy(rootDir = process.cwd()): EngagementPolicy {
  const filePath = path.join(rootDir, 'config', 'engagement_policy.json');
  return readJson<EngagementPolicy>(filePath, {
    reply_queue_target: 3,
    no_repeat_days: 30,
    templates_file: 'config/reply_templates.json'
  }, EngagementPolicySchema);
}

export function loadRateLimits(rootDir = process.cwd()): RateLimits {
  const filePath = path.join(rootDir, 'config', 'rate_limits.json');
  return readJson<RateLimits>(filePath, {
    post_per_run: 1,
    reply_per_run: 1,
    max_per_day: 3
  }, RateLimitsSchema);
}

export function loadSubredditConfig(rootDir = process.cwd()): SubredditConfig {
  const filePath = path.join(rootDir, 'config', 'subreddits.json');
  return readJson<SubredditConfig>(filePath, { allowed: [], blocked: [] }, SubredditSchema);
}

export function loadModerationPolicy(rootDir = process.cwd()): ModerationPolicy {
  const filePath = path.join(rootDir, 'config', 'moderation_policy.json');
  return readJson<ModerationPolicy>(filePath, {
    apply_automod: false,
    apply_rules: false,
    apply_flairs: false,
    rules: []
  }, ModerationPolicySchema);
}

export function loadSiteConfig(rootDir = process.cwd()): SiteConfig {
  const filePath = path.join(rootDir, 'config', 'site.json');
  const fallback = SiteConfigSchema.parse({});
  const config = readJson<SiteConfig>(filePath, fallback, SiteConfigSchema);
  if (process.env.BASE_URL) {
    return { ...config, base_url: process.env.BASE_URL };
  }
  return config;
}
