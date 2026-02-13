# Selector Setup

`config/selectors.json` must contain valid selectors for your target UI.

## Fastest capture method
1) Run codegen:
```
npx playwright codegen <target_url>
```
2) Click fields and buttons; copy the selectors.
3) Paste into `config/selectors.json`.

## Validation
```
node --loader ts-node/esm scripts/validate_selectors.ts
node --loader ts-node/esm playwright/selector_probe.ts --url <target_url> --section login
```

Optional checks:
```
node --loader ts-node/esm scripts/validate_selectors.ts --include-rules --include-create
```

## Extra sections
- `moderation_rules` selectors are only needed if `apply_rules` is enabled.
- `subreddit_create` selectors are required for `create_subreddit.ts`.

## Example
A generic example is included in `config/selectors.example.json`. Copy it to start:
```
cp config/selectors.example.json config/selectors.json
```
