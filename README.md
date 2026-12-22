# itzmore.dev

Static portfolio site for Moritz Philipp Haaf, built with Astro. Milestone 1: homepage and the Laimer pressing case. Milestone 2: project index with archive and the five remaining case pages. Milestone 3: Experience, Writing, About, Impressum and privacy pages, final navigation and the CV PDF. Milestone 4: release checks and a migration plan (`../docs/2026-12-22-migration-plan.md`). Nothing is deployed.

## Requirements

- Node 26.13.1 (see `.nvmrc`, also pinned in `netlify.toml`; `engines` allows >= 22.23.4)
- Google Chrome installed locally (Playwright uses the system Chrome via `channel: 'chrome'`, no browser download)

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install pinned dependencies |
| `npm run dev` | Dev server with live reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview -- --background --host 127.0.0.1 --port 4322` | Serve `dist/` locally in the background. Stop with `npx astro preview stop` |
| `npm run check` | `astro check`: TypeScript and content schema |
| `npm run assets:excluded` | Fails if excluded imagery appears in `src/`, `public/` or `dist/` |
| `npm run validate:html` | html-validate over `dist/**/*.html` |
| `npm run links` | linkinator over `dist/`, including external links |
| `npm test` | Playwright: behaviour, navigation, layout at 360 to 1440 px, axe accessibility, CSP, no-JS, keyboard reach and visible focus, clipped text, metadata, sitemap, redirects, on all 14 pages |
| `npm run test:unit` | Schema and data tests only, no server |
| `npm run og:render` | Re-render `public/og/default.png` from `scripts/og/default.html` |
| `npm run verify` | All checks in order: check, build, assets, HTML, links, tests |
| `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npx -y lighthouse@13.9.1 http://127.0.0.1:4322/ --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new" --view` | Mobile Lighthouse against the running preview. Not a dependency; fetched by `npx` on demand |

Astro 7 runs `astro preview` as a background daemon with a lock file. The Playwright config starts its own server with `--ignore-lock` on port 4322 and reuses a running one.

## Structure

- `src/content/projects/*.md`: one file per case. `draft: true` hides the case page; the teaser still shows and links to external destinations. A published case must carry audience, contribution, finding, action, baseline, data rights, validation, limits and sources, and every source must link to a pinned commit (enforced in `src/lib/case-schema.ts`). A source in a private repository (`private: true`, used for OpticalPitch) names the commit without a URL. On the homepage a published case shows only "Read the case"; code, report and video links sit on the case page. `actionLabel` names the reader of the action (default "For the coach"); `teamEntry: true` switches the copy to "we"; `result` holds a competition result line.
- `src/pages/projects/index.astro`: `/projects/` with the six cases, category anchors (`#video`, `#tracking`, `#coaching`, `#recruitment`) and `#archive` (items in `src/data/archive.ts`).
- `src/pages/projects/[slug].astro`: one template for all case pages. Each case has one evidence figure in `src/components/figures/`, registered in the `figures` map; a published case without one fails the build.
- `src/data/charts/*.ts`: chart values, each with a source pinned to a commit and a review date. Figures read only from these files. `tests/data.spec.ts` re-states every value by hand and checks that case frontmatter cites the same commits.
- `src/data/case-images.ts` and `src/assets/cases/`: one real project output per case page (Laimer coach report page 1, Scout Report Kit demo page 1, BLINDSIDE case-study figure), unchanged from the repository at a pinned commit, rendered by `CaseImage.astro` through `astro:assets` (AVIF, WebP). No video frames. The Scout Report Kit image is re-rendered from commit `6ddfd3c` with `generate_report.py reports/example_cb.yaml data/demo_wyscout_export.xlsx --theme paper --formats png` and resized to 2400 px.
- `src/data/scout-report-anatomy.ts`: structure of the Scout Report Kit report. The demo player is fictional and no generated numbers are shown.
- `src/data/site.ts`: identity, contact, availability, CV mode and the legal details for the Impressum. `cv` is in `file` mode and points to `public/cv.pdf`; header, hero and contact links all follow it. Set it back to `{ mode: 'request', ... }` to replace the download with an email request.
- `src/data/experience.ts`: roles, education, training and languages. `highlight: true` puts a role on the homepage; `link` adds a destination (the Hawk-Eye entry links to `/#camera-to-decision`).
- `src/data/writing.ts`: writing entries with authorship and an optional related case.
- `src/pages/experience.astro`, `writing.astro`, `about.astro`, `impressum.astro`, `privacy.astro`: the Milestone 3 pages. `SiteHeader.astro` links to `/projects/`, `/experience/`, `/writing/` and `/about/` and sets `aria-current`; the footer links to Impressum and privacy.
- `src/components/`: page sections and figures. `LaimerComparison.astro` is the only interactive component and works without JavaScript. Like the other evidence figures it adds its data table only with `withTable` (case page), not on the homepage.
- `src/styles/tokens.css`: colours, type scale and spacing.

## Content rules

- Laimer figure: StatsBomb data is credited with the StatsBomb logo (`public/brand/statsbomb-logo.png`, from `img/` in the statsbomb/open-data repository), as clause 1.4 of the StatsBomb Public Data User Agreement requires. Keep it on any new figure built from StatsBomb data.

- Hawk-Eye appears as a text credit only. No photographs of any kind (`npm run assets:excluded` guards this).
- Football Body Intelligence: "we", no teammate name. Derived metrics only, never raw tracking data.
- Finalist, not winner.
- Open questions and missing assets live in `../OPEN-ITEMS.md`, outside the build.

## Release and deployment

Release checks: `npm run verify`, then Lighthouse (command above). After a deploy, `scripts/check-deploy.sh <base-url>` checks every page, the 404 status, the redirects, the security headers, the absence of the Netlify badge script and all homepage assets from outside. Redirects and headers come from `netlify.toml`, so they only pass on Netlify, not on `astro preview`. Deployment, domain switch and rollback are described in `../docs/2026-12-22-migration-plan.md` and need explicit approval. `netlify.toml` redirects the old routes `/impressum`, `/privacy` and the old CV asset URL.

## Security headers

`astro.config.mjs` emits a hashed Content Security Policy as a `<meta>` tag. Inline `style` attributes are therefore blocked, which is why bar widths are SVG attributes. Header-only rules (`frame-ancestors`) and caching live in `netlify.toml`.

## Known limitations

- After a change to `src/lib/case-schema.ts`, delete `node_modules/.astro/data-store.json` before building. Astro caches parsed entries of unchanged content files, so new schema defaults are otherwise missing from them.
- The pitch control and Body Intelligence pages show original schematics and aggregates only. No SoccerNet frames, video-derived positions or raw TRACAB data are used.
- Medium often blocks automated requests (403), so the Medium link is skipped by `npm run links`. A manual curl with a browser user agent returned 200 on 2026-12-22.
- LinkedIn answers automated requests with status 999; check the profile link by hand.
- `npm run links` also checks the `https://itzmore.dev/...` URLs (canonical, og:image, sitemap) against the live site, so it needs network access and reports links that are not deployed yet.
- `npm audit` reports moderate advisories in build-time dependencies (via astro and linkinator). The static output ships no runtime JavaScript dependencies beyond the bundled comparison script.
- Impressum and privacy text are written for Netlify hosting and have not had a legal review. The privacy text assumes the "Powered by Netlify" badge is switched off (Project configuration > General > Powered by Netlify badge). On the free plan this is only possible for teams created before 2026-10-30. With the badge on, the CSP blocks its script, every page logs two console errors and the privacy text would need a sentence on local storage.
- `public/cv.pdf` is supplied by Moritz and contains his phone number and portrait by choice. The site itself shows no phone number (`tests/pages.spec.ts`).
