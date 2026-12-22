import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { cv } from '../src/data/site';

test('never ships a dead CV link', async ({ page }) => {
  if (cv.mode === 'file') {
    expect(existsSync('dist/cv.pdf'), 'cv.mode is "file" but dist/cv.pdf is missing').toBe(true);
    const res = await page.request.get('/cv.pdf');
    expect(res.status()).toBe(200);
  } else {
    await page.goto('/');
    await expect(page.locator('a[href$="cv.pdf"]')).toHaveCount(0);
    await expect(page.locator('[data-cv-link]').first()).toHaveAttribute('href', /^mailto:/);
  }
});
