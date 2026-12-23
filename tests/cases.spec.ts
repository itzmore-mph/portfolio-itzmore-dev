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
    for (const heading of ['The question', /^(Key findings|What it does)$/, 'Limits', /How (I|we) checked it/, /^Data and sources$/, 'Related projects']) {
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    }
    for (const label of [/^(My|Our) role$/, 'Sample', 'Useful for']) {
      await expect(page.locator('.facts dt', { hasText: label })).toBeVisible();
    }
    await expect(page.locator('.head .status')).toContainText(/^status: (.+)$/m.exec(c.text)![1]!);
    await expect(page.locator('[data-lead-visual] figure, [data-lead-visual] [data-pressing]').first()).toBeVisible();
    // Method and sources are folded, and open without a script.
    await page.getByRole('heading', { name: 'Data and sources' }).click();
    await expect(page.locator('.sources li').first()).toBeVisible();
    await expect(page.locator('.sources li').first()).toContainText(/commit [0-9a-f]{7}/);
    await page.getByRole('heading', { name: /How (I|we) checked it/ }).click();
    await expect(page.getByText('Baseline.', { exact: true })).toBeVisible();
    // Every case with measured results has a data table, the scouting template shows no numbers.
    if (c.id !== 'scouting') await expect(page.locator('main figure table')).toHaveCount(1);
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
  for (const c of published) await expect(page.locator(`#projects a[href="/projects/${c.id}/"], #building a[href="/projects/${c.id}/"]`).first()).toBeVisible();
  await expect(page.locator('#projects a[href="/projects/"]')).toHaveCount(1);
});

test('the finalist photo belongs to the Body Intelligence case, the homepage shows the portrait', async ({ page }) => {
  await page.goto('/projects/body-intelligence/');
  await expect(page.locator('.evidence img[alt*="finalist certificate"]')).toHaveCount(1);
  await page.goto('/');
  await expect(page.locator('main img[alt*="certificate"]')).toHaveCount(0);
});

test('every case in the project index has a preview, and the credits carry the StatsBomb logo', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('.cases .thumb')).toHaveCount(6);
  await expect(page.locator('img[src="/brand/statsbomb-logo.png"]')).toHaveCount(1);
  await expect(page.locator('.credits img[alt="StatsBomb"]')).toHaveCount(1);
  await expect(page.locator('.credits')).toContainText('SkillCorner open data');
});

test('a folded data table opens by keyboard', async ({ page }) => {
  await page.goto('/projects/body-intelligence/');
  const fold = page.locator('[data-scan-rates] .fold');
  await expect(fold.locator('table')).toBeHidden();
  await fold.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(fold.locator('table tbody tr')).toHaveCount(7);
  await expect(fold.locator('table')).toBeVisible();
});

test('team entry uses "we" and names no teammate', async ({ page }) => {
  await page.goto('/projects/body-intelligence/');
  await expect(page.getByRole('heading', { name: 'How we checked it' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Naly');
  await expect(page.locator('main')).toContainText('Finalist, AWS World Sports Innovation Cup 2026');
  await expect(page.locator('main')).not.toContainText(/\b(winner|won the (cup|final|competition|challenge|award))\b/i);
  await expect(page.locator('main')).toContainText('experimental');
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

  test('the Laimer case carries the StatsBomb logo once, at the main figure', async ({ page }) => {
    await page.goto('/projects/laimer/');
    await expect(page.locator('main img[alt="StatsBomb"]')).toHaveCount(1);
    await expect(page.locator('figure.scatter img[alt="StatsBomb"]')).toHaveCount(1);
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
  await expect(page.locator('main .sources')).toContainText('private repository');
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
      await expect(page.locator('[data-lead-visual] svg, [data-lead-visual] img').first()).toBeVisible();
      await expect(page.locator('.evidence figure').first()).toBeVisible();
    });
  }
});

test('the camera coverage diagram sits in the OpticalPitch case, is labelled illustrative and leads to the thesis', async ({ page }) => {
  await page.goto('/projects/opticalpitch/#camera-to-decision');
  const fig = page.locator('#camera-to-decision');
  await expect(page.locator('section', { has: fig }).locator('a[href="/projects/pitch-control/"]')).toHaveCount(1);
  await expect(fig).toBeInViewport();
  await expect(fig.locator('figcaption')).toContainText('Illustrative corner with invented positions');
  await expect(fig.locator('svg')).toHaveCount(3);
  for (const svg of await fig.locator('svg').all()) await expect(svg).toHaveAttribute('aria-hidden', 'true');
});
