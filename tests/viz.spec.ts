import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { stateAt, verdict, type PressingData } from '../src/lib/viz/pressing';
import { swarm } from '../src/lib/viz/swarm';
import { turns, type HeadScan } from '../src/lib/viz/skeleton';
import { boxAndRest, type ErrorMap } from '../src/lib/viz/contour';

const json = <T>(name: string) => JSON.parse(readFileSync(`src/data/viz/${name}.json`, 'utf8')) as T;

// The data behind the figures has to give the values the projects published.
test.describe('figure data', () => {
  test('both pressing sequences start at the published angles', () => {
    for (const [name, speed, move, head] of [['blindside-slow', 1.5, 174, 'In view'], ['blindside-running', 4.6, 175, 'Blind side']] as const) {
      const d = json<PressingData>(name);
      const s = stateAt(d, d.start / d.fps);
      expect(s.speed, name).toBeCloseTo(speed, 1);
      expect(s.offMove, name).toBe(move);
      expect(verdict(s.offMove), name).toBe('Blind side');
      expect(verdict(s.offHead!), name).toBe(head);
      expect(s.p).toHaveLength(22);
      expect(d.possession.reduce((a, b) => a + b, 0)).toBe(11);
    }
  });

  test('the Laimer cohort gives the published ranks and medians', () => {
    type Row = { n: string; v: number; r: number; g: number };
    const { players, pressures } = json<{ players: Row[]; pressures: { g: boolean }[] }>('laimer-cohort');
    expect(players).toHaveLength(55);
    expect([pressures.length, pressures.filter((p) => p.g).length]).toEqual([61, 8]);
    const me = players.find((p) => p.n === 'Konrad Laimer')!;
    const rank = (k: 'v' | 'r' | 'g') => players.filter((p) => p[k] > me[k]).length + 1;
    const median = (k: 'v' | 'r' | 'g') => players.map((p) => p[k]).sort((a, b) => a - b)[27]!;
    expect([rank('v'), rank('r'), rank('g')]).toEqual([7, 30, 20]);
    expect([me.v, me.r]).toEqual([24.3, 13.1]);
    expect([median('v'), median('r')]).toEqual([15.9, 15]);
    expect(median('g')).toBeCloseTo(2.1, 1);
  });

  test('the pitch control error map gives the values quoted on the site', () => {
    const d = json<ErrorMap>('pitch-control-error');
    expect([d.frames, d.nx, d.ny, d.error.length]).toEqual([639, 60, 40, 2400]);
    const third = (n: number) => {
      const cells = d.error.filter((_, i) => { const x = ((i % 60) / 59) * 105; return x >= 35 * n && x < 35 * (n + 1); });
      return cells.reduce((a, b) => a + b, 0) / cells.length;
    };
    expect([0, 1, 2].map((n) => Math.round(third(n) * 100))).toEqual([21, 22, 29]);
    expect(Math.max(...d.error)).toBeCloseTo(0.493, 3);
    const { box, rest } = boxAndRest(d);
    expect([Math.round(box * 100), Math.round(rest * 100)]).toEqual([35, 23]);
  });

  test('head turns are found only above the threshold', () => {
    const d = json<HeadScan>('head-scan');
    const found = turns(d, 45, 0.5);
    expect(found.length).toBeGreaterThan(0);
    for (const t of found) { expect(t.deg).toBeGreaterThanOrEqual(45); expect((t.b - t.a) / d.fps).toBeLessThanOrEqual(0.5); }
    expect(turns({ ...d, h: d.h.map(() => 10) }, 45, 0.5)).toEqual([]);
  });

  test('swarm dots keep their value and never overlap', () => {
    const xs = [10, 10, 11, 12, 30, 31, 31];
    const ys = swarm(xs, 5);
    for (let i = 0; i < xs.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(xs[i]! - xs[j]!, ys[i]! - ys[j]!)).toBeGreaterThanOrEqual(9.99);
  });
});

const press = '#home [data-pressing]';
const time = (page: Page, root: string) => page.locator(`${root} [data-scrub]`).inputValue().then(Number);

test.describe('pressing sequence', () => {
  test('pauses, replays and moves with the slider', async ({ page }) => {
    await page.goto('/');
    const play = page.locator(`${press} [data-play]`);
    await expect(play).toHaveText(/Pause/);
    await play.click();
    await expect(play).toHaveText(/Play/);
    const held = await time(page, press);
    await page.waitForTimeout(300);
    expect(await time(page, press)).toBe(held);

    await page.locator(`${press} [data-replay]`).click();
    await expect(play).toHaveText(/Pause/);
    await expect.poll(() => time(page, press)).toBeGreaterThan(0.1);
    expect(await time(page, press)).toBeLessThan(2);

    const scrub = page.locator(`${press} [data-scrub]`);
    await scrub.fill('3.4');
    await expect(page.locator(`${press} [data-off-move]`)).toHaveText('174');
    await expect(page.locator(`${press} [data-call-head]`)).toHaveText('In view');
    await expect(play).toHaveText(/Play/);
  });

  test('each layer can be switched off and on', async ({ page }) => {
    await page.goto('/');
    for (const layer of ['move', 'head']) {
      const b = page.locator(`${press} [data-layer="${layer}"]`);
      await b.click();
      await expect(b).toHaveAttribute('aria-pressed', 'false');
      await expect(page.locator(`${press} [data-${layer}]`)).toHaveCSS('opacity', '0');
      await b.click();
      await expect(page.locator(`${press} [data-${layer}]`)).toHaveCSS('opacity', '1');
    }
  });

  test('stops while it is off screen', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(press)).toHaveAttribute('data-running', 'true');
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(page.locator(press)).toHaveAttribute('data-running', 'false');
  });

  test('describes orientation as an estimate and names the data', async ({ page }) => {
    for (const path of ['/', '/projects/blindside/']) {
      await page.goto(path);
      const note = page.locator('[data-pressing] .viz-note').first();
      await expect(note).toContainText('is not gaze');
      await expect(note).toContainText('field is an assumption');
      await expect(note).toContainText('SkillCorner open data');
    }
  });
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('nothing plays by itself and the still frames are complete', async ({ page }) => {
    await page.goto('/');
    for (const root of [press, '[data-head-scan]', '[data-op-stages]']) {
      await page.locator(root).scrollIntoViewIfNeeded();
      await expect(page.locator(`${root} [data-play]`)).toHaveText(/Play/);
      const t = await time(page, root);
      await page.waitForTimeout(200);
      expect(await time(page, root), root).toBe(t);
    }
    await expect(page.locator(`${press} [data-off-move]`)).toHaveText('174');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('figures show their still frame and no dead controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(`${press} [data-off-move]`)).toHaveText('174');
    await expect(page.locator(`${press} [data-p]`)).toHaveCount(22);
    for (const c of await page.locator('[data-controls]').all()) await expect(c).toBeHidden();
    await expect(page.locator('[data-compare]')).toBeHidden();
    await expect(page.locator('[data-op-stages] .follow .dot')).toHaveCount(1);
  });
});

test('the pitch control figure shows the published error map and says what it measures', async ({ page }) => {
  for (const path of ['/', '/projects/pitch-control/']) {
    await page.goto(path);
    const fig = page.locator('[data-control-error]');
    await expect(fig).toContainText('35 points');
    await expect(fig).toContainText('23 points');
    await expect(fig).toContainText('whichever team gains');
    await expect(fig.getByRole('img')).toHaveAttribute('aria-label', /penalty box/);
    await expect(fig.locator('figcaption a')).toHaveAttribute('href', /8612380738623ed0ea1b50973d279b4d04af4349/);
  }
});

test('OpticalPitch stages switch between image boxes and pitch positions', async ({ page }) => {
  await page.goto('/projects/opticalpitch/');
  const root = page.locator('[data-op-stages]');
  const steps = root.locator('[data-step]');
  await expect(root.locator('[data-controls]')).toBeVisible();
  await steps.nth(0).click();
  await expect(root).toHaveAttribute('data-stage', '0');
  await expect(steps.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(root.locator('.follow .box')).toHaveCSS('opacity', '1');
  await expect(root.locator('.pitch')).toHaveCSS('opacity', '0');
  await steps.nth(2).click();
  await expect(root.locator('[data-says]')).toContainText('metres');
  await expect(root.locator('.pitch')).toHaveCSS('opacity', '1');
});
