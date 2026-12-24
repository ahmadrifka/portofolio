# Ahmad Rifqa Nurmisuari — Portfolio

Personal portfolio built with Next.js. Deploys to GitHub Pages as a static export.

**Live:** https://ahmadrifka.github.io/portofolio/

## Local development

```bash
npm install
npm run dev
```

## AI chat (optional)

The chat runs on a server (Pinecone + LLM), so it works in `dev`/`next start` but is
automatically hidden in GitHub Pages builds (static hosting can't run the API).
To enable it locally, set the vars from `.env.local.example` in `.env`, then run
`npm run seed` to upload the knowledge base.

## Deploy to GitHub Pages

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the static
export and deploys it. One-time setup in GitHub: **Settings → Pages → Build and
deployment → Source: GitHub Actions**.

Manual rebuild: `npm run build:pages` (output in `out/`).
