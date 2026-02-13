# Flows

## 1) Subreddit creation
1. n8n cron trigger
2. Pull `config/subreddits.json`
3. Run `playwright/create_subreddit.ts`
4. Write result to `logs/run_logs.jsonl`

## 2) Moderation setup
1. n8n cron or manual approval
2. Load moderation templates
3. Run `playwright/setup_moderation.ts`
4. Persist result

## 3) Posting (queue-only)
1. n8n fetches `queues/post_queue.json`
2. If below target, generate and append
3. Run `playwright/post_from_queue.ts` (post one)
4. Update queue in Supabase

## 4) Engagement (queue-only)
1. account1: n8n triggers generator (build 3 replies for one post)
2. account1 posts one reply, queues two
3. account2/3 consume one queued reply each
4. Write `guards/replied_posts.json`

## 5) Health check
1. n8n schedule
2. Run `playwright/login_health_check.ts`
3. Log results
