// The ground plan behind the 3D route map. Everything is in meters from the church's pin:
// x runs east and y runs north.
import data from '@/content/neighborhood.json';

export type Spot = [number, number];

export const [WEST, SOUTH, EAST, NORTH] = data.bounds;
export const roads = data.roads as { kind: 'main' | 'street' | 'lane' | 'path'; points: Spot[] }[];
export const woods = data.woods as Spot[][];
export const legs = data.route as Spot[][];

const gap = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const toward = (a: Spot, b: Spot, k: number): Spot => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const lengthOf = (line: Spot[]) => line.slice(1).reduce((sum, p, i) => sum + gap(line[i], p), 0);

// Which way you turn from one leg into the next.
export const turnInto = (leg: number): 'left' | 'right' => {
  const [a, b] = legs[leg - 1].slice(-2);
  const [c, d] = legs[leg];
  return (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]) > 0 ? 'left' : 'right';
};

// Rounds the corners of a street, never cutting in by more than `radius`.
export const soften = (line: Spot[], radius: number): Spot[] => {
  const out: Spot[] = [line[0]];
  for (let i = 1; i < line.length - 1; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]];
    const from = toward(b, a, Math.min(0.45, radius / gap(a, b)));
    const to = toward(b, c, Math.min(0.45, radius / gap(b, c)));
    for (let k = 0; k <= 4; k++) out.push(toward(toward(from, b, k / 4), toward(b, to, k / 4), k / 4));
  }
  out.push(line[line.length - 1]);
  return out;
};

// The same line with a point at least every `step` meters, so it can follow the ground.
export const divide = (line: Spot[], step: number): Spot[] => {
  const out: Spot[] = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const n = Math.max(1, Math.ceil(gap(line[i - 1], line[i]) / step));
    for (let k = 1; k <= n; k++) out.push(toward(line[i - 1], line[i], k / n));
  }
  return out;
};

export const routeLine = divide(soften([...legs[0], ...legs[1].slice(1), ...legs[2].slice(1)], 5), 1.5);

const { from, step, columns, values } = data.heights;
const rows = values.length / columns;
const known = (i: number, j: number) =>
  values[Math.min(rows - 1, Math.max(0, j)) * columns + Math.min(columns - 1, Math.max(0, i))];
const weights = (t: number) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];

// Height of the ground above the sea. The survey has one height every 100 m; this runs smoothly between them.
export const heightAt = (x: number, y: number) => {
  const [u, v] = [(x - from[0]) / step, (y - from[1]) / step];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [across, up] = [weights(u - i), weights(v - j)];
  return up.reduce((sum, b, n) => sum + b * across.reduce((s, a, m) => s + a * known(i + m - 1, j + n - 1), 0), 0);
};

export const within = ([x, y]: Spot, shape: Spot[]) => {
  let inside = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [a, b] = [shape[i], shape[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
};

export const distanceTo = (p: Spot, line: Spot[]) =>
  Math.min(
    ...line.slice(1).map((b, i) => {
      const a = line[i];
      const size = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
      const t = size ? ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / size : 0;
      return gap(p, toward(a, b, Math.min(1, Math.max(0, t))));
    }),
  );
