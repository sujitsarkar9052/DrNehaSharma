# Dr. Neha Sharma Portfolio

A Next.js professional portfolio for Dr. Neha Sharma, covering AI and data-science leadership, research, speaking, recognition, and contact details.

## Development

```bash
npm run dev
```

## Content management (no database needed)

All site content lives in one human-readable file: `data/portfolio.yml`.
The owner edits visually at `/edit2490` (password gate, no account system).

```bash
cp .env.example .env.local   # set CMS_ADMIN_PASSWORD + CMS_SESSION_SECRET
npm run cms:seed              # create data/portfolio.yml (safe to re-run)
npm test                      # seed + store + auth invariant tests
```

- Public: `/` (and `/about`, `/research`, …)
- Editor: `/edit2490` → sign in → click any record → SAVE updates that record
  in place (same id, never duplicated). Uploaded images land in
  `public/uploads/`; replaced files are removed once unreferenced.
- On hosting with an ephemeral filesystem, runtime edits don't persist —
  run Node with a persistent disk (or set `CMS_DATA_FILE` to a volume path)
  for durable editing.

## Quality checks

```bash
npm run lint
npm run build
```
