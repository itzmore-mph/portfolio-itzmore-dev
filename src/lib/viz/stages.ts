import { lerp } from './pitch';

/**
 * Output of the pipeline for one free kick, one entry per tracked player. `frames` holds the box in panorama pixels
 * (x, y, width, height) and the calibrated foot point in pitch decimetres; `shapes` the outline of the person,
 * relative to the middle of the box's lower edge; `teams` the automatic label (A, B or GK).
 */
export interface StageData {
  fps: number; kick: number; crop: number[]; teams: string[];
  frames: (number[] | null)[][]; shapes: number[][][];
}

/** The camera picture fills the canvas: 1428 x 666 panorama pixels. */
export const CANVAS = { w: 1200, h: 560 };
/** Player whose position is written out in the last stage. */
export const FOLLOW = 17;
const PIC = 1200 / 1428;
const PITCH = { k: 0.76, left: 201, top: 22 };

export interface Stage { name: string; says: string; line: string; unit: string }
/** `line` names the row of the Phase 1 table the value comes from. */
export const stages: readonly Stage[] = [
  { name: 'Find', says: 'The detector puts a box around each player it finds. It does not know who is who.', line: 'Player recall (IoU 0.5)', unit: 'player recall' },
  { name: 'Follow', says: 'Boxes are linked over time, so each player keeps a number and leaves a path.', line: 'Identity F1 (IDF1)', unit: 'identity F1' },
  { name: 'Teams', says: 'The players are sorted into two teams. An analyst assigns the goalkeepers.', line: 'Team purity, median', unit: 'median team purity' },
  { name: 'Place', says: 'Camera calibration turns every box into a position in metres.', line: 'Calibration error, median', unit: 'median calibration error' },
];

/** Player k at time t. `m` runs from 0 (camera picture) to 1 (pitch). */
export function mark(d: StageData, k: number, t: number, m: number) {
  const x = Math.min(Math.max(t * d.fps, 0), d.frames.length - 1);
  const i = Math.min(Math.floor(x), d.frames.length - 2);
  const a = d.frames[i]![k] ?? d.frames[i + 1]![k];
  const b = d.frames[i + 1]![k] ?? a;
  if (!a || !b) return null;
  const v = a.map((n, j) => lerp(n, b[j]!, x - i)) as [number, number, number, number, number, number];
  const foot = [(v[0] + v[2] / 2 - d.crop[0]!) * PIC, (v[1] + v[3] - d.crop[1]!) * PIC];
  const pitch = [v[4] * PITCH.k + PITCH.left, v[5] * PITCH.k + PITCH.top];
  return { x: lerp(foot[0]!, pitch[0]!, m), y: lerp(foot[1]!, pitch[1]!, m), w: v[2] * PIC, h: v[3] * PIC, metres: [v[4] / 10, v[5] / 10] as const };
}

/** Outline of the person at the nearest stored frame. */
export function shape(d: StageData, k: number, t: number): string {
  const s = d.shapes[Math.min(Math.round(t * d.fps), d.shapes.length - 1)]![k]!;
  let out = '';
  for (let i = 0; i < s.length; i += 2) out += `${i ? 'L' : 'M'}${(s[i]! * PIC).toFixed(1)} ${(s[i + 1]! * PIC).toFixed(1)}`;
  return out && `${out}Z`;
}

export function path(d: StageData, k: number, t: number, m: number, seconds = 2.4) {
  const pts: string[] = [];
  const from = Math.max(0, t - seconds);
  for (let i = Math.ceil(from * d.fps); i < t * d.fps; i++) { const p = mark(d, k, i / d.fps, m); if (p) pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`); }
  const now = mark(d, k, t, m);
  if (now) pts.push(`${now.x.toFixed(1)} ${now.y.toFixed(1)}`);
  return pts.length > 1 ? `M${pts.join('L')}` : '';
}

export const metres = (p: readonly [number, number]) => `${p[0].toFixed(0)} m, ${p[1].toFixed(0)} m`;

/** The pitch sits in the canvas at this offset and scale; `pitchLines` has its origin at the centre spot. */
export const pitchTransform = `translate(${PITCH.left + 525 * PITCH.k} ${PITCH.top + 340 * PITCH.k}) scale(${PITCH.k})`;
