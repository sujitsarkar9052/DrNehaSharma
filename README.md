# Dr. Neha Sharma Portfolio

A Next.js professional portfolio for Dr. Neha Sharma, covering AI and data-science leadership, research, speaking, recognition, and contact details.

## Development

```bash
npm run dev
```

## Portfolio content

Locally, site content lives in `data/portfolio.yml`. Existing Vercel deployments
can continue to read previously saved content and images from their private Blob store.
There is no browser-based editor or login.

```bash
cp .env.example .env.local   # configure content storage and contact email as needed
npm run cms:seed              # create data/portfolio.yml (safe to re-run)
npm test                      # content store and security tests
```

- Public: `/` (and `/about`, `/research`, …)
- Locally, content is stored in `data/portfolio.yml` and uploads in
  `data/uploads/` (or paths configured with `CMS_DATA_FILE` and `CMS_UPLOADS_DIR`).

### Vercel production setup

To retain content saved by an earlier deployment:

1. In the Vercel project **Storage** tab, create and connect a **private Blob**
   store to **Production**. OIDC supplies `BLOB_STORE_ID` and
   `VERCEL_OIDC_TOKEN`; alternatively connect a `BLOB_READ_WRITE_TOKEN`.
   Keep these credentials server-only. Blob usage may incur charges.
2. Set the project's Node.js version to 22 or later, then deploy this code.
3. Verify that the public pages and previously uploaded images load after deployment.

If no Blob content exists, the site reads the bundled `data/portfolio.yml` (or
the seed if the file is absent). Existing Blob content is not replaced on deploy.
If migrating from another host, copy its latest YAML into `data/portfolio.yml`
before deploying. Upload each existing file to the corresponding Blob
pathname `cms/uploads/<collection>/<filename>` before deploying, preserving
the filenames referenced by the YAML. For example:

```bash
vercel blob put data/uploads/profile/example.png --access private --pathname cms/uploads/profile/example.png
```

Use a separate private store for Preview/Development. Previously uploaded Blob
images are retained; review and clean unreferenced objects manually.

## Quality checks

```bash
npm run lint
npm run build
npm run test:public
```
