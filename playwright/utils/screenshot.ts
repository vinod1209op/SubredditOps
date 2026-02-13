import fs from 'node:fs';
import path from 'node:path';
import type { Page } from 'playwright';

export async function captureScreenshot(page: Page, dir: string, name: string) {
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(dir, `${name}-${timestamp}.png`);
  await page.screenshot({ path: file, fullPage: true });
}
