import { loadEnv, loadAccounts, loadRateLimits, loadEngagementPolicy } from './utils/config';
import { downloadObject, uploadObject } from './utils/supabase';
import { ensureQueue, popNext, pushItem, Queue, ReplyQueueItem } from './utils/queue';
import { launchCamoufox } from './utils/browser';
import { loadStorageState, saveStorageState } from './utils/cookies';
import { loadSelectors, findMissingSelectors } from './utils/selectors';
import { appendRunLog } from './utils/runlog';
import { logInfo, logError, logWarn } from './utils/logger';
import { getArg } from './utils/cli';
import { getDailyCounts, incrementDailyCount } from './utils/counters';
import { captureScreenshot } from './utils/screenshot';
import { addReply, hasRecentReply, loadRepliedGuard, saveRepliedGuard } from './utils/guards';

async function main() {
  const cfg = loadEnv();
  const selectors = loadSelectors();
  const account = getArg('--account', 'account1') as string;
  const strategy = (getArg('--strategy', 'random') as 'random' | 'fifo') || 'random';
  const accounts = loadAccounts();
  const accountCfg = accounts.find((a) => a.name === account);
  const rateLimits = loadRateLimits();
  const engagementPolicy = loadEngagementPolicy();
  const maxAttempts = rateLimits.max_attempts ?? cfg.maxAttempts;

  if (rateLimits.reply_per_run < 1) {
    logWarn('rate_limits.reply_per_run < 1, skipping');
    return;
  }

  const queueKey = `${cfg.supabasePrefix}/queues/reply_queue.json`;
  const raw = await downloadObject(cfg, queueKey);
  const queue: Queue<ReplyQueueItem> = ensureQueue<ReplyQueueItem>(raw, { items: [] });

  const item = popNext(queue, strategy);
  if (!item) {
    logInfo('reply_from_queue: queue empty');
    return;
  }

  const missing = findMissingSelectors(selectors, {
    comment: ['comment_box', 'submit_button']
  });
  if (missing.length) {
    logError(`Missing selectors: ${missing.join(', ')}`);
    process.exit(1);
  }

  if (!item.post_url) {
    logWarn('reply item missing post_url, skipping');
    item.status = 'failed';
    const failedKey = `${cfg.supabasePrefix}/queues/reply_queue_failed.json`;
    const failedRaw = await downloadObject(cfg, failedKey);
    const failedQueue = ensureQueue<ReplyQueueItem>(failedRaw, { items: [] });
    failedQueue.items.push(item);
    await uploadObject(cfg, failedKey, JSON.stringify(failedQueue, null, 2));
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  if (!item.reply) {
    logWarn('reply item missing reply text, skipping');
    item.status = 'failed';
    const failedKey = `${cfg.supabasePrefix}/queues/reply_queue_failed.json`;
    const failedRaw = await downloadObject(cfg, failedKey);
    const failedQueue = ensureQueue<ReplyQueueItem>(failedRaw, { items: [] });
    failedQueue.items.push(item);
    await uploadObject(cfg, failedKey, JSON.stringify(failedQueue, null, 2));
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  const counts = await getDailyCounts(cfg, account, accountCfg?.timezone || cfg.defaultTimezone);
  if (counts.replies >= rateLimits.max_per_day) {
    logWarn(`daily reply limit reached for ${account}`);
    pushItem(queue, item);
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  const guard = await loadRepliedGuard(cfg);
  if (engagementPolicy.no_repeat_days > 0 && hasRecentReply(guard, item.post_url, engagementPolicy.no_repeat_days)) {
    logWarn('post already replied recently, skipping');
    pushItem(queue, item);
    await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
    return;
  }

  logInfo(`replying to post ${item.post_url}`);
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
    await page.goto(item.post_url, { waitUntil: 'domcontentloaded' });
    await page.locator(selectors.comment.comment_box).first().fill(item.reply);

    if (cfg.dryRun) {
      logInfo('DRY_RUN enabled: skipping submit');
      pushItem(queue, item);
      await appendRunLog(cfg, { action: 'reply', account, post_url: item.post_url, status: 'dry_run' });
    } else {
      await page.locator(selectors.comment.submit_button).first().click();
      await appendRunLog(cfg, { action: 'reply', account, post_url: item.post_url, status: 'posted' });
      await incrementDailyCount(cfg, account, accountCfg?.timezone || cfg.defaultTimezone, 'replies');
      addReply(guard, item.post_url);
      await saveRepliedGuard(cfg, guard);
    }
    if (storageState) {
      const nextState = await context.storageState();
      await saveStorageState(cfg, account, nextState);
    }
    logInfo('reply_from_queue complete');
  } catch (err) {
    const attempts = (item.attempts ?? 0) + 1;
    if (attempts < maxAttempts) {
      item.attempts = attempts;
      item.status = 'pending';
      pushItem(queue, item);
    } else {
      item.status = 'failed';
      const failedKey = `${cfg.supabasePrefix}/queues/reply_queue_failed.json`;
      const failedRaw = await downloadObject(cfg, failedKey);
      const failedQueue = ensureQueue<ReplyQueueItem>(failedRaw, { items: [] });
      failedQueue.items.push(item);
      await uploadObject(cfg, failedKey, JSON.stringify(failedQueue, null, 2));
    }
    await appendRunLog(cfg, { action: 'reply', account, post_url: item.post_url, status: 'failed' });
    await captureScreenshot(page, process.env.SCREENSHOT_DIR || '', `reply_${account}`);
    logError('reply_from_queue failed', err);
  } finally {
    await browser.close();
  }

  await uploadObject(cfg, queueKey, JSON.stringify(queue, null, 2));
}

main();
