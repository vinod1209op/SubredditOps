import { firefox, Browser, BrowserContext } from 'playwright';

export type LaunchOptions = {
  headless?: boolean;
  slowMoMs?: number;
  proxy?: string | null;
  locale?: string;
  timezoneId?: string;
  userAgent?: string;
  storageState?: any;
};

export async function launchCamoufox(options: LaunchOptions = {}): Promise<{ browser: Browser; context: BrowserContext }> {
  const executablePath = process.env.CAMOUFOX_EXECUTABLE_PATH || undefined;
  const headless = options.headless ?? (process.env.HEADLESS || 'true') === 'true';
  const slowMo = options.slowMoMs ?? (process.env.SLOWMO_MS ? Number(process.env.SLOWMO_MS) : 0);
  const proxyServer = options.proxy || null;
  const userAgent = options.userAgent || process.env.USER_AGENT || undefined;

  const browser = await firefox.launch({
    headless,
    slowMo: Number.isFinite(slowMo) ? slowMo : 0,
    executablePath,
    proxy: proxyServer ? { server: proxyServer } : undefined
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    locale: options.locale,
    timezoneId: options.timezoneId,
    userAgent,
    storageState: options.storageState
  });

  return { browser, context };
}
