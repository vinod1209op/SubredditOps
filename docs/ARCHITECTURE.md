# Architecture

## Goal
A clean automation stack using:
- Playwright for browser automation
- Camoufox as the browser runtime
- Supabase for state (cookies, queues, logs)
- n8n for orchestration and approvals

## Components
1) **Automation workers (Playwright + Camoufox)**
   - Single-purpose scripts (create, moderate, post, reply)
   - Run once per invocation
   - Stateless except for Supabase state
   - Site selectors live in `config/selectors.json`

2) **State layer (Supabase Storage)**
   - Cookies per account
   - Post queue and reply queue
   - Replied-guard list per account
   - Run logs and snapshots

3) **Orchestration (n8n)**
   - Schedules and approvals
   - Calls Playwright scripts
   - Writes updated queue state

## Data flow (high level)
- n8n pulls queue state → runs Playwright script → updates Supabase
- Each run posts or replies exactly once
- No long-running daemon required

## Key boundaries
- **No direct cross-script coupling** (state is Supabase)
- **No implicit background scheduling** (n8n owns schedule)
- **One action per run** (predictable + traceable)
