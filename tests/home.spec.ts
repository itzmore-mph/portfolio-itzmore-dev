import { test, expect } from '@playwright/test';

test.describe('homepage', () => {
  test('first screen at 390 px shows name, role, city, both actions and the start of the figure', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
    await expect(page.locator('#home h1')).toHaveText('Football Data Scientist');
    await expect(page.locator('#home .who')).toHaveText('Moritz Philipp Haaf · Vienna, Austria');
    for (const sel of ['#home h1', '#home [data-cv-link]', '#home a[href="#projects"]']) {
      const b = await box(sel);
      expect(b.y + b.height, sel).toBeLessThanOrEqual(844);
    }
    // The figure follows the text and a good part of it is visible without scrolling.
    const stage = await box('#home .stage');
    expect(stage.y).toBeGreaterThan((await box('#home .actions')).y);
    expect(stage.y).toBeLessThan(844 / 2 + 60);
  });

  test('CV access appears in navigation, hero, about and contact with one destination', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page.locator('[data-cv-link]').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(1);
    // The header holds two links, one for the wide navigation and one for the menu. Only one is ever shown.
    await expect(page.locator('header [data-cv-link]:visible')).toHaveCount(1);
    for (const id of ['home', 'about', 'contact']) await expect(page.locator(`#${id} [data-cv-link]`), id).toHaveCount(1);
  });

  test('all six projects in the agreed order, each with a figure and one case link in view', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#projects article');
    await expect(cards.locator('h3')).toHaveText(['BLINDSIDE', 'Pitch Control from Broadcast Video', 'Konrad Laimer Pressing Analysis', 'Football Body Intelligence', 'OpticalPitch', 'Scout Report Kit']);
    for (const card of await cards.all()) {
      await expect(card.locator('figure')).toHaveCount(1);
      await expect(card.getByText('View case study')).toBeVisible();
      const words = (await card.locator('.teaser').innerText()).split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(25);
      expect(words).toBeLessThanOrEqual(45);
    }
  });

  test('homepage links to code and reports only through the case pages', async ({ page }) => {
    await page.goto('/');
    // Data credits inside the figures stay external; the project text itself links to the case only.
    await expect(page.locator('#projects .text a[href^="http"], #projects .earlier a[href^="http"]')).toHaveCount(0);
  });

  test('OpticalPitch is shown as experimental work in progress', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#building');
    await expect(s).toContainText('Experimental');
    await expect(s).toContainText('no validated result yet');
    await expect(s).toContainText('Players are removed from the picture');
    await expect(s.getByText('View case study')).toHaveAttribute('href', '/projects/opticalpitch/');
  });

  test('legacy anchors exist', async ({ page }) => {
    await page.goto('/');
    for (const id of ['home', 'projects', 'about', 'skills', 'contact', 'camera-to-decision', 'experience', 'writing', 'recognition']) {
      await expect(page.locator(`#${id}`), id).toHaveCount(1);
    }
  });

  test('the AWS entry is described as a finalist, names no teammate and embeds nothing', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#recognition')).toContainText('reached the final');
    await expect(page.locator('#about')).toContainText('Finalist');
    await expect(page.locator('main')).not.toContainText('Naly');
    await expect(page.locator('main')).not.toContainText(/\b(winner|won the (cup|final|competition|challenge|award))\b/i);
    await expect(page.locator('iframe, video')).toHaveCount(0);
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
