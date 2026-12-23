import { lerp, lerpAngle } from './pitch';

/** One tracking frame. Angles in radians on the data's axes (y up), distances in metres. */
export interface PressingFrame {
  p: number[][];
  b: number[] | null;
  /** Carrier speed over the previous 0.5 s, m/s. */
  s: number;
  /** Direction of travel over the previous 0.5 s. */
  m: number;
  /** Head facing from the ear axis; null while no pose was resolved. */
  h: number | null;
  /** Presser's angle off the direction of travel and off the head facing, degrees. */
  am: number;
  ah: number | null;
}
export interface PressingData { fps: number; start: number; possession: number[]; frames: PressingFrame[] }

/** Assumed visual field: 100 degrees to each side. Also the threshold of the movement proxy. */
export const FIELD_HALF_ANGLE = 100;
export const verdict = (angle: number) => (angle > FIELD_HALF_ANGLE ? 'Blind side' : 'In view');

export interface PressingState { p: number[][]; b: number[]; speed: number; move: number; head: number | null; offMove: number; offHead: number | null }

/** State at time t in screen decimetres (y down) and screen degrees. */
export function stateAt(d: PressingData, t: number): PressingState {
  const x = Math.min(Math.max(t * d.fps, 0), d.frames.length - 1);
  const i = Math.min(Math.floor(x), d.frames.length - 2);
  const f = x - i;
  const [a, b] = [d.frames[i]!, d.frames[i + 1]!];
  const near = f < 0.5 ? a : b;
  const point = (u: number[], v: number[]) => [lerp(u[0]!, v[0]!, f) * 10, -lerp(u[1]!, v[1]!, f) * 10];
  const deg = (r: number) => (-r * 180) / Math.PI;
  return {
    p: a.p.map((u, k) => point(u, b.p[k]!)),
    b: point(a.b!, b.b!),
    speed: near.s,
    move: deg(lerpAngle(a.m, b.m, f)),
    head: a.h === null || b.h === null ? null : deg(lerpAngle(a.h, b.h, f)),
    offMove: near.am,
    offHead: near.ah,
  };
}

/** Path of one player over the last `seconds`. */
export function trail(d: PressingData, player: number, t: number, seconds = 1.6): string {
  const end = t * d.fps;
  const pts: string[] = [];
  for (let i = Math.max(0, Math.ceil(end - seconds * d.fps)); i <= end; i++) {
    const [x, y] = d.frames[i]!.p[player]!;
    pts.push(`${(x! * 10).toFixed(1)} ${(-y! * 10).toFixed(1)}`);
  }
  const now = stateAt(d, t).p[player]!;
  pts.push(`${now[0]!.toFixed(1)} ${now[1]!.toFixed(1)}`);
  return `M${pts.join('L')}`;
}
