# Supabase Bucket Setup

1) Create a private bucket (e.g., `automation`).
2) Do NOT make it public.
3) Use service role keys for server-side access only.
4) Store all objects under `SUPABASE_PREFIX`.

Recommended layout:
- `automation/cookies/<account>.json`
- `automation/queues/post_queue.json`
- `automation/queues/reply_queue.json`
- `automation/guards/replied_posts.json`
- `automation/logs/run_logs.jsonl`
