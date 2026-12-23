import { test, expect } from '@playwright/test';
import { pressingMeasures } from '../src/data/charts/laimer-pressing';

const fig = '[data-laimer]';

const path = '/projects/laimer/';

test.describe('Laimer comparison', () => {
  test('three toggles switch measures and units', async ({ page }) => {
    await page.goto(path);
    const root = page.locator(fig);
    const tabs = root.locator('[data-tabs] button');
    await expect(tabs).toHaveCount(3);
    await expect(tabs.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(root.locator('[data-player]')).toHaveText('24.3');
    await expect(root.locator('[data-median]')).toHaveText('15.9');
    await expect(root.locator('[data-rank]')).toHaveText('7 of 55');
    await expect(root.locator('[data-dot]')).toHaveCount(55);

    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(tabs.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(root.locator('[data-player]')).toHaveText('13.1%');
    await expect(root.locator('[data-median]')).toHaveText('15.0%');
    await expect(root.locator('[data-rank]')).toHaveText('30 of 55');
    await expect(root.locator('[data-ci]')).toHaveAttribute('visibility', 'visible');
    await expect(root.locator('[data-whatif]')).toBeVisible();

    await tabs.nth(2).click();
    await expect(root.locator('[data-player]')).toHaveText('2.6');
    await expect(root.locator('[data-median]')).toHaveText('2.1');
    await expect(root.locator('[data-whatif]')).toBeHidden();
  });

  test('what-if steps show 11.5%, 13.1% and 14.8%', async ({ page }) => {
    await page.goto(path);
    const root = page.locator(fig);
    await root.locator('[data-tabs] button').nth(1).click();
    const steps = root.locator('[data-whatif] button');
    await steps.nth(0).click();
    await expect(root.locator('[data-player]')).toHaveText('11.5%');
    await expect(root.locator('[data-ci]')).toHaveAttribute('visibility', 'hidden');
    await steps.nth(2).click();
    await expect(root.locator('[data-player]')).toHaveText('14.8%');
    await steps.nth(1).click();
    await expect(root.locator('[data-player]')).toHaveText('13.1%');
  });

  test('keyboard toggles', async ({ page }) => {
    await page.goto(path);
    const tabs = page.locator(`${fig} [data-tabs] button`);
    await tabs.nth(0).focus();
    await page.keyboard.press('Tab');
    await expect(tabs.nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(tabs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(tabs.nth(2)).toHaveAttribute('aria-pressed', 'true');
  });

  test('pointing at a dot names the player and leaving restores the note', async ({ page }) => {
    await page.goto(path);
    const root = page.locator(fig);
    await root.locator('.swarm').scrollIntoViewIfNeeded();
    // The dots fan out once on first view. Wait until the target has moved to its final place.
    const dot = root.locator('[data-dot="Nicolas Seiwald"]');
    await expect.poll(() => root.locator('[data-dot]').evaluateAll((all) =>
      new Set(all.map((d) => d.getAttribute('cx'))).size > 1 && all.every((d) => d.getAnimations().length === 0))).toBe(true);
    const note = root.locator('[data-note]');
    const before = await note.innerText();
    await dot.hover({ force: true });
    await expect(note).toContainText(/, .+: \d+\.\d in \d+ minutes\./);
    await page.mouse.move(2, 2);
    await expect(note).toHaveText(before);
  });

  test('table matches the reviewed data file', async ({ page }) => {
    await page.goto(path);
    const rows = page.locator(`${fig} table tbody tr`);
    await expect(rows).toHaveCount(pressingMeasures.length);
    for (const [i, m] of pressingMeasures.entries()) {
      const cells = rows.nth(i).locator('td');
      await expect(cells.nth(0)).toContainText(`${m.laimer.toFixed(1)}${m.unit}`);
      await expect(cells.nth(1)).toHaveText(`${m.median.toFixed(1)}${m.unit}`);
      await expect(cells.nth(2)).toHaveText(`${m.rank} of ${m.of}`);
    }
  });
});

for (const page_ of ['/', path]) {
  test(`volume against regain rate on ${page_}: 55 midfielders, and any of them can be looked up`, async ({ page }) => {
    await page.goto(page_);
    const root = page.locator('[data-laimer-scatter]');
    await expect(root.locator('[data-dot]')).toHaveCount(55);
    await expect(root.locator('.values')).toContainText('24.3');
    await expect(root.locator('.values')).toContainText('13.1%');
    const note = root.locator('[data-note]');
    const before = await note.innerText();
    await root.getByLabel('Compare with').selectOption('Nicolas Seiwald');
    await expect(note).toHaveText('Nicolas Seiwald, Austria: 24.4 pressures per 90, 15.2% followed by a quick regain, in 385 minutes.');
    await expect(root.locator('circle.on')).toHaveCount(1);
    await root.locator('[data-dot="Florian Grillitsch"]').hover({ force: true });
    await expect(note).toContainText('Florian Grillitsch, Austria: 17.3');
    await page.mouse.move(2, 2);
    await expect(note).toContainText('Nicolas Seiwald');
    await root.getByLabel('Compare with').selectOption('');
    await expect(note).toHaveText(before);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('works without JavaScript', async ({ page }) => {
    await page.goto('/projects/laimer/');
    const root = page.locator(fig);
    await expect(root.locator('[data-tabs]')).toBeHidden();
    await expect(root.locator('[data-player]')).toHaveText('24.3');
    await expect(root.locator('table tbody tr')).toHaveCount(3);
    await expect(root.locator('table')).toContainText('13.1% (8 of 61)');
  });
});

test('case page states the required case fields and a pinned source', async ({ page }) => {
  await page.goto('/projects/laimer/');
  await expect(page.locator('h1')).toHaveText('Konrad Laimer Pressing Analysis');
  await expect(page.locator('.head .status')).toContainText('Course project');
  await expect(page.locator('.action')).toContainText('for the coach');
  await expect(page.locator('body')).toContainText('Soccermatics Pro');
  await expect(page.locator('body')).toContainText('commit faa753c');
  await expect(page.locator('body')).toContainText('Hudl StatsBomb Open Data');
});

test('the pressure map shows 61 pressures, 8 of them regains', async ({ page }) => {
  await page.goto('/projects/laimer/');
  const map = page.locator('[data-pressure-map]');
  await expect(map.locator('svg circle')).toHaveCount(61);
  await expect(map.locator('svg circle.hit')).toHaveCount(8);
  await expect(map).toContainText('Hudl StatsBomb Open Data');
});
