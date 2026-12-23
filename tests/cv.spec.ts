import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { cv, site } from '../src/data/site';

test('CV, LinkedIn and GitHub open in a new tab and say so, email stays a mail link', async ({ page }) => {
  await page.goto('/');
  const links = page.locator(cv.mode === 'file' ? '[data-cv-link], #contact a[href^="http"]' : '#contact a[href^="http"]');
  expect(await links.count()).toBeGreaterThanOrEqual(2);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener');
    await expect(link).toHaveAttribute('aria-label', /opens in a new tab/);
    await expect(link).not.toHaveAttribute('download');
  }
  const mail = page.locator('#contact a[href^="mailto:"]').first();
  await expect(mail).toHaveText('Email');
  await expect(mail).toHaveAttribute('href', `mailto:${site.email}`);
});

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
