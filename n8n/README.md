# n8n Workflows

This folder contains placeholder JSON exports for n8n. Import and edit.

Recommended workflows:
- `post_queue_runner.json` – posts one queued item
- `reply_queue_runner.json` – posts one queued reply
- `moderation_setup.json` – applies moderation setup
- `health_check.json` – login health check
- `daily_rollup.json` – compile logs

Each workflow should:
- Pull queue/state from Supabase
- Run a Playwright script
- Upload updated state
- Alert on failure
If you use `STORAGE_MODE=local`, add `scripts/sync_queue.ts --direction push` after Playwright steps.

## Secrets (placeholders only)
Use n8n credentials or environment variables:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_BUCKET`
- `SUPABASE_PREFIX`
- `CAMOUFOX_EXECUTABLE_PATH` (if required)
- `HEADLESS`
- `ACCOUNT_LIST`
- Include manual approval where needed
