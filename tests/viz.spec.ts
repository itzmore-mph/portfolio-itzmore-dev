import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { stateAt, verdict, type PressingData } from '../src/lib/viz/pressing';
import { swarm } from '../src/lib/viz/swarm';
import { turns, type HeadScan } from '../src/lib/viz/skeleton';
import { correlation, layout, mean, pairs, playerMean, rows, sizes, rowY, type ScanPlayer, type ScanPoint } from '../src/lib/viz/scan-rates';
import { awiByPosition, awiFacts, awiSample } from '../src/data/charts/body-intelligence-awi';
import { expected, median } from '../src/lib/viz/laimer-scatter';
import { boxControl, type Scene } from '../src/lib/viz/control';
import { phase1Lines } from '../src/data/charts/opticalpitch-phase1';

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

  test('the control model gives the thesis value for the free kick and the quoted effects', () => {
    const { attack, defence } = json<Scene>('pitch-control-scene');
    expect([attack.length, defence.length]).toEqual([10, 11]);
    const actual = boxControl(attack, defence);
    // pc_in_box for SNGS-066, frame 16, in pitch_control_gt_full.parquet
    expect(actual).toBeCloseTo(0.231, 2);
    const marked = defence.findIndex(([x, y]) => x === 87.6 && y === 52.2);
    const without = (i: number) => defence.filter((_, j) => j !== i);
    expect(Math.round(boxControl(attack, without(marked)) * 100)).toBe(27);
    expect(Math.round(boxControl([...attack, defence[marked]!], without(marked)) * 100)).toBe(42);
    // "any other outfield defender": everyone but the marked one and the goalkeeper
    for (const [i, [x]] of defence.entries()) if (i !== marked && x < 100) expect(boxControl(attack, without(i)) - actual).toBeLessThan(0.01);
  });

  test('head turns are found only above the threshold', () => {
    const d = json<HeadScan>('head-scan');
    const found = turns(d, 45, 0.5);
    expect(found.length).toBeGreaterThan(0);
    for (const t of found) { expect(t.deg).toBeGreaterThanOrEqual(45); expect((t.b - t.a) / d.fps).toBeLessThanOrEqual(0.5); }
    expect(turns({ ...d, h: d.h.map(() => 10) }, 45, 0.5)).toEqual([]);
  });

  test('the scan rates give the published averages, counts and correlation', () => {
    const { points } = json<{ points: ScanPoint[] }>('scan-rates');
    expect(points).toHaveLength(awiSample.activeRows);
    for (const g of awiByPosition) {
      expect(points.filter((p) => p.g === g.code), g.group).toHaveLength(g.n);
      expect(Number(mean(points, g.code).toFixed(1)), g.group).toBe(g.mean);
    }
    expect(rows.slice(0, 7).map((r) => r.g)).toEqual(awiByPosition.map((g) => g.code));
    const xy = pairs(points);
    expect(xy).toHaveLength(awiFacts.crossHalfPairs);
    expect(Number(correlation(xy).toFixed(3))).toBe(awiFacts.crossHalfR);
  });

  test('the ranking gives the averages published in the project', () => {
    const { points, players } = json<{ points: ScanPoint[]; players: ScanPlayer[] }>('scan-rates');
    expect(players.map((p, i) => `${p.name} ${playerMean(points, players, i).toFixed(1)}`)).toEqual([
      'Hugo Larsson 26.3', 'Rani Khedira 22.6', 'Oscar Højlund 22.3', 'Joshua Kimmich 22.1', 'Aljoscha Kemlein 21.2', 'Rayan Philippe 20.0', 'Oliver Burke 19.6', 'Nicolai Remberg 19.6']);
    expect(playerMean(points, players, 1, true)).toBeCloseTo(7.57, 2);
  });

  test('the scan rate file holds derived values only, and names for the published top eight only', () => {
    const { points, players, ...rest } = json<{ points: Record<string, unknown>[]; players: ScanPlayer[] }>('scan-rates');
    expect(rest).toEqual({});
    expect(players).toHaveLength(8);
    for (const p of points) {
      expect(Object.keys(p).every((k) => ['g', 'h', 'v', 'p', 'n'].includes(k))).toBe(true);
      expect(['GK', 'CB', 'FB', 'DM', 'CM', 'WM', 'FW', '']).toContain(p.g);
    }
  });

  test('scan rate dots stay inside their row in both drawings', () => {
    const { points } = json<{ points: ScanPoint[] }>('scan-rates');
    for (const size of ['wide', 'narrow'] as const) {
      const half = (sizes[size].row - sizes[size].label) / 2 + 1;
      layout(points, size, 'groups').forEach((at, i) => {
        const y = rowY(size, rows.findIndex((r) => r.g === points[i]!.g));
        expect(Math.abs(at![1] - y) + sizes[size].r).toBeLessThanOrEqual(half + 0.01);
      });
    }
  });

  test('the expected zone and medians match figure 1 of the Laimer report', () => {
    const { players } = json<{ players: { v: number; r: number }[] }>('laimer-cohort');
    const zone = expected(players);
    expect([zone.v, ...zone.r].map(Math.round)).toEqual([20, 10, 20]);
    expect([median(players.map((p) => p.v)), median(players.map((p) => p.r))]).toEqual([15.9, 15]);
  });

  test('swarm dots keep their value and never overlap', () => {
    const xs = [10, 10, 11, 12, 30, 31, 31];
    const ys = swarm(xs, 5);
    for (let i = 0; i < xs.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(xs[i]! - xs[j]!, ys[i]! - ys[j]!)).toBeGreaterThanOrEqual(9.99);
  });
});

const press = '#projects [data-pressing]';
const time = (page: Page, root: string) => page.locator(`${root} [data-scrub]`).inputValue().then(Number);

test.describe('pressing sequence', () => {
  test('pauses, replays and moves with the slider', async ({ page }) => {
    await page.goto('/');
    await page.locator(`${press} .stage`).scrollIntoViewIfNeeded();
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
    await page.locator(press).scrollIntoViewIfNeeded();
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
    for (const [path, root] of [['/', press], ['/', '[data-op-stages]'], ['/projects/body-intelligence/', '[data-head-scan]']] as const) {
      await page.goto(path);
      await page.locator(root).scrollIntoViewIfNeeded();
      await expect(page.locator(`${root} [data-play]`)).toHaveText(/Play/);
      const t = await time(page, root);
      await page.waitForTimeout(200);
      expect(await time(page, root), root).toBe(t);
    }
    await page.goto('/');
    await expect(page.locator(`${press} [data-off-move]`)).toHaveText('174');
  });

  test('the dots of both swarms are at their final place right away', async ({ page }) => {
    await page.goto('/projects/laimer/');
    const xs = (sel: string) => page.locator(sel).evaluateAll((els) => new Set(els.map((e) => e.getAttribute('cx'))).size);
    expect(await xs('[data-laimer] [data-dot]')).toBeGreaterThan(40);
    await page.goto('/');
    expect(await xs('[data-scan-rates] .wide [data-i]')).toBeGreaterThan(100);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('figures show their still frame and no dead controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(`${press} [data-off-move]`)).toHaveText('174');
    await expect(page.locator(`${press} [data-p]`)).toHaveCount(22);
    for (const c of await page.locator('[data-controls]').all()) await expect(c).toBeHidden();
    await expect(page.locator('[data-control-scene] [data-views]')).toBeHidden();
    await expect(page.locator('[data-control-scene] [data-value-out]')).toHaveText('23%');
    await expect(page.locator('[data-op-stages] .shape')).toHaveCount(22);
    await expect(page.locator('[data-scan-rates] [data-views]')).toBeHidden();
    await expect(page.locator('[data-scan-rates] .wide [data-i]')).toHaveCount(168);
    await expect(page.locator('[data-scan-rates] [data-value-out]')).toHaveText('6 of 8');
  });
});

test('the pitch control scene switches between annotated positions and two added errors', async ({ page }) => {
  await page.goto('/');
  const fig = page.locator('[data-control-scene]');
  await expect(fig.locator('.att')).toHaveCount(10);
  await expect(fig.locator('.def, .pick')).toHaveCount(11);
  for (const [name, value, view] of [['Player missed', '27%', 'missed'], ['Wrong team', '42%', 'swapped'], ['As annotated', '23%', 'actual']] as const) {
    const button = fig.getByRole('button', { name });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(fig.locator('[data-value-out]')).toHaveText(value);
    await expect(fig.locator(`.is-${view}`)).toHaveCSS('opacity', '1');
  }
  await expect(fig).toContainText('added by hand');
});

test('OpticalPitch stages lead from boxes in the picture to positions, each with its measured value', async ({ page }) => {
  await page.goto('/projects/opticalpitch/');
  const root = page.locator('[data-op-stages]');
  const steps = root.locator('[data-step]');
  await expect(root.locator('[data-controls]')).toBeVisible();
  await expect(steps).toHaveCount(4);
  for (const [i, line] of ['Player recall (IoU 0.5)', 'Identity F1 (IDF1)', 'Team purity, median', 'Calibration error, median'].entries()) {
    await steps.nth(i).click();
    await expect(root).toHaveAttribute('data-stage', String(i));
    await expect(steps.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await expect(root.locator('[data-value-out]')).toHaveText(phase1Lines.find((l) => l.line === line)!.measured);
    await expect(root.locator('.camera')).toHaveCSS('opacity', i === 3 ? '0' : '1');
    await expect(root.locator('.pitch')).toHaveCSS('opacity', i === 3 ? '1' : '0');
  }
  await expect(root.locator('[data-says]')).toContainText('metres');
  await expect(root.locator('.metres')).toHaveText(/^\d+ m, \d+ m$/);
  // On the pitch, straight arrows replace the jagged paths.
  await expect(root.locator('.trail').first()).toHaveCSS('opacity', '0');
  await expect(root.locator('.run').first()).toHaveCSS('opacity', '1');
  expect(await root.locator('.run[d^="M"]').count()).toBeGreaterThan(8);
  await expect(root.locator('figcaption')).toContainText('CC BY 4.0');
});

for (const [width, size] of [[1440, 'wide'], [390, 'narrow']] as const) {
  test(`scan rates switch between players, positions and halves at ${width}px, and a dot names its value`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/projects/body-intelligence/');
    const fig = page.locator('[data-scan-rates]');
    await expect(fig.locator('svg:visible')).toHaveCount(1);
    await expect(fig.locator(`svg.${size}`)).toBeVisible();
    // 15 halves in the ranked position and 5 in another one (Khedira 2, Kemlein 1, Burke 2).
    await expect(fig.locator(`.${size} [data-i]:not(.off)`)).toHaveCount(20);
    await expect(fig.locator(`.${size} .alt`)).toHaveCount(5);
    const button = fig.getByRole('button', { name: 'Halves' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(fig.locator('[data-value-out]')).toHaveText('r = 0.854');
    await expect(fig.locator(`.${size} [data-i]:not(.off)`)).toHaveCount(138);
    await fig.getByRole('button', { name: 'Positions' }).click();
    await expect(fig.locator(`.${size} [data-i]:not(.off)`)).toHaveCount(168);
    const note = fig.locator('[data-note-out]');
    const before = await note.innerText();
    const dot = fig.locator(`.${size} [data-i="167"]`);
    await dot.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    await dot.hover({ force: true });
    await expect(note).toHaveText('Defensive midfield, first half: 26.9 scans per minute.');
    await page.mouse.move(2, 2);
    await expect(note).toHaveText(before);
  });
}
