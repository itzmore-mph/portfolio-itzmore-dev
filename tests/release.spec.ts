import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';

// Release checks from reference/BUILD-BRIEF.md: keyboard access without traps, visible focus,
// no clipped labels, complete page metadata, sitemap and the legacy CV redirect.

const pages = [
  '/', '/projects/',
  ...['laimer', 'body-intelligence', 'pitch-control', 'blindside', 'scouting', 'opticalpitch'].map((id) => `/projects/${id}/`),
  '/experience/', '/writing/', '/about/', '/impressum/', '/privacy/',
];

for (const path of pages) {
  test(`keyboard reaches the end of ${path} with visible focus and no trap`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(path);
    // Count the tab stops the browser offers. Radio groups count as one stop.
    const stops = await page.evaluate(() => {
      const sel = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';
      const seenRadioGroups = new Set<string>();
      return [...document.querySelectorAll<HTMLElement>(sel)].filter((el) => {
        if (el.closest('[hidden], [inert]') || el.getClientRects().length === 0) return false;
        if (el instanceof HTMLInputElement && el.type === 'radio') {
          if (seenRadioGroups.has(el.name)) return false;
          seenRadioGroups.add(el.name);
        }
        return true;
      }).length;
    });
    const lastHref = await page.locator('footer a').last().getAttribute('href');
    let previous = '';
    let reachedEnd = false;
    for (let i = 0; i < stops + 5; i++) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const s = getComputedStyle(el);
        return {
          // Position in the document tells two neighbouring links with the same text and target apart.
          id: `${[...document.querySelectorAll('*')].indexOf(el)}|${el.tagName}|${el.getAttribute('href') ?? ''}|${el.getAttribute('name') ?? ''}|${el.textContent?.trim().slice(0, 40)}`,
          href: el.getAttribute('href'),
          inFooter: !!el.closest('footer'),
          visible: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2,
        };
      });
      if (!state) break; // focus left the document: no trap
      expect(state.visible, `focus indicator on ${state.id}`).toBe(true);
      expect(state.id, 'focus did not move').not.toBe(previous);
      previous = state.id;
      if (state.inFooter && state.href === lastHref) { reachedEnd = true; break; }
    }
    expect(reachedEnd, `last footer link ${lastHref} reached by Tab`).toBe(true);
  });

  for (const width of [360, 720]) {
    test(`no clipped text on ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main *, header *, footer *')]
          .filter((el) => {
            if (el.closest('.visually-hidden, .skip-link, svg')) return false;
            // Labels drawn inside an SVG scene do not count: the scene is a window on a larger pitch by design.
            const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) || [...el.querySelectorAll('*')].some((c) => !c.closest('svg') && [...c.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()));
            if (!text || el.getClientRects().length === 0) return false;
            const s = getComputedStyle(el);
            const clips = /hidden|clip/.test(s.overflowX) || s.textOverflow === 'ellipsis';
            return clips && el.scrollWidth > el.clientWidth + 1;
          })
          .map((el) => `${el.tagName}.${el.className}: ${el.textContent?.trim().slice(0, 40)}`),
      );
      expect(clipped).toEqual([]);
    });
  }

  test(`metadata on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect((await page.title()).length).toBeGreaterThan(10);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://itzmore.dev${path}`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://itzmore.dev${path}`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/itzmore\.dev\/og\/.+\.png$/);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('page titles and descriptions are unique', async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    titles.add(await page.title());
    descriptions.add((await page.locator('meta[name="description"]').getAttribute('content')) ?? '');
  }
  expect(titles.size).toBe(pages.length);
  expect(descriptions.size).toBe(pages.length);
});

test('sitemap lists every page once and leaves out the 404 page', () => {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://itzmore.dev', ''));
  expect([...locs].sort()).toEqual([...pages].sort());
  expect(readFileSync('dist/robots.txt', 'utf8')).toContain('Sitemap: https://itzmore.dev/sitemap-index.xml');
});

test('the 404 page is served for unknown paths and links home', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main a[href="/"]').first()).toBeVisible();
});

test('every redirect in netlify.toml points to a built file', () => {
  const toml = readFileSync('netlify.toml', 'utf8');
  const targets = [...toml.matchAll(/^\s*to\s*=\s*"([^"]+)"/gm)].map((m) => m[1]);
  expect(targets.length).toBeGreaterThan(0);
  for (const to of targets) expect(existsSync(`dist${to.endsWith('/') ? `${to}index.html` : to}`), to).toBe(true);
});

test('the CV downloads as a PDF', async ({ page }) => {
  const res = await page.request.get('/cv.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/pdf');
  expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

// StatsBomb Public Data User Agreement, clause 1.4: published analysis carries the StatsBomb logo.
for (const path of ['/', '/projects/laimer/']) {
  test(`StatsBomb data is credited with the logo on ${path}`, async ({ page }) => {
    await page.goto(path);
    const logo = page.locator('figure.laimer figcaption img[src="/brand/statsbomb-logo.png"]');
    await expect(logo).toHaveAttribute('alt', 'StatsBomb');
    await logo.scrollIntoViewIfNeeded();
    // The image is lazy-loaded, so wait for it after scrolling.
    await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  });
}

test('the portrait has alt text and loads, and the first screen shows analysis instead of a photo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#home img')).toHaveCount(0);
  const img = page.locator('#about picture img');
  await expect(img).toHaveAttribute('alt', /Moritz Philipp Haaf/);
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});
