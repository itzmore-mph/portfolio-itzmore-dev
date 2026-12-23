import { test, expect } from '@playwright/test';

// 720 px approximates 1440 px at 200% zoom.
const widths = [360, 390, 720, 768, 1024, 1280, 1440];

const casePaths = ['laimer', 'body-intelligence', 'pitch-control', 'blindside', 'scouting', 'opticalpitch'].map((id) => `/projects/${id}/`);

const pagePaths = ['/experience/', '/writing/', '/about/', '/impressum/', '/privacy/'];

for (const path of ['/', '/projects/', ...casePaths, ...pagePaths, '/404.html']) {
  for (const width of widths) {
    test(`no horizontal overflow on ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

for (const width of [360, 390, 1024]) {
  test(`homepage figures stay inside their cards at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const outside = await page.locator('#projects article').evaluateAll((cards) => cards
      .filter((c) => [...c.querySelectorAll('.visual > *, .visual button, .visual input, .visual figcaption')]
        .some((el) => el.getBoundingClientRect().right > c.getBoundingClientRect().right + 0.5))
      .map((c) => c.getAttribute('aria-labelledby')));
    expect(outside).toEqual([]);
  });
}

test('reduced motion removes transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const duration = await page.locator('.btn-primary').first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(duration).toBe('0s');
});

test('skip link moves focus to main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
