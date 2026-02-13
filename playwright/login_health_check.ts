import { loadEnv, loadAccounts, loadSiteConfig } from './utils/config';
import { launchCamoufox } from './utils/browser';
import { loadStorageState, saveStorageState } from './utils/cookies';
import { loadSelectors, findMissingSelectors } from './utils/selectors';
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

  const missing = findMissingSelectors(selectors, {
    login: ['logged_in_indicator']
  });
  if (missing.length) {
    logError(`Missing selectors: ${missing.join(', ')}`);
    process.exit(1);
  }

  logInfo(`login_health_check for ${account}`);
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
    await page.goto(site.base_url, { waitUntil: 'domcontentloaded' });
    await page.locator(selectors.login.logged_in_indicator).first().waitFor({ state: 'visible' });
    await appendRunLog(cfg, { action: 'health_check', account, status: 'ok' });
    logInfo('login_health_check ok');
    if (storageState) {
      const nextState = await context.storageState();
      await saveStorageState(cfg, account, nextState);
    }
  } catch (err) {
    await appendRunLog(cfg, { action: 'health_check', account, status: 'failed' });
    await captureScreenshot(page, process.env.SCREENSHOT_DIR || '', `health_check_${account}`);
    logError('login_health_check failed', err);
  } finally {
    await browser.close();
  }
}

main();
