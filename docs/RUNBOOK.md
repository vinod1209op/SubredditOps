# Runbook

## Daily
- Ensure queues are non-empty
- Run posting + engagement schedules
- Check logs for failures

## Weekly
- Validate cookie freshness
- Review replied-guard size
- Rotate logs

## On failure
- Inspect Supabase logs
- Re-run only the failed task
- Avoid batch retries
- Check `*_failed.json` queues for items that need manual review
