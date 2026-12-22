import { lerp } from './pitch';

/** Boxes in image pixels and calibrated foot points in pitch decimetres, one entry per tracked player. */
export interface StageData { fps: number; kick: number; frames: (number[] | null)[][] }

export const CANVAS = { w: 1200, h: 600 };
/** Player followed through the three stages. */
export const FOLLOW = 17;
const IMG = { x0: 1130, y0: 60, k: 0.5, top: 140 };
const PITCH = { k: 0.8, left: 180, top: 28 };

export const stageNames = ['Detection', 'Tracking', 'Pitch positions'] as const;

/** Player k at time t. `m` runs from 0 (camera image) to 1 (pitch). */
export function mark(d: StageData, k: number, t: number, m: number) {
  const x = Math.min(Math.max(t * d.fps, 0), d.frames.length - 1);
  const i = Math.min(Math.floor(x), d.frames.length - 2);
  const a = d.frames[i]![k] ?? d.frames[i + 1]![k];
  const b = d.frames[i + 1]![k] ?? a;
  if (!a || !b) return null;
  const v = a.map((n, j) => lerp(n, b[j]!, x - i)) as [number, number, number, number, number, number];
  const [w, h] = [v[2] * IMG.k, v[3] * IMG.k];
  const foot = [(v[0] + v[2] / 2 - IMG.x0) * IMG.k, (v[1] + v[3] - IMG.y0) * IMG.k + IMG.top];
  const pitch = [v[4] * PITCH.k + PITCH.left, v[5] * PITCH.k + PITCH.top];
  return { x: lerp(foot[0]!, pitch[0]!, m), y: lerp(foot[1]!, pitch[1]!, m), w, h };
}

export function path(d: StageData, k: number, t: number, m: number, seconds = 2.4) {
  const pts: string[] = [];
  const from = Math.max(0, t - seconds);
  for (let i = Math.ceil(from * d.fps); i < t * d.fps; i++) { const p = mark(d, k, i / d.fps, m); if (p) pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`); }
  const now = mark(d, k, t, m);
  if (now) pts.push(`${now.x.toFixed(1)} ${now.y.toFixed(1)}`);
  return pts.length > 1 ? `M${pts.join('L')}` : '';
}

/** The pitch sits in the canvas at this offset and scale; `pitchLines` has its origin at the centre spot. */
export const pitchTransform = `translate(${PITCH.left + 525 * PITCH.k} ${PITCH.top + 340 * PITCH.k}) scale(${PITCH.k})`;
