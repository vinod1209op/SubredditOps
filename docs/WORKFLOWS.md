# Workflow Templates (n8n)

This directory provides ready-to-import JSON placeholders for n8n. Each workflow uses `Execute Command` nodes so you can run TypeScript scripts directly.

## Post Queue Runner
- `n8n/workflows/post_queue_runner.json`
- Cron → Execute Command (post_from_queue) → Execute Command (sync_queue, optional)

## Reply Queue Runner
- `n8n/workflows/reply_queue_runner.json`
- Cron → Execute Command (reply_from_queue) → Execute Command (sync_queue, optional)

## Moderation Setup
- `n8n/workflows/moderation_setup.json`
- Manual Trigger → Execute Command (setup_moderation)

## Health Check
- `n8n/workflows/health_check.json`
- Cron → Execute Command (login_health_check)

Edit the command strings to select account/subreddit and adjust schedules.
If you run with `STORAGE_MODE=local`, call `sync_queue.ts --direction push` to upload local queues.
