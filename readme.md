# Liamy — Soft Scandinavian Clinical build

A polished, static, single-file-per-surface rebuild of the Liamy webapp.
Seven self-contained HTML files, shared aesthetic, zero build step, ready to drag onto Netlify.

```
dist/
├── index.html              ← portal landing
├── onboarding.html         ← patient · 6-step listen-first flow
├── dashboard.html          ← patient · daily home
├── clinician.html          ← clinician · 3-phase visit workflow
├── doctor-onboarding.html  ← clinician · 5-step sign-on
├── regulatory.html         ← internal · MDCG 2019-11 pathway
├── inventory.html          ← internal · 21 entities + triangle
├── ux-mechanics.html       ← internal · 24-screen cognitive-load map
├── photos/                 ← patient & clinician headshots
├── netlify.toml            ← deploy config (headers + pretty URLs)
├── _redirects              ← pretty-URL fallback
└── README.md               ← this file
```

## Design system at a glance

- **Aesthetic** — Soft Scandinavian clinical. Porcelain whites, muted moss, faint lavender.
  Editorial restraint, generous whitespace, hairline rules.
- **Type** — *Fraunces* (variable display serif, optical sizing, italic capable) ·
  *DM Sans* (calm humanist body) · *JetBrains Mono* (data and labels).
- **Palette** — `--porcelain` / `--mist` / `--linen` base · `--moss` (good, settled) ·
  `--lavender` (AI voice, thinking) · `--clay` (warmth, watch) · `--amber` (pending) ·
  `--signal` (escalation, only when needed).
- **Loaded from CDN** — Google Fonts only. No JS framework, no build step, no node_modules.

## Run locally

Any static server will do. Two zero-install options:

```bash
# Python
cd dist
python3 -m http.server 8000
# open http://localhost:8000

# or Node
npx serve dist
```

## Deploy to Netlify

### Option A — drag and drop (fastest)

1. Open <https://app.netlify.com/drop>
2. Drag the entire `dist/` folder onto the page.
3. Done. Netlify gives you a `*.netlify.app` URL within ~10 seconds.

### Option B — Netlify CLI

```bash
npm i -g netlify-cli
cd dist
netlify deploy --dir=. --prod
```

Follow the prompts to log in and create/select a site. The included `netlify.toml`
sets sensible security headers, immutable caching for `/photos/*`, and pretty-URL
redirects so `/dashboard` works alongside `/dashboard.html`.

### Option C — Git-connected (recommended for ongoing work)

1. Push `dist/` (or the parent repo) to GitHub.
2. In Netlify: **Add new site → Import from Git → pick the repo**.
3. **Publish directory:** `dist`
4. **Build command:** *(leave empty — no build step needed)*.

## What lives where

| Surface              | Route               | Built for                                   |
| -------------------- | ------------------- | ------------------------------------------- |
| Portal               | `/`                 | Anyone arriving fresh — pitch + nav         |
| Onboarding           | `/onboarding`       | Patient · first 30 min after sign-up        |
| Dashboard            | `/dashboard`        | Patient · daily home                        |
| Clinician            | `/clinician`        | Clinician · pre / intra / post-visit        |
| Doctor sign-on       | `/doctor-onboarding`| Clinician · credentials → panel preview     |
| Regulatory pathway   | `/regulatory`       | Internal · MDR Rule 11 decision surface     |
| Entity inventory     | `/inventory`        | Internal · 21 nodes × surfaces × triangle   |
| UX mechanics         | `/ux-mechanics`     | Internal · 24-screen cognitive-load map     |

## Data

All numeric values (scores, weights, escalation tiers, panel cadences, regulatory
classifications) are pre-seeded from the source artifacts in
`../project/data-*.js`. They are **demo data** — synthetic patients, not for
clinical use. Every surface carries a visible demo-data badge.

## Browser support

- Chromium 111+, Safari 16.4+, Firefox 113+ (uses `oklch()` color, `backdrop-filter`,
  CSS Grid subgrid-friendly layouts, variable fonts).
- No transpilation. No polyfills.

## Changing the palette

Every file declares the design tokens at the top of its `<style>` block. To re-skin:

1. Grep for `--porcelain` across `*.html` — change the value once per file (or use
   a sed pass if you trust regex).
2. Same for `--moss`, `--lavender`, `--clay`, `--ink`.

The intentional duplication is the cost of keeping each surface single-file and
zero-build. If you'd rather extract a shared `tokens.css`, every file's `:root`
block is interchangeable.

---

© 2026 Liamy · *Everyday better.* · Stockholm · Lisbon · Brooklyn
Demo data · synthetic patients · not for clinical use.
