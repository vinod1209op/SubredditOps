# Playwright + Camoufox

## Browser strategy
- Use Camoufox as the Firefox runtime
- Keep one action per run
- Keep cookies in Supabase

## Required env
- `CAMOUFOX_EXECUTABLE_PATH` (optional)
- `CAMOUFOX_USER_DATA_DIR` (optional)
- `HEADLESS=true|false`
- `DRY_RUN=true|false` (skip submit actions)
- `ACTION_TIMEOUT_MS`, `NAVIGATION_TIMEOUT_MS` (optional)
- `SCREENSHOT_DIR` (optional, saves failure screenshots)

## Selector config
Populate `config/selectors.json` with your site selectors before running scripts.

## Suggested launch options
- Disable images for speed (optional)
- Fixed viewport
- Slow-mo in debug runs
