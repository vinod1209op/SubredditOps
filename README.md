# SubredditOps Automation Stack (Playwright + Camoufox + Supabase + n8n)

This is a **standalone** project scaffold for a clean-room rebuild. It contains:
- Full folder structure
- Config templates
- Docs and runbooks
- Playwright task stubs + shared utilities
- n8n workflow JSON templates
- Supabase storage policies templates

No existing repo logic is reused here.

## Start here
- `docs/SETUP.md`
- `docs/ARCHITECTURE.md`
- `docs/FLOWS.md`
- `docs/SECRETS.md`

## Quick map
- `playwright/` → task scripts + shared utilities
- `scripts/` → CLI helpers (queue prep, validation)
- `config/` → runtime configs and templates
- `n8n/` → workflow JSONs and setup notes
- `supabase/` → storage policy templates
- `storage/` → local mirrors (not committed)
- `docs/` → design and runbooks

## Install (local)
```
cd subredditops
cp .env.example .env
npm install
npx playwright install --with-deps
```

## Run stubs (local)
```
node --loader ts-node/esm playwright/login_health_check.ts --account account1
node --loader ts-node/esm playwright/post_from_queue.ts --account account1
```

## Useful env flags
- `DRY_RUN=true` to skip submit actions
- `STORAGE_MODE=local` to read/write `storage/` instead of Supabase
