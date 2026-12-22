import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

// Published cases are read from the content files, so a new case is covered automatically.
const cases = readdirSync('src/content/projects')
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ id: f.replace(/\.md$/, ''), text: readFileSync(`src/content/projects/${f}`, 'utf8') }));
const published = cases.filter((c) => /^draft: false$/m.test(c.text));
const drafts = cases.filter((c) => /^draft: true$/m.test(c.text));

test('six flagship cases exist', () => {
  expect(cases).toHaveLength(6);
});

for (const c of published) {
  test(`case page ${c.id} states the required fields, a status and a pinned source`, async ({ page }) => {
    const res = await page.goto(`/projects/${c.id}/`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    for (const heading of [/How (I|we) checked it/, /^Limits$/, /^Data and sources$/]) {
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    }
    for (const label of ['For', 'My role', 'Baseline', 'Main limit', 'Sample']) {
      await expect(page.locator('.label', { hasText: new RegExp(`^${label}$`) }).first()).toBeVisible();
    }
    await expect(page.locator('.head .status')).toHaveCount(1);
    await expect(page.locator('.sources li').first()).toContainText(/commit [0-9a-f]{7}/);
    // Every evidence figure carries a data table, except the scout report diagram, which shows no numbers.
    const figure = page.locator('.evidence figure').first();
    await expect(figure).toBeVisible();
    if (c.id !== 'scouting') await expect(figure.locator('table')).toHaveCount(1);
  });
}

for (const c of drafts) {
  test(`draft ${c.id} has no case page`, async ({ page }) => {
    const res = await page.goto(`/projects/${c.id}/`);
    expect(res?.status()).toBe(404);
  });
}

test('project index lists six cases, category anchors and the archive', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('.cases > li')).toHaveCount(6);
  for (const id of ['video', 'tracking', 'coaching', 'recruitment', 'archive']) {
    await expect(page.locator(`#${id}`), id).toHaveCount(1);
    await expect(page.locator(`.cats a[href="#${id}"]`), id).toHaveCount(1);
  }
  await expect(page.locator('#archive li')).toHaveCount(4);
  for (const c of published) await expect(page.locator(`.cases a[href="/projects/${c.id}/"]`).first()).toBeVisible();
});

test('homepage teasers link to every published case and to the index', async ({ page }) => {
  await page.goto('/');
  for (const c of published) await expect(page.locator(`#projects a[href="/projects/${c.id}/"]`).first()).toBeVisible();
  await expect(page.locator('#projects a[href="/projects/"]')).toHaveCount(1);
  await expect(page.locator('#about a[href="/projects/pitch-control/"]')).toHaveCount(1);
  await expect(page.locator('#recognition a[href="/projects/body-intelligence/"]')).toHaveCount(1);
});

test('team entry uses "we" and names no teammate', async ({ page }) => {
  await page.goto('/projects/body-intelligence/');
  await expect(page.getByRole('heading', { name: 'How we checked it' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Naly');
  await expect(page.locator('main')).toContainText('Not a winner');
});

test.describe('real project images on case pages', () => {
  const withImage = ['laimer', 'scouting', 'blindside'];
  for (const id of withImage) {
    test(`${id} shows one project image with alt text and a pinned source`, async ({ page }) => {
      await page.goto(`/projects/${id}/`);
      const fig = page.locator('[data-case-image]');
      await expect(fig).toHaveCount(1);
      const img = fig.locator('img').first();
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('alt', /.{80,}/);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      await expect(fig.locator('a', { hasText: 'Source' })).toHaveAttribute('href', /\/blob\/[0-9a-f]{40}\//);
    });
  }

  test('the Laimer report image carries the StatsBomb logo', async ({ page }) => {
    await page.goto('/projects/laimer/');
    await expect(page.locator('[data-case-image] img[alt="StatsBomb"]')).toHaveCount(1);
    await expect(page.locator('[data-case-image] a[href$="report/report.pdf"]').first()).toBeVisible();
  });

  test('the scout report image is marked fictional', async ({ page }) => {
    await page.goto('/projects/scouting/');
    await expect(page.locator('[data-case-image] .fictional')).toContainText('Fictional demo');
    await expect(page.locator('[data-case-image] figcaption')).toContainText('do not exist');
  });

  test('other cases and the homepage show no project image', async ({ page }) => {
    for (const path of ['/', '/projects/', ...cases.map((c) => c.id).filter((id) => !withImage.includes(id)).map((id) => `/projects/${id}/`)]) {
      await page.goto(path);
      await expect(page.locator('[data-case-image]'), path).toHaveCount(0);
    }
  });
});

test('OpticalPitch links to its website, not to the private repository', async ({ page }) => {
  await page.goto('/projects/opticalpitch/');
  await expect(page.locator('main a[href^="https://opticalpitch.com"]')).toHaveCount(1);
  await expect(page.locator('main')).toContainText('private repository');
  for (const path of ['/', '/projects/', '/projects/opticalpitch/', '/projects/pitch-control/', '/about/']) {
    await page.goto(path);
    await expect(page.locator('a[href*="github.com/OpticalPitch"]'), path).toHaveCount(0);
  }
});

test('scout report demo is marked fictional', async ({ page }) => {
  await page.goto('/projects/scouting/');
  await expect(page.locator('[data-scout-anatomy] .fictional')).toContainText('Fictional demo');
  await expect(page.locator('[data-scout-anatomy] .demo')).toHaveCount(await page.locator('[data-scout-anatomy] .demo-tag').count());
});

test('BLINDSIDE shows a pending result, never a placement', async ({ page }) => {
  await page.goto('/projects/blindside/');
  await expect(page.locator('main')).toContainText('Result pending');
  await expect(page.locator('main')).not.toContainText(/\b(winner|won|1st place|second place|third place)\b/i);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const c of published) {
    test(`${c.id} renders its figure without JavaScript`, async ({ page }) => {
      await page.goto(`/projects/${c.id}/`);
      await expect(page.locator('.evidence figure').first()).toBeVisible();
    });
  }
});
