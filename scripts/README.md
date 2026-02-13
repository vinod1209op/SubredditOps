# Utility Scripts

These CLI helpers are optional and can be used by n8n.

- `sync_cookies.ts` – download/upload cookies from Supabase
- `sync_queue.ts` – download/upload queues
- `validate_config.ts` – sanity checks for config + env
- `validate_selectors.ts` – ensure required selectors are filled
- `generate_post_queue.ts` – create a post queue from templates
- `generate_reply_queue.ts` – create a minimal reply queue

Examples:
```
node --loader ts-node/esm scripts/validate_config.ts
node --loader ts-node/esm scripts/validate_selectors.ts
node --loader ts-node/esm scripts/generate_post_queue.ts
```

Sync examples:
```
node --loader ts-node/esm scripts/sync_cookies.ts --account account1 --direction pull
node --loader ts-node/esm scripts/sync_queue.ts --queue post_queue.json --direction push
```
