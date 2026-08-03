# Markdown Studio

Professional Markdown → PDF document builder.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — development server (Turbopack)
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript
- `npm run format` — Prettier

## Features

- Split Markdown editor + live preview (preview === PDF)
- Server-side Puppeteer PDF export (A4 / Letter / Legal)
- 21 professional themes
- GFM, math, Mermaid, footnotes, callouts, tables, task lists
- Autosave, version history, command palette, brand kit
- Export PDF / HTML / Markdown / Print

## Vercel deploy

PDF export on Vercel downloads Chromium at runtime (`@sparticuz/chromium-min`).
Cold starts can take a bit longer the first time.

Optional: set `CHROMIUM_PACK_URL` to your own hosted pack for faster downloads.

### Ads (optional)

Set these env vars to enable Google AdSense in the sidebar:

- `NEXT_PUBLIC_ADSENSE_CLIENT` — e.g. `ca-pub-xxxxxxxx`
- `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR` — your ad unit slot ID

Without them, a sponsor placeholder is shown.

### SEO

Set `NEXT_PUBLIC_SITE_URL` to your production URL (e.g. `https://your-domain.com`)
so sitemap, Open Graph, and canonical URLs are correct.

## Stack

Next.js 15 · React 19 · TypeScript · Tailwind · shadcn/ui · CodeMirror · Puppeteer · Zustand
