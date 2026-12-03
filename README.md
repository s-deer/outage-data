# outage-data

DTEK power outage schedules for the Kyiv region and Kyiv city as JSON, one file per region:

| File | Page |
|---|---|
| `data/kyiv-region.json` | https://www.dtek-krem.com.ua/ua/shutdowns |
| `data/kyiv.json` | https://www.dtek-kem.com.ua/ua/shutdowns |

The format is the same as in [outage-data-ua](https://github.com/Baskerville42/outage-data-ua):
`fact` (`DisconSchedule.fact` from the page: `today`, `update`, `data`), `preset` (the weekly
template), `attention` (the text of the «Шановні клієнти!» banner) and `meta.contentHash` /
`meta.attentionHash`.

## How it works

The workflow [`fetch.yml`](.github/workflows/fetch.yml) is started by the outage-schedule
Telegram bot through `workflow_dispatch` about every 5 minutes. It opens the pages in headless
Chromium (they are behind an anti-bot challenge), extracts the schedule and commits
`data/*.json` only when the schedule or the banner changed. No images are rendered or stored,
so the repository stays small.

The page URLs are in the repository variable `REGION_SOURCES_JSON`:

```json
{"kyiv-region": "https://www.dtek-krem.com.ua/ua/shutdowns", "kyiv": "https://www.dtek-kem.com.ua/ua/shutdowns"}
```

Run it by hand: `gh workflow run fetch.yml` (optionally `-f region=kyiv`).

## Credits

`scripts/fetch_regions_playwright.mjs`, `scripts/parse_fact.js` and `templates/json/data.json`
are copied unchanged from [Baskerville42/outage-data-ua](https://github.com/Baskerville42/outage-data-ua)
(commit `e3b7e93`), MIT License, © 2025 Alexander Tartmin. The data belongs to DTEK.
