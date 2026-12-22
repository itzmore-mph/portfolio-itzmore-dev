# itzmore.dev

Static portfolio site for Moritz Philipp Haaf, built with Astro: homepage, project index, six case pages, About, Experience, Writing, Impressum and privacy. The live site runs on Netlify from the production branch (`../docs/2026-12-22-migration-plan.md`). The branch `redesign/football-analytics-portfolio` holds the football analytics redesign and is not deployed.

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

**Content**

- `src/content/projects/*.md`: one file per case. `order` sets the position in the index; the homepage names its four selected cases in `SelectedWork.astro`. `teaser` (25 to 45 words) is the summary on the homepage, the index and the case. `keyFindings` (2 or 3) open the case, the first one also appears in the index. `tags` holds at most 3. `draft: true` hides a case page. A published case must carry audience, contribution, finding, action, baseline, data rights, validation, limits and sources, and every source must link to a pinned commit (enforced in `src/lib/case-schema.ts`). A source in a private repository (`private: true`, used for OpticalPitch) names the commit without a URL. `teamEntry: true` switches the copy to "we".
- `src/data/site.ts`: identity, homepage copy, contact, CV mode and the legal details for the Impressum. `cv` is in `file` mode and points to `public/cv.pdf`; all CV links follow it. `{ mode: 'request', ... }` replaces the download with an email request.
- `src/data/experience.ts`, `writing.ts`, `archive.ts`: roles and education, writing entries with authorship, earlier projects.
- `src/data/photos.ts`: photos of Moritz and the AWS Cup. The homepage uses the finalist photo, the About page the portrait, the Body Intelligence case the event photo. Files in `src/assets/aws-cup/` are cropped, in sRGB and without metadata.

**Pages and components**

- `src/pages/index.astro`: hero, selected work, OpticalPitch, about, writing, contact.
- `src/pages/projects/[slug].astro`: one template for all cases. The `views` map sets background and layout per case; the page fails to build for a published case without a view.
- `src/components/figures/`: figures. `PlayerControls.astro` is the shared play, replay and scrub bar; `src/lib/viz/` holds the drawing code. Every figure renders a complete still image without JavaScript, starts only in view and stays paused with reduced motion.
- `src/styles/tokens.css`: colours, type scale and spacing, with one set of data colours per background. Fonts are Geist and IBM Plex Mono, self-hosted.

**Data**

- `src/data/charts/*.ts`: published values, each with a source pinned to a commit and a review date. `tests/data.spec.ts` re-states every value by hand and checks that case frontmatter cites the same commits.
- `src/data/viz/*.json`: positions, surfaces and distributions behind the interactive figures, written by `scripts/data/*.py` from the project repositories. The site build never runs these scripts. `tests/viz.spec.ts` checks the files against the published values.

| Figure | File | What it shows | Source and terms |
| --- | --- | --- | --- |
| Hero, BLINDSIDE | `blindside-*.json` | Real tracking and pose data of two presses. The 200° field is an assumption | SkillCorner open data |
| Pitch control | `pitch-control-error.json` | Published error map of the thesis: mean absolute gap between control from video and from annotated positions, 639 frames of 21 set pieces | `spatial_pc_error.parquet` in soccernet-setpiece-vision, academic, non-commercial use |
| Laimer | `laimer-cohort.json` | Rates of 55 midfielders, locations of 61 pressures | Hudl StatsBomb Open Data |
| Body Intelligence | `head-scan.json` | One player's head turn, as an example of the method. Not from the competition data | SkillCorner open data |
| OpticalPitch | `opticalpitch-stages.json` | Unsmoothed pipeline output for one free kick, no video frames | SoccerTrack v2, CC BY 4.0 |

- `src/data/case-images.ts` and `src/assets/cases/`: one real project output each for Laimer, Scout Report Kit and BLINDSIDE, unchanged from the repository at a pinned commit. No video frames.
- `src/data/scout-report-anatomy.ts`: structure of the Scout Report Kit report. The demo player is fictional and no generated numbers are shown.
- `d3-contour` turns the error map into contour bands during the build. It is not shipped to the browser.

## Content rules

- Laimer figure: StatsBomb data is credited with the StatsBomb logo (`public/brand/statsbomb-logo.png`, from `img/` in the statsbomb/open-data repository), as clause 1.4 of the StatsBomb Public Data User Agreement requires. Keep it on any new figure built from StatsBomb data.

- Hawk-Eye appears as a text credit only. No photographs of any kind (`npm run assets:excluded` guards this).
- Football Body Intelligence: "we", no teammate name. Derived metrics only, never raw tracking data.
- The AWS World Sports Innovation Cup result is always "finalist".
- Head orientation is never called gaze, and an assumed visual field is named as an assumption.
- AWI and PQI are always called experimental.
- Open questions and missing assets live in `../OPEN-ITEMS.md`, outside the build.

## Release and deployment

Release checks: `npm run verify`, then Lighthouse (command above). After a deploy, `scripts/check-deploy.sh <base-url>` checks every page, the 404 status, the redirects, the security headers, the absence of the Netlify badge script and all homepage assets from outside. Redirects and headers come from `netlify.toml`, so they only pass on Netlify, not on `astro preview`. Deployment, domain switch and rollback are described in `../docs/2026-12-22-migration-plan.md` and need explicit approval. `netlify.toml` redirects the old routes `/impressum`, `/privacy` and the old CV asset URL.

## Security headers

`astro.config.mjs` emits a hashed Content Security Policy as a `<meta>` tag. Inline `style` attributes are therefore blocked, which is why sizes and positions in figures are SVG attributes or set by script. Header-only rules (`frame-ancestors`) and caching live in `netlify.toml`.

## Known limitations

- After a change to `src/lib/case-schema.ts`, delete `node_modules/.astro/data-store.json` before building. Astro caches parsed entries of unchanged content files, so new schema defaults are otherwise missing from them.
- No SoccerNet frames, SoccerNet player positions or TRACAB data are used. The pitch control figure uses only the error map that is already public in the thesis repository.
- Playback is sampled at the source rate (25, 10 or 6.25 frames a second) and interpolated between samples. The sequences are examples, not typical cases.
- Medium often blocks automated requests (403), so the Medium link is skipped by `npm run links`. A manual curl with a browser user agent returned 200 on 2026-12-22.
- LinkedIn answers automated requests with status 999; check the profile link by hand.
- `npm run links` also checks the `https://itzmore.dev/...` URLs (canonical, og:image, sitemap) against the live site, so it needs network access and reports links that are not deployed yet.
- `npm audit` reports moderate advisories in build-time dependencies (via astro and linkinator). The static output ships no runtime JavaScript dependencies; all scripts are in this repository.
- Impressum and privacy text are written for Netlify hosting and have not had a legal review. The privacy text assumes the "Powered by Netlify" badge is switched off (Project configuration > General > Powered by Netlify badge). On the free plan this is only possible for teams created before 2026-10-30. With the badge on, the CSP blocks its script, every page logs two console errors and the privacy text would need a sentence on local storage.
- `public/cv.pdf` is supplied by Moritz and contains his phone number and portrait by choice. The site itself shows no phone number (`tests/pages.spec.ts`).
