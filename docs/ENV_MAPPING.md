# Env Mapping

## Supabase
- SUPABASE_URL → used by `playwright/utils/supabase.ts`
- SUPABASE_SERVICE_ROLE_KEY → used by `playwright/utils/supabase.ts`
- SUPABASE_BUCKET → used by `playwright/utils/supabase.ts`
- SUPABASE_PREFIX → used across all scripts (queue + cookies + logs)
- STORAGE_MODE → `supabase` or `local` (local writes to `storage/`)
- STORAGE_DIR → override local storage directory
- RUN_LOG_KEY → override log key (supports `{date}` placeholder)
- BASE_URL → overrides `config/site.json` base_url

## Camoufox / Playwright
- CAMOUFOX_EXECUTABLE_PATH → `playwright/utils/browser.ts`
- CAMOUFOX_USER_DATA_DIR → `playwright/utils/browser.ts`
- HEADLESS → `playwright/utils/browser.ts`
- SLOWMO_MS → `playwright/utils/browser.ts`
- USER_AGENT → `playwright/utils/browser.ts`
- ACTION_TIMEOUT_MS → per-action timeout
- NAVIGATION_TIMEOUT_MS → page navigation timeout
- DRY_RUN → skips submit actions
- SCREENSHOT_DIR → optional screenshots directory
- MAX_ATTEMPTS → retry cap before moving items to *_failed.json

## Accounts
- ACCOUNT_LIST → n8n workflows / scripts (manual argument)
- DEFAULT_TIMEZONE → used by config loader (placeholder)

## Optional LLM
- OPENROUTER_API_KEY → optional (not wired yet)
- OPENROUTER_BASE_URL → optional
