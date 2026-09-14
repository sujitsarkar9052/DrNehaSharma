# CMS verification checklist (local YAML database, no external services)

Automated (`npm test`): seed integrity, YAML round-trip, CRUD semantics,
auth tokens, seed-script idempotency.
Below: interactive cases for the owner, ~10 minutes total.

## First-time setup

- [ ] Copy `.env.example` → `.env.local`, set `CMS_ADMIN_PASSWORD` and
      `CMS_SESSION_SECRET` (generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
- [ ] `npm run cms:seed` → `data/portfolio.yml` created (refuses to overwrite
      an existing file; `-- --force` rebuilds with a `.bak` backup).
- [ ] `npm run dev` → public site loads from the YAML file.

## Functional cases

- [ ] **TEST 1 — Edit biography.** `/edit` → About → edit a paragraph →
      SAVE. Same `id` in `data/portfolio.yml`, updated text. No new entries.
- [ ] **TEST 2 — Edit an award title 10×.** Same `id` every time; the
      `award` section still has 15 entries. No duplicates.
- [ ] **TEST 3 — Replace portrait 5×.** Profile keeps one record;
      `profileImageUrl` = latest `/uploads/…` file; `public/uploads/profile/`
      holds only the latest file (old ones removed).
- [ ] **TEST 4 — Add achievement.** `+ Add Award` creates exactly ONE entry
      (new UUID). Public Recognition page shows it.
- [ ] **TEST 5 — Edit that achievement.** Same UUID updated.
- [ ] **TEST 6 — Delete achievement.** Confirm dialog → entry gone from YAML
      and public page.
- [ ] **TEST 7 — Hide achievement.** Editor shows it dimmed with a Hidden
      badge; public page omits it. Show restores it.
- [ ] **TEST 8 — 100 achievements.** Add 100 awards → `git status` shows NO
      new source files; only `data/portfolio.yml` changed.
- [ ] **TEST 9 — Logged-out save.** Log out, try to re-SAVE via browser back
      button or a crafted request → "Not signed in." Nothing changes.
- [ ] **TEST 10 — Corrupt file.** Temporarily break the YAML syntax →
      public site still renders (seed fallback) and logs a clear error;
      restore the file (or `.bak`) → content returns.
- [ ] **TEST 11 — Refresh after editing.** Reload `/edit` and `/` — saved
      changes persist.
- [ ] **TEST 12 — Restart/redeploy.** Restart `next start` → content intact
      (lives in `data/portfolio.yml` + `public/uploads/`).
      NOTE: on hosting with an ephemeral filesystem (e.g. Vercel), runtime
      writes do not persist — host Node with a persistent disk (or set
      `CMS_DATA_FILE` to a mounted volume) for durable editing.

## Regression

- [ ] `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` green.
- [ ] Public pages visually identical (hero, about, affiliations, research
      bibliography count, footer).
- [ ] Public HTML contains no editor code (no `item-controls`/`em-modal`).
- [ ] Backups: keep a copy of `data/portfolio.yml` before bulk edits.
