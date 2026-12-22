import { test, expect } from '@playwright/test';
import { roles, degrees } from '../src/data/experience';
import { writing } from '../src/data/writing';

const nav = [
  ['Work', '/projects/'],
  ['About', '/about/'],
  ['Writing', '/writing/'],
  ['Contact', '#contact'],
] as const;

test.describe('navigation', () => {
  test('main navigation has the four sections and the CV', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('nav[aria-label="Main"] a');
    await expect(links).toHaveText([...nav.map(([label]) => label), 'Download CV']);
    for (const [i, [, href]] of nav.entries()) await expect(links.nth(i)).toHaveAttribute('href', href);
  });

  for (const [label, href] of nav.filter(([, href]) => href.startsWith('/'))) {
    test(`${label} is marked as the current page on ${href}`, async ({ page }) => {
      await page.goto(href);
      const current = page.locator('nav[aria-label="Main"] a[aria-current]');
      await expect(current).toHaveText(label);
      await expect(current).toHaveAttribute('aria-current', 'page');
    });
  }

  for (const [path, label] of [['/projects/laimer/', 'Work'], ['/experience/', 'About']] as const) {
    test(`${path} marks ${label} as the current section, not the page`, async ({ page }) => {
      await page.goto(path);
      const current = page.locator('nav[aria-label="Main"] a[aria-current]');
      await expect(current).toHaveText(label);
      await expect(current).toHaveAttribute('aria-current', 'true');
    });
  }

  test('the homepage marks no navigation item as current', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('nav[aria-label="Main"] a[aria-current]')).toHaveCount(0);
  });

  test('the mobile menu opens by keyboard, closes with Escape and after following a link', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/projects/');
    const summary = page.locator('header summary');
    const menu = page.locator('nav[aria-label="Menu"]');
    await expect(menu).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(menu.locator('a')).toHaveText([...nav.map(([label]) => label), 'Download CV']);
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(summary).toBeFocused();
    await summary.click();
    await menu.getByText('Contact').click();
    await expect(menu).toBeHidden();
    await expect(page.locator('#contact')).toBeInViewport();
  });
});

test.describe('mobile menu without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test('opens and links to every section', async ({ page }) => {
    await page.goto('/');
    await page.locator('header summary').click();
    await expect(page.locator('nav[aria-label="Menu"] a')).toHaveCount(5);
    await expect(page.locator('nav[aria-label="Menu"]')).toBeVisible();
  });
});

test.describe('experience', () => {
  test('lists every role in order with its period', async ({ page }) => {
    await page.goto('/experience/');
    const items = page.locator('section[aria-labelledby="roles-h"] .roles > li');
    await expect(items).toHaveCount(roles.length);
    for (const [i, r] of roles.entries()) await expect(items.nth(i)).toHaveAttribute('id', r.id);
  });

  test('the Hawk-Eye entry links to the camera coverage diagram in the pitch control case', async ({ page }) => {
    await page.goto('/experience/');
    const hawk = page.locator('#hawk-eye');
    await expect(hawk).toContainText('Hawk-Eye');
    await expect(hawk.locator('a[href="/projects/pitch-control/#camera-to-decision"]')).toHaveCount(1);
    await hawk.locator('a[href="/projects/pitch-control/#camera-to-decision"]').click();
    await expect(page.locator('#camera-to-decision')).toBeInViewport();
  });

  test('the Hawk-Eye credit stays text only', async ({ page }) => {
    await page.goto('/experience/');
    await expect(page.locator('#hawk-eye img, #hawk-eye picture, #hawk-eye svg')).toHaveCount(0);
  });

  test('education shows the MSc grade and thesis score', async ({ page }) => {
    await page.goto('/experience/');
    const edu = page.locator('#education');
    await expect(edu.locator('h3')).toHaveCount(degrees.length);
    await expect(edu).toContainText('10/10');
    await expect(edu).toContainText('100 of 100 points');
  });
});

test.describe('writing', () => {
  test('every entry states its authorship', async ({ page }) => {
    await page.goto('/writing/');
    const items = page.locator('.items > li');
    await expect(items).toHaveCount(writing.length);
    for (const [i, w] of writing.entries()) {
      await expect(items.nth(i)).toContainText(w.authorship);
      await expect(items.nth(i).locator('h3 a')).toHaveAttribute('href', w.href);
    }
  });
});

test.describe('legal pages', () => {
  test('every page links to Impressum and Privacy in the footer', async ({ page }) => {
    for (const path of ['/', '/projects/laimer/', '/about/']) {
      await page.goto(path);
      const footer = page.locator('footer');
      await expect(footer.locator('a[href="/impressum/"]')).toHaveCount(1);
      await expect(footer.locator('a[href="/privacy/"]')).toHaveCount(1);
    }
  });

  test('the Impressum names the responsible person, address and trade registry number', async ({ page }) => {
    await page.goto('/impressum/');
    const main = page.locator('main');
    await expect(main).toContainText('Moritz Philipp Haaf');
    await expect(main).toContainText('Rupertgasse 3/9');
    await expect(main).toContainText('1140');
    await expect(main).toContainText('38884122');
  });

  test('the privacy policy states that there is no tracking', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.locator('main')).toContainText(/no cookies/i);
    await expect(page.locator('main')).toContainText(/analytics/i);
  });

  test('no phone number is published on any page', async ({ page }) => {
    for (const path of ['/', '/about/', '/experience/', '/impressum/', '/privacy/']) {
      await page.goto(path);
      const text = await page.locator('body').innerText();
      expect(text, path).not.toMatch(/\+43|\b0\d{3}[ /]?\d{6,}/);
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    }
  });
});
