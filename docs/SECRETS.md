# Secrets & Environment Variables

Do not commit real values. Use `.env` locally and n8n credentials in production.

## Required (Supabase)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_BUCKET`
- `SUPABASE_PREFIX`
- `STORAGE_MODE` (`supabase` or `local`)

## Accounts
- `ACCOUNT_LIST` (comma-separated)
- `DEFAULT_TIMEZONE`

## Camoufox / Playwright
- `CAMOUFOX_EXECUTABLE_PATH` (optional)
- `CAMOUFOX_USER_DATA_DIR` (optional)
- `HEADLESS` (`true`/`false`)
- `SLOWMO_MS` (optional)
- `DRY_RUN` (`true`/`false`)

## Optional LLM
- `OPENROUTER_API_KEY`
- `OPENROUTER_BASE_URL`

## Where to store
- **Local dev**: `.env` at project root
- **n8n**: Credential or Environment variables (preferred)

## Supabase object keys (reference)
These are paths under `SUPABASE_PREFIX`:
- `cookies/<account>.json`
- `queues/post_queue.json`
- `queues/reply_queue.json`
- `guards/replied_posts.json`
- `logs/run_logs.jsonl`
