/** Projection and head-turn detection for the head scan figure. Joints are in centimetres around the hip centre. */
export interface HeadScan { fps: number; joints: string[]; h: number[]; frames: number[][] }

export const bones: [string, string][] = [
  ['neck', 'lShoulder'], ['neck', 'rShoulder'], ['lShoulder', 'lElbow'], ['lElbow', 'lWrist'], ['rShoulder', 'rElbow'], ['rElbow', 'rWrist'],
  ['neck', 'midHip'], ['midHip', 'lHip'], ['midHip', 'rHip'], ['lHip', 'lKnee'], ['lKnee', 'lAnkle'], ['rHip', 'rKnee'], ['rKnee', 'rAnkle'],
  ['lAnkle', 'lBigToe'], ['rAnkle', 'rBigToe'],
];
const VIEW = (62 * Math.PI) / 180; // direction the viewer stands in, in the data's ground plane
const TILT = (16 * Math.PI) / 180;

/** Ground-plane x, y and height z to screen units (y down). */
export function project(x: number, y: number, z: number): [number, number] {
  const across = -x * Math.sin(VIEW) + y * Math.cos(VIEW);
  const near = x * Math.cos(VIEW) + y * Math.sin(VIEW);
  return [across, -z * Math.cos(TILT) + near * Math.sin(TILT)];
}

export function pose(d: HeadScan, i: number) {
  const f = d.frames[i]!;
  const at = (name: string) => { const k = d.joints.indexOf(name) * 3; return [f[k]!, f[k + 1]!, f[k + 2]!] as const; };
  const p = (name: string) => project(...at(name)).map((v) => v.toFixed(1)).join(' ');
  const [lx, ly, lz] = at('lEar'); const [rx, ry, rz] = at('rEar');
  const head = [(lx + rx) / 2, (ly + ry) / 2, (lz + rz) / 2 + 3] as const;
  const rad = (d.h[i]! * Math.PI) / 180;
  const ray = (len: number, off = 0) => project(head[0] + len * Math.cos(rad + off), head[1] + len * Math.sin(rad + off), head[2]).map((v) => v.toFixed(1)).join(' ');
  const ground = (r: number, a: number) => project(r * Math.cos(a), r * Math.sin(a), 0).map((v) => v.toFixed(1)).join(' ');
  const steps = Array.from({ length: 13 }, (_, k) => rad - 0.4 + (k / 12) * 0.8);
  return {
    bones: bones.map(([a, b]) => `M${p(a)}L${p(b)}`).join(''),
    head: project(...head),
    ray: `M${project(...head).map((v) => v.toFixed(1)).join(' ')}L${ray(46)}`,
    wedge: `M${ground(0, 0)}L${steps.map((a) => ground(78, a)).join('L')}Z`,
  };
}
export const ring = (r: number) => `M${Array.from({ length: 49 }, (_, k) => project(r * Math.cos((k / 48) * 2 * Math.PI), r * Math.sin((k / 48) * 2 * Math.PI), 0).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;

/** Shortest non-overlapping stretches in which the head turns at least `min` degrees within `within` seconds. */
export function turns(d: HeadScan, min: number, within: number) {
  const span = Math.floor(within * d.fps);
  const all: { a: number; b: number; deg: number }[] = [];
  for (let a = 0; a < d.h.length; a++) for (let b = a + 1; b <= Math.min(a + span, d.h.length - 1); b++) {
    const deg = Math.abs(d.h[b]! - d.h[a]!);
    if (deg >= min) { all.push({ a, b, deg }); break; }
  }
  all.sort((p, q) => p.b - p.a - (q.b - q.a) || q.deg - p.deg);
  const out: typeof all = [];
  for (const t of all) if (out.every((o) => t.b <= o.a || t.a >= o.b)) out.push(t);
  return out.sort((p, q) => p.a - q.a);
}
