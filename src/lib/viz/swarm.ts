/** One-dimensional dot layout: every dot keeps its exact x value and moves up or down until it touches no other dot. */
export function swarm(xs: number[], r: number): number[] {
  const placed: { x: number; y: number }[] = [];
  const out = new Array<number>(xs.length).fill(0);
  const d = 2 * r;
  for (const i of xs.map((_, k) => k).sort((a, b) => xs[a]! - xs[b]!)) {
    const near = placed.filter((p) => Math.abs(p.x - xs[i]!) < d);
    const options = [0, ...near.flatMap((p) => { const h = Math.sqrt(d * d - (p.x - xs[i]!) ** 2) + 0.01; return [p.y + h, p.y - h]; })].sort((a, b) => Math.abs(a) - Math.abs(b));
    const y = options.find((o) => near.every((p) => (p.x - xs[i]!) ** 2 + (p.y - o) ** 2 >= d * d))!;
    placed.push({ x: xs[i]!, y });
    out[i] = y;
  }
  return out;
}
