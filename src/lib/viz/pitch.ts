/** A 105 x 68 m pitch in decimetres, origin at the centre spot, y pointing down the screen. */
const box = (s: 1 | -1) => `M${s * 525} -201.6H${s * 360}V201.6H${s * 525}M${s * 525} -91.6H${s * 470}V91.6H${s * 525}`;
const arc = (s: 1 | -1) => `M${s * 360} -73.1A91.5 91.5 0 0 ${s === 1 ? 0 : 1} ${s * 360} 73.1`;
const goal = (s: 1 | -1) => `M${s * 525} -36.6H${s * 545}V36.6H${s * 525}`;

export const pitchLines =
  'M-525 -340H525V340H-525ZM0 -340V340M91.5 0A91.5 91.5 0 1 1 -91.5 0A91.5 91.5 0 1 1 91.5 0' +
  box(1) + box(-1) + arc(1) + arc(-1) + goal(1) + goal(-1);

/** Circle sector of `half` degrees to each side of the positive x axis. */
export function sector(radius: number, half: number): string {
  const a = (half * Math.PI) / 180;
  const x = (radius * Math.cos(a)).toFixed(1);
  const y = (radius * Math.sin(a)).toFixed(1);
  return `M0 0L${x} -${y}A${radius} ${radius} 0 ${half > 90 ? 1 : 0} 1 ${x} ${y}Z`;
}

/** Four corners around the origin, the shape of the itzmore.dev mark. */
export function corners(half: number, leg: number): string {
  const [h, i] = [half, half - leg];
  return `M${-h} ${-i}V${-h}H${-i}M${i} ${-h}H${h}V${-i}M${h} ${i}V${h}H${i}M${-i} ${h}H${-h}V${i}`;
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Interpolates two angles in radians along the shorter way round. */
export function lerpAngle(a: number, b: number, t: number): number {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * t;
}
