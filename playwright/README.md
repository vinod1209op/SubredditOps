# Playwright Tasks

One script per task. Each script should:
1) Load config and cookies from Supabase
2) Perform a single action
3) Write logs/state back to Supabase

## Files
- `create_subreddit.ts`
- `setup_moderation.ts`
- `post_from_queue.ts`
- `reply_from_queue.ts`
- `login_health_check.ts`

## Utilities
- `utils/config.ts` – env + config loader
- `utils/supabase.ts` – storage helpers
- `utils/storage.ts` – local/supabase storage abstraction
- `utils/queue.ts` – queue helpers
- `utils/browser.ts` – Camoufox launch
- `utils/logger.ts` – logging
- `utils/counters.ts` – per-day caps
- `utils/guards.ts` – no-repeat guard
