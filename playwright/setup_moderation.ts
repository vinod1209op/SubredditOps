import fs from 'node:fs';
import path from 'node:path';
import { loadEnv, loadAccounts, loadModerationPolicy, loadSiteConfig } from './utils/config';
import { launchCamoufox } from './utils/browser';
import { loadSelectors, findMissingSelectors } from './utils/selectors';
import { loadStorageState, saveStorageState } from './utils/cookies';
import { appendRunLog } from './utils/runlog';
import { logInfo, logError, logWarn } from './utils/logger';
import { getArg } from './utils/cli';
import { renderTemplate } from './utils/templates';
import { captureScreenshot } from './utils/screenshot';

async function main() {
  const cfg = loadEnv();
  const site = loadSiteConfig();
  const selectors = loadSelectors();
  const account = getArg('--account', 'account1') as string;
  const subreddit = getArg('--subreddit', 'ExampleSub1') as string;
  const accounts = loadAccounts();
  const accountCfg = accounts.find((a) => a.name === account);
  const policy = loadModerationPolicy();
  const automodFileArg = getArg('--automod-file');
  const automodTextArg = getArg('--automod-text');

  logInfo(`setup_moderation starting for ${account} on ${subreddit}`);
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

  function resolveAutomodText(): string | null {
    if (automodTextArg) return automodTextArg;
    if (policy.automod_config) return policy.automod_config;
    const candidates = [
      automodFileArg,
      path.join(process.cwd(), 'config', 'automod_rules.yaml'),
      path.join(process.cwd(), 'config', 'automod_rules.yml'),
      path.join(process.cwd(), 'config', 'automod_rules.txt')
    ].filter(Boolean) as string[];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) return fs.readFileSync(filePath, 'utf-8');
    }
    return null;
  }

  try {
    if (policy.apply_automod) {
      const missing = findMissingSelectors(selectors, {
        moderation: ['automod_textarea', 'automod_save_button']
      });
      if (missing.length) {
        logWarn(`Missing AutoModerator selectors: ${missing.join(', ')}`);
      } else {
        const automodUrl = renderTemplate(site.automod_url, { subreddit });
        await page.goto(automodUrl, { waitUntil: 'domcontentloaded' });
        const automodText = resolveAutomodText();
        if (!automodText) {
          logWarn('No AutoModerator config found; skipping automod update');
        } else if (cfg.dryRun) {
          logInfo('DRY_RUN enabled: skipping automod save');
        } else {
          await page.locator(selectors.moderation.automod_textarea).first().fill(automodText);
          await page.locator(selectors.moderation.automod_save_button).first().click();
        }
      }
    }

    if (policy.apply_rules && policy.rules.length) {
      const missing = findMissingSelectors(selectors, {
        moderation_rules: ['add_rule_button', 'rule_title_input', 'rule_description_input', 'rule_save_button']
      });
      if (missing.length) {
        logWarn(`Missing moderation rule selectors: ${missing.join(', ')}`);
      } else {
        const rulesUrl = renderTemplate(site.moderation_rules_url, { subreddit });
        await page.goto(rulesUrl, { waitUntil: 'domcontentloaded' });
        for (const rule of policy.rules) {
          if (cfg.dryRun) {
            logInfo(`DRY_RUN: would add rule ${rule.title}`);
            continue;
          }
          await page.locator(selectors.moderation_rules?.add_rule_button || '').first().click();
          await page.locator(selectors.moderation_rules?.rule_title_input || '').first().fill(rule.title);
          await page.locator(selectors.moderation_rules?.rule_description_input || '').first().fill(rule.description);
          await page.locator(selectors.moderation_rules?.rule_save_button || '').first().click();
        }
      }
    }

    await appendRunLog(cfg, { action: 'setup_moderation', account, subreddit, status: 'ok' });
    if (storageState) {
      const nextState = await context.storageState();
      await saveStorageState(cfg, account, nextState);
    }
    logInfo('setup_moderation complete');
  } catch (err) {
    await appendRunLog(cfg, { action: 'setup_moderation', account, subreddit, status: 'failed' });
    await captureScreenshot(page, process.env.SCREENSHOT_DIR || '', `moderation_${account}`);
    logError('setup_moderation failed', err);
  } finally {
    await browser.close();
  }
}

main();
