# n8n Integration

## What n8n does
- Schedules runs
- Manages approvals
- Calls Playwright scripts
- Writes updated state back to Supabase

## Recommended nodes per workflow
- Cron (schedule)
- HTTP Request (download queue)
- Execute Command (run script)
- HTTP Request (upload queue)
- IF (failure path)
- Slack/Email (alert)

## Approvals
Insert a manual approval node before:
- Subreddit creation
- Moderation setup
- Any bulk posting

## Workflow templates
See `docs/WORKFLOWS.md` for the JSON files and how they are wired.
