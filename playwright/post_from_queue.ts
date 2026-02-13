import {
  loadEnv,
  loadAccounts,
  loadPostingPolicy,
  loadRateLimits,
  loadSiteConfig,
  loadSubredditConfig
} from './utils/config';
import { downloadObject, uploadObject } from './utils/supabase';
import { ensureQueue, popNext, pushItem, Queue, PostQueueItem } from './utils/queue';
import { launchCamoufox } from './utils/browser';
import { loadStorageState, saveStorageState } from './utils/cookies';
import { loadSelectors, findMissingSelectors } from './utils/selectors';
import { appendRunLog } from './utils/runlog';
import { logInfo, logError, logWarn } from './utils/logger';
import { getArg } from './utils/cli';
import { renderTemplate } from './utils/templates';
import { isWithinWindow } from './utils/time';
import { getDailyCounts, incrementDailyCount } from './utils/counters';
import { captureScreenshot } from './utils/screenshot';

async function main() {
  const cfg = loadEnv();
  const site = loadSiteConfig();
  const selectors = loadSelectors();
  const account = getArg('--account', 'account1') as string;
  const strategy = (getArg('--strategy', 'random') as 'random' | 'fifo') || 'random';
  const accounts = loadAccounts();
  const accountCfg = accounts.find((a) => a.name === account);
  const postingPolicy = loadPostingPolicy();
  const rateLimits = loadRateLimits();
  const subredditCfg = loadSubredditConfig();
  const maxAttempts = rateLimits.max_attempts ?? cfg.maxAttempts;

  if (rateLimits.post_per_run < 1) {
    logWarn('rate_limits.post_per_run < 1, skipping');
    return;
  }

  const queueKey = `${cfg.supabasePrefix}/queues/post_queue.json`;
  const raw = await downloadObject(cfg, queueKey);
  const queue: Queue<PostQueueItem> = ensureQueue<PostQueueItem>(raw, { items: [] });

  const item = popNext(queue, strategy);
  if (!item) {
    logInfo('post_from_queue: queue empty');
    return;
  }

  if (!item.subreddit || !item.title) {
    logWarn('post item missing subreddit or title, skipping');
    item.status = 'failed';
    const failedKey = `${cfg.supabasePrefix}/queues/post_queue_failed.json`;
    const failedRaw = await downloadObject(cfg, failedKey);
    const failedQueue = ensureQueue<PostQueueItem>(failedRaw, { items: [] });
    failedQueue.items.push(item);
    await uploadObject(cfg, failedKey, JSON.stringify(failedQueue, null, 2));
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  const missing = findMissingSelectors(selectors, {
    post: ['title_input', 'submit_button']
  });
  if (item.body && !selectors.post.body_input) missing.push('post.body_input');
  if (missing.length) {
    logError(`Missing selectors: ${missing.join(', ')}`);
    process.exit(1);
  }

  const allowedList = Array.from(
    new Set([...(subredditCfg.allowed || []), ...(postingPolicy.allowed_subreddits || [])])
  );
  if (allowedList.length && !allowedList.includes(item.subreddit)) {
    logWarn(`subreddit not allowed: ${item.subreddit}`);
    pushItem(queue, item);
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  if (subredditCfg.blocked?.includes(item.subreddit)) {
    logWarn(`subreddit blocked: ${item.subreddit}`);
    item.status = 'skipped';
    const skippedKey = `${cfg.supabasePrefix}/queues/post_queue_skipped.json`;
    const skippedRaw = await downloadObject(cfg, skippedKey);
    const skippedQueue = ensureQueue<PostQueueItem>(skippedRaw, { items: [] });
    skippedQueue.items.push(item);
    await uploadObject(cfg, skippedKey, JSON.stringify(skippedQueue, null, 2));
    await appendRunLog(cfg, { action: 'post', account, subreddit: item.subreddit, status: 'skipped' });
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  if (accountCfg?.post_window_local) {
    const within = isWithinWindow(accountCfg.timezone, accountCfg.post_window_local);
    if (!within) {
      logWarn(`outside posting window for ${account}`);
      pushItem(queue, item);
      await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
      return;
    }
  }

  const maxPerDay = Math.min(rateLimits.max_per_day, postingPolicy.max_posts_per_day || rateLimits.max_per_day);
  const counts = await getDailyCounts(cfg, account, accountCfg?.timezone || cfg.defaultTimezone);
  if (counts.posts >= maxPerDay) {
    logWarn(`daily post limit reached for ${account}`);
    pushItem(queue, item);
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  logInfo(`posting to r/${item.subreddit} (${item.type})`);
  const storageState = await loadStorageState(cfg, account);
  const { browser, context } = await launchCamoufox({
    headless: cfg.headless,
    slowMoMs: cfg.slowMoMs,
    proxy: accountCfg?.proxy || null,
    timezoneId: accountCfg?.timezone || cfg.defaultTimezone,
    storageState
  });
  const page = await context.newPage();
  page.setDefaultTimeout(cfg.actionTimeoutMs);
  page.setDefaultNavigationTimeout(cfg.navigationTimeoutMs);

  try {
    const submitUrl = renderTemplate(site.submit_url, { subreddit: item.subreddit });
    await page.goto(submitUrl, { waitUntil: 'domcontentloaded' });

    if (selectors.post.create_post_button) {
      await page.locator(selectors.post.create_post_button).first().click();
    }
    if (selectors.post.switch_to_markdown_button) {
      await page.locator(selectors.post.switch_to_markdown_button).first().click();
    }

    await page.locator(selectors.post.title_input).first().fill(item.title);
    if (item.body && selectors.post.body_input) {
      await page.locator(selectors.post.body_input).first().fill(item.body);
    }

    if (cfg.dryRun) {
      logInfo('DRY_RUN enabled: skipping submit');
      pushItem(queue, item);
      await appendRunLog(cfg, { action: 'post', account, subreddit: item.subreddit, status: 'dry_run' });
    } else {
      await page.locator(selectors.post.submit_button).first().click();
      await appendRunLog(cfg, { action: 'post', account, subreddit: item.subreddit, status: 'posted' });
      await incrementDailyCount(cfg, account, accountCfg?.timezone || cfg.defaultTimezone, 'posts');
    }
    if (storageState) {
      const nextState = await context.storageState();
      await saveStorageState(cfg, account, nextState);
    }
    logInfo('post_from_queue complete');
  } catch (err) {
    const attempts = (item.attempts ?? 0) + 1;
    if (attempts < maxAttempts) {
      item.attempts = attempts;
      item.status = 'pending';
      pushItem(queue, item);
    } else {
      item.status = 'failed';
      const failedKey = `${cfg.supabasePrefix}/queues/post_queue_failed.json`;
      const failedRaw = await downloadObject(cfg, failedKey);
      const failedQueue = ensureQueue<PostQueueItem>(failedRaw, { items: [] });
      failedQueue.items.push(item);
      await uploadObject(cfg, failedKey, JSON.stringify(failedQueue, null, 2));
    }
    await appendRunLog(cfg, { action: 'post', account, subreddit: item.subreddit, status: 'failed' });
    await captureScreenshot(page, process.env.SCREENSHOT_DIR || '', `post_${account}`);
    logError('post_from_queue failed', err);
  } finally {
    await browser.close();
  }

  await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
}

main();
