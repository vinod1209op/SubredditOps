import { loadEnv, loadAccounts, loadSiteConfig, loadSubredditConfig } from './utils/config';
import { launchCamoufox } from './utils/browser';
import { loadSelectors, findMissingSelectors } from './utils/selectors';
import { loadStorageState, saveStorageState } from './utils/cookies';
import { appendRunLog } from './utils/runlog';
import { logInfo, logError } from './utils/logger';
import { getArg } from './utils/cli';
import { captureScreenshot } from './utils/screenshot';

async function main() {
  const cfg = loadEnv();
  const site = loadSiteConfig();
  const selectors = loadSelectors();
  const account = getArg('--account', 'account1') as string;
  const accounts = loadAccounts();
  const accountCfg = accounts.find((a) => a.name === account);
  const subredditCfg = loadSubredditConfig();
  const subreddit = getArg('--subreddit') || subredditCfg.allowed[0];
  const title = getArg('--title') || subreddit;
  const description = getArg('--description') || '';

  if (!subreddit) {
    logError('No subreddit name provided. Use --subreddit or add to config/subreddits.json');
    process.exit(1);
  }

  const missing = findMissingSelectors(selectors, {
    subreddit_create: ['name_input', 'submit_button']
  });
  if (missing.length) {
    logError(`Missing selectors: ${missing.join(', ')}`);
    process.exit(1);
  }

  logInfo(`create_subreddit starting for ${account}`);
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
    await page.goto(site.create_subreddit_url, { waitUntil: 'domcontentloaded' });
    await page.locator(selectors.subreddit_create?.name_input || '').first().fill(subreddit);
    if (selectors.subreddit_create?.title_input && title) {
      await page.locator(selectors.subreddit_create.title_input).first().fill(title);
    }
    if (selectors.subreddit_create?.description_input && description) {
      await page.locator(selectors.subreddit_create.description_input).first().fill(description);
    }

    if (cfg.dryRun) {
      logInfo('DRY_RUN enabled: skipping submit');
      await appendRunLog(cfg, { action: 'create_subreddit', account, subreddit, status: 'dry_run' });
    } else {
      await page.locator(selectors.subreddit_create?.submit_button || '').first().click();
      await appendRunLog(cfg, { action: 'create_subreddit', account, subreddit, status: 'submitted' });
    }
    if (storageState) {
      const nextState = await context.storageState();
      await saveStorageState(cfg, account, nextState);
    }
    logInfo('create_subreddit complete');
  } catch (err) {
    await appendRunLog(cfg, { action: 'create_subreddit', account, subreddit, status: 'failed' });
    await captureScreenshot(page, process.env.SCREENSHOT_DIR || '', `create_subreddit_${account}`);
    logError('create_subreddit failed', err);
  } finally {
    await browser.close();
  }
}

main();
