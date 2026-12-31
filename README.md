# Ayush Ghosh — Portfolio

Personal portfolio for Ayush Ghosh, AI Product Manager.
Written as React components, built by Vite into a small set of static HTML pages, deployed
to GitHub Pages. The published page ships no React: about 26 kB of HTML (gzip)
with its CSS and JS inline, two subset fonts and the images.

Live: <https://ghosh-ayush.github.io>

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173  (hot reload)
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload on :5173 |
| `npm run build` | Production bundle into `dist/`, then prerenders the HTML |
| `npm run deploy` | `build`, then copies `dist/` over the repo root (what Pages serves) |
| `npm run preview` | Serves the built `dist/` on :4173 — this is exactly what deploys |
| `npm run optimize:images` | Re-encodes `public/assets/images` (run after adding a logo) |

Always sanity-check with `npm run preview` rather than `npm run dev` before
pushing: only the preview reflects minification and the prerendered markup.

## Project layout

```
app/index.html              SOURCE entry: <head> metadata + #root mount point
index.html                  BUILT output, committed. Do not edit by hand.
portfolio-data.json         Profile content. Edit this, not the components.
content/notes/*.md          Notes, one Markdown file each -> /notes/<file name>/
content/work/*.md           Case studies, one file each -> /work/<file name>/
notes/ work/ background/    BUILT output, committed. Do not edit by hand.
src/
  App.jsx                   Every page as presentational components (no hooks); `pages` lists the URLs
  content.js                Loads the Markdown in content/
  behaviors.js              All runtime JavaScript: theme, reveals, carousel, analytics
  main.jsx                  Browser entry: styles + behaviors (mounts React in dev only)
  entry-server.jsx          Build-time entry used by the prerenderer
  styles.css                Global stylesheet
scripts/
  prerender.mjs             Renders App to static HTML, inlines CSS/JS, subsets fonts,
                            writes JSON-LD, llms.txt and sitemap.xml
  publish-root.mjs          Copies dist/ over the repo root for Pages
  make-og-card.mjs          Regenerates the 1200x630 social preview image
  optimize-images.mjs       Resizes / re-encodes images
public/                     Copied verbatim to the site root
  assets/images/            Logos, headshot, project shots, og-card.png
  robots.txt, 404.html, favicon.svg   (sitemap.xml and llms.txt are generated)
.github/workflows/deploy.yml  Builds and publishes to GitHub Pages on push to master
```

## How it renders

`portfolio-data.json` is imported at build time, not fetched at runtime, so:

- there is no loading spinner and no data round trip;
- the same component tree can be rendered to HTML during the build.

`npm run build` runs Vite, then `scripts/prerender.mjs` renders `PortfolioApp`
with `renderToString` and injects the result into `dist/index.html`. The production
site ships **no React**: `src/App.jsx` is purely presentational, and the only
runtime code is `src/behaviors.js` (theme toggle, scroll reveals, carousel and
analytics events, about 1.6 kB gzipped).
The same script inlines the stylesheet and script into `index.html`, so the first
response is enough to paint the page (no separate CSS or JS request). It also
generates the JSON-LD structured data, `llms.txt` (a plain
Markdown profile for AI assistants) and `sitemap.xml` from `portfolio-data.json`. Crawlers and social scrapers
(LinkedIn, Slack, X) see real content without executing JavaScript.

Because of this, **components in `src/App.jsx` never run in the browser**. Do
not add hooks, state or event handlers there: they are silently dropped from
the published page. Anything interactive goes in `src/behaviors.js`, attached to
the markup through a `data-` attribute, and layout that depends on screen size
goes in CSS.

### What keeps it fast

These are easy to undo by accident, so they are written down:

- **Only the first screen is rendered before first paint.** Sections below the
  hero use `content-visibility: auto`; `behaviors.js` renders them one at a time
  when the browser is idle. Without JavaScript the page renders in full.
- **Fonts are subset at build time** to the characters the page uses (plus all
  of ASCII), which takes them from 70 kB to 48 kB. New characters in
  `portfolio-data.json` are picked up automatically on the next build.
- **Nothing animates on the main thread while the page is idle.** The three
  looping hero animations use `transform` / `opacity` only. Avoid looping
  animations of `background-position`, `box-shadow`, `filter` and the like.
- **Every image has `width` and `height`**, so nothing shifts as images load,
  and everything below the hero is `loading="lazy"`.
- **Content is never hidden without JavaScript.** Scroll reveals only apply
  under `html.js`, which the head script sets when it knows they can run.

## Adding a note or case study

Add a Markdown file to `content/notes/` and push to `master`. The file name becomes
the address, and the home page, notes page, sitemap and `llms.txt` pick it up.

```
---
title: The title
date: 2027-01-15
topic: AI strategy
summary: One sentence for the list and the link preview.
---
The text, in Markdown. Use ## for headings.
```

Case studies in `content/work/` work the same way; copy an existing one for its fields.

## Editing content

Everything else lives in `portfolio-data.json`:

| Key | Notes |
|---|---|
| `personal` | Name, `title` (browser title, structured data, OG card), `heroTitle` (shown in the hero), `headline` + `summary`, location, email, calendly |
| `social` | Hero and footer icon links |
| `experience` | Timeline entries. `description` accepts inline HTML for `<strong>` labels. |
| `projects` | Omit `image` to get a gradient title tile; omit `link` to hide the CTA. |
| `skills` | `nontechnical` / `technical`, each a list of categories with `items` |
| `education` | `degrees` and `certifications` |
| `testimonials` | LinkedIn recommendations; `featured: true` also shows one on the home page |
| `results` | The outcomes table under the hero |
| `perspectives` | Short stances shown on the notes page |
| `why`, `coreSkills` | The personal section and main skills on the home page |
| `faq` | Quick answers; also emitted as FAQPage structured data and into `llms.txt` |

Changing `personal.name`, `heroTitle`, `headline` or `headlineMark` also changes
the OG card. Run `node scripts/make-og-card.mjs` afterwards to regenerate it.

### Changing the colours

Every colour on the page is a token in the two blocks at the top of
`src/styles.css` (`:root` for light, `:root[data-theme='dark']` for dark). Nothing
else in the stylesheet names a colour, so a new palette is a change to those two
blocks. Three small files repeat a few of the values and need the same edit:

- `app/index.html`: the two `theme-color` tags (the page background in each theme)
- `public/404.html`: background, text and button colour
- `public/favicon.svg`: tile and letters

Then run `node scripts/make-og-card.mjs`. It reads the tokens from the
stylesheet and redraws the link-preview image and the iOS icon to match.

The chart on the Experience section tells three things apart by colour alone
(`--seg-eng`, `--accent`, `--mark`), so keep those three clearly different, and
keep text at 4.5:1 or better against its background in both themes.

### The résumé is hidden for now

To do: update the résumé, then bring it back. Save the new file as
`public/documents/resume.pdf` and set `personal.resume` to `/documents/resume.pdf`.
While `personal.resume` is empty, no résumé link appears anywhere on the site.

### Adding an image

1. Drop the file in `public/assets/images/`.
2. `npm run optimize:images`.
3. Reference it as `/assets/images/<name>.webp` in `portfolio-data.json`
   (the optimizer prints any renames).

## Deployment

GitHub Pages for this repo is set to **Source = "Deploy from a branch" (master, root)**,
so the repo root *is* the published site. That is why the layout looks unusual:

- `app/index.html` is the source entry Vite builds from
- `index.html` at the root is **build output** and is committed
- `assets/`, `documents/`, `favicon.svg`, `404.html`, `robots.txt`, `sitemap.xml`,
  `llms.txt` at the root are likewise build output

Pushing to `master` runs `.github/workflows/deploy.yml`, which rebuilds and commits
the refreshed output for you, so editing `portfolio-data.json` and pushing is enough.
To publish by hand instead:

```bash
npm run deploy
git add -A && git commit -m "rebuild" && git push
```

Never hand-edit the root `index.html`, `notes/`, `work/` or `background/` — the next build overwrites it. Edit
`app/index.html` (metadata) or `src/App.jsx` (markup).

### Preferred setup, if you ever switch

Committing build output is a workaround for branch-based Pages. If you set
**Settings → Pages → Source = "GitHub Actions"**, you can delete the committed
root output, restore `index.html` as the source entry, drop `app/` and
`publish-root.mjs`, and let the workflow publish `dist/` directly. Cleaner history,
no duplicated assets in git.

## Analytics

Google Analytics 4, ID `G-V4F5XVFQY8`, configured in `app/index.html` and loaded
after the page has finished loading. Events, sent from `src/behaviors.js`: page
view, `view_section` (once per section), `outbound_click`, `theme_toggle`, and a
named event for each call to action (`book_call_hero`, `book_call_header`,
`book_call_footer`, `email_hero`, `email_footer`, `resume_download`,
`social_<network>`, `project_<id>`). To track a new link, add
`data-track="event_name"` to it.
