# Scheduled jobs

Place Vercel-Cron entrypoints here, mirrored 1:1 in `vercel.json`.

### Roadmap

| Path                  | Schedule       | Purpose                            |
| --------------------- | -------------- | ---------------------------------- |
| `app/api/jobs/scrape` | `0 3 * * *`    | Refresh prices via scrapers (Phase 1) |
| `app/api/jobs/rank`   | `15 3 * * *`   | Pre-compute trending ranking tables |

None of these are wired up in the MVP. Add `vercel.json`:

```jsonc
{
  "crons": [
    { "path": "/api/jobs/scrape", "schedule": "0 3 * * *" }
  ]
}
```

…then implement the route handler and remember to guard it with the
`CRON_SECRET` env var that Vercel injects on every invocation.
