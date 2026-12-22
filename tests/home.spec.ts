import { test, expect } from '@playwright/test';

test.describe('homepage', () => {
  test('first screen at 390 px shows role, location, CV and a way to the work', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const inView = async (sel: string) => {
      const box = await page.locator(sel).first().boundingBox();
      expect(box, sel).not.toBeNull();
      expect(box!.y + box!.height, sel).toBeLessThanOrEqual(844);
    };
    await expect(page.locator('.hero .kicker')).toContainText('Football Data Scientist');
    await expect(page.locator('.hero .kicker')).toContainText('Vienna');
    await inView('.hero .kicker');
    await inView('[data-cv-link="nav"]');
    await inView('.hero a[href="#projects"]');
  });

  test('CV access appears in navigation, hero and contact with one destination', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('[data-cv-link]');
    await expect(links).toHaveCount(3);
    const hrefs = await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(1);
    await expect(page.locator('header [data-cv-link]')).toHaveCount(1);
    await expect(page.locator('#home [data-cv-link]')).toHaveCount(1);
    await expect(page.locator('#contact [data-cv-link]')).toHaveCount(1);
  });

  test('six distinct flagship projects', async ({ page }) => {
    await page.goto('/');
    const titles = await page.locator('#projects h3').allTextContents();
    expect(titles).toHaveLength(6);
    expect(new Set(titles).size).toBe(6);
  });

  test('homepage teasers link only to their case pages', async ({ page }) => {
    await page.goto('/');
    // Code, report and video links live on the case pages; the homepage keeps one link per published case.
    // Data credits inside the figures (StatsBomb, SkillCorner source) stay; only the link rows are reduced.
    const external = page.locator('#projects .link-row a[href^="http"], #recognition .link-row a[href^="http"]');
    await expect(external).toHaveCount(0);
    await expect(page.locator('#home .highlights li')).toHaveCount(3);
  });

  test('legacy anchors exist', async ({ page }) => {
    await page.goto('/');
    for (const id of ['home', 'projects', 'about', 'skills', 'contact', 'camera-to-decision', 'experience', 'writing', 'recognition']) {
      await expect(page.locator(`#${id}`), id).toHaveCount(1);
    }
  });

  test('AWS feature states finalist status and names no teammate', async ({ page }) => {
    await page.goto('/');
    const feature = page.locator('#recognition');
    await expect(feature).toContainText('Finalist, not winner');
    await expect(feature.locator('a[href="/projects/body-intelligence/"]')).toHaveCount(1);
    await expect(feature).not.toContainText('Naly');
    await expect(feature.locator('a[href*="linkedin.com"]')).toHaveCount(1);
    await expect(feature.locator('iframe, video')).toHaveCount(0);
  });

  test('camera to decision is labelled illustrative and decorative SVGs are hidden', async ({ page }) => {
    await page.goto('/');
    const fig = page.locator('#camera-to-decision');
    await expect(fig.locator('figcaption')).toContainText('Illustrative corner with invented positions');
    const svgs = fig.locator('svg');
    await expect(svgs).toHaveCount(3);
    for (const svg of await svgs.all()) await expect(svg).toHaveAttribute('aria-hidden', 'true');
    await expect(fig.locator('h3')).toHaveCount(3);
  });

  for (const path of ['/', '/projects/', '/projects/laimer/', '/projects/body-intelligence/', '/projects/pitch-control/', '/projects/blindside/', '/projects/scouting/', '/projects/opticalpitch/', '/experience/', '/writing/', '/about/', '/impressum/', '/privacy/']) {
    test(`no console errors or CSP violations on ${path}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });
  }

  test('no requests leave the site', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1')) external.push(r.url()); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
  });
});
