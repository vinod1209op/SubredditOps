# State & Storage

All state lives in Supabase Storage by default. If `STORAGE_MODE=local`, files are written under `storage/`.

## Prefix
All keys are stored under `SUPABASE_PREFIX` (default: `automation`).

## Objects
- `${SUPABASE_PREFIX}/cookies/<account>.json` – cookies per account
- `${SUPABASE_PREFIX}/queues/post_queue.json` – post queue
- `${SUPABASE_PREFIX}/queues/reply_queue.json` – reply queue
- `${SUPABASE_PREFIX}/queues/post_queue_failed.json` – failed posts
- `${SUPABASE_PREFIX}/queues/reply_queue_failed.json` – failed replies
- `${SUPABASE_PREFIX}/queues/post_queue_skipped.json` – skipped posts
- `${SUPABASE_PREFIX}/guards/replied_posts.json` – no-repeat guard
- `${SUPABASE_PREFIX}/counters/<account>_<date>.json` – per-day counts
- `${SUPABASE_PREFIX}/logs/run_logs_<date>.jsonl` – append-only logs

## Queue schemas
See `config/queue_schema.json` for canonical shapes.

## Retention
- Keep logs for 30–90 days
- Rotate queues daily or when size exceeds policy
