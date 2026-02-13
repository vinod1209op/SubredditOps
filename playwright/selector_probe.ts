import { loadSelectors } from './utils/selectors';
import { launchCamoufox } from './utils/browser';
import { logInfo, logError } from './utils/logger';
import { getArg } from './utils/cli';

async function main() {
  const url = getArg('--url');
  const section = getArg('--section', 'login');
  const headless = getArg('--headless', process.env.HEADLESS || 'true') === 'true';

  if (!url) {
    console.error('Missing --url');
    process.exit(1);
  }

  const selectors = loadSelectors();
  const target: Record<string, string> = (selectors as any)[section] || {};

  const { browser, context } = await launchCamoufox({ headless });
  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    for (const [key, sel] of Object.entries(target)) {
      if (!sel) {
        logError(`selector missing: ${section}.${key}`);
        continue;
      }
      const count = await page.locator(sel).count();
      logInfo(`${section}.${key} -> ${count}`);
    }
  } catch (err) {
    logError('selector_probe failed', err);
  } finally {
    await browser.close();
  }
}

main();
