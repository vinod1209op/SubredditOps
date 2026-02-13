# Config Reference

## config/accounts.json
Per-account metadata (timezone, window, proxy).

## config/posting_policy.json
Queue target, daily max, content mix.

## config/engagement_policy.json
Reply queue target and no-repeat window.

## config/content_templates.json
Templates for post generation.

## config/topics.json
Seed topics/headlines/resources for template token replacement.

## config/reply_templates.json
Templates for replies.

## config/selectors.json
Site-specific selectors for login/post/comment/moderation.
Fill these before running Playwright scripts.
Use `docs/SELECTORS.md` for capture and validation.

## config/site.json
Base URLs and path templates for the target site.

## config/moderation_policy.json
AutoModerator + rules policy for moderation setup.

## config/rate_limits.json
Per-run + daily caps used by posting/reply scripts.
