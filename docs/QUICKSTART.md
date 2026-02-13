# Quickstart

1) Bootstrap
```
cd subredditops
./scripts/bootstrap.sh
npm install
npx playwright install --with-deps
```

2) Validate selectors (update `config/selectors.json` if needed)
```
node --loader ts-node/esm scripts/validate_selectors.ts
```

3) Review base URLs
```
cat config/site.json
```

4) Generate queues
```
node --loader ts-node/esm scripts/generate_post_queue.ts
node --loader ts-node/esm scripts/generate_reply_queue.ts
```

5) Run a smoke test
```
DRY_RUN=true node --loader ts-node/esm playwright/login_health_check.ts --account account1
```
