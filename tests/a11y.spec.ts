import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const casePaths = ['laimer', 'body-intelligence', 'pitch-control', 'blindside', 'scouting', 'opticalpitch'].map((id) => `/projects/${id}/`);

const pagePaths = ['/experience/', '/writing/', '/about/', '/impressum/', '/privacy/'];

for (const path of ['/', '/projects/', ...casePaths, ...pagePaths]) {
  for (const width of [390, 1440]) {
    test(`no serious or critical axe violations on ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
}
