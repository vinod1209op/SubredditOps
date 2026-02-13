import fs from 'node:fs';
import path from 'node:path';
import {
  loadEnv,
  loadAccounts,
  loadPostingPolicy,
  loadRateLimits,
  loadSubredditConfig,
  loadSiteConfig
} from '../playwright/utils/config';

const cfg = loadEnv();
const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_BUCKET'];
let ok = true;
if (cfg.storageMode === 'supabase') {
  for (const key of required) {
    if (!process.env[key]) {
      console.error(`Missing env: ${key}`);
      ok = false;
    }
  }
}

const configDir = path.join(process.cwd(), 'config');
['subreddits.json', 'accounts.json', 'posting_policy.json', 'rate_limits.json', 'site.json'].forEach((file) => {
  const p = path.join(configDir, file);
  if (!fs.existsSync(p)) {
    console.error(`Missing config: ${file}`);
    ok = false;
  }
});

const optionalFiles = ['topics.json'];
for (const file of optionalFiles) {
  const p = path.join(configDir, file);
  if (!fs.existsSync(p)) {
    console.warn(`Optional config missing: ${file}`);
  }
}

const accounts = loadAccounts();
if (!accounts.length) {
  console.error('accounts.json has no accounts');
  ok = false;
}

const postingPolicy = loadPostingPolicy();
if (!postingPolicy.allowed_subreddits?.length) {
  console.warn('posting_policy.json allowed_subreddits is empty');
}

const subredditConfig = loadSubredditConfig();
if (!subredditConfig.allowed?.length) {
  console.warn('subreddits.json allowed list is empty');
}

const rateLimits = loadRateLimits();
if (rateLimits.max_per_day <= 0) {
  console.error('rate_limits.json max_per_day must be > 0');
  ok = false;
}

const site = loadSiteConfig();
if (!site.base_url) {
  console.error('site.json base_url missing');
  ok = false;
}

if (!ok) process.exit(1);
console.log('Config OK');
