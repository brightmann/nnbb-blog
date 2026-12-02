# nnbb-blog

Blog of brite, generated with [nnbb](https://github.com/brightmann/nnbb) (next-notion-blog-builder): Next.js 13 static export + Notion as CMS, deployed on Cloudflare Pages.

Live: https://nnbb-lyb.pages.dev

## Content (Notion)

Posts live in the "nnbb" page in Notion (shared to anyone with the link; the renderer reads it that way) with three databases:

- Articles → /blog (properties: title, slug, published date, tags, summary)
- Journal → /journal (title, slug, date, tags)
- Resources → /resources (title, uri, tags, type)

To post: add a row in Articles or Journal with a slug and published date, then redeploy (push to main or run the workflow).

## Environment variables

Required at build time (stored as GitHub Actions secrets; locally in `.env.local`):

- `NOTION_API_INTEGRATION_SECRET` – Notion internal integration token (integration "nnbb", connected to the nnbb page)
- `BLOG_DB_ID`, `JOURNAL_DB_ID`, `RESOURCES_DB_ID` – Notion database IDs

## Build

```
yarn install
yarn build   # static export to out/
```

## Deploy

Push to `main` triggers .github/workflows/deploy.yml: build, then `wrangler pages deploy` to the Cloudflare Pages project `nnbb` (direct-upload project; deploys via `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` secrets). Manual: `npx wrangler@3 pages deploy out --project-name nnbb --branch main`.

Note: the journal database must contain at least one entry or the static export fails (Next 13.5 quirk).
