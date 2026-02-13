# Setup (SubredditOps)

## 1) Install prerequisites
- Node.js 18+
- Git
- A Supabase project + bucket
- n8n (local or hosted)

## 2) Bootstrap
```
cd subredditops
./scripts/bootstrap.sh
npm install
npx playwright install --with-deps
```
Tip: For local testing without Supabase, set `STORAGE_MODE=local` and `DRY_RUN=true` in `.env`.

## 3) Supabase storage layout
Create a bucket and add these objects (paths are examples):
- `cookies/account1.json`
- `cookies/account2.json`
- `cookies/account3.json`
- `queues/post_queue.json`
- `queues/reply_queue.json`
- `guards/replied_posts.json`
- `logs/run_logs.jsonl`

## 4) n8n setup
- Import workflows from `n8n/workflows/`
- Configure env variables in n8n:
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`
  - `SUPABASE_PREFIX`
  - `CAMOUFOX_EXECUTABLE_PATH` (if needed)
- Add approval nodes where desired

## 4.1) Secrets checklist
See `docs/SECRETS.md` for the full placeholder list and where each secret should live.

## 5) Selector setup
- Fill `config/selectors.json`
- Validate:
```
node --loader ts-node/esm scripts/validate_selectors.ts
```

## 5.1) Site + topics setup
- Review `config/site.json` (URLs and path templates)
- Optionally customize `config/topics.json` for template replacement

## 6) Local smoke tests
```
node --loader ts-node/esm playwright/login_health_check.ts --account account1
```
